#!/usr/bin/env python3
"""Fetch a compact PoE2 economy snapshot from poe.ninja's allowed economy endpoints.

Allowed endpoints only (per https://poe.ninja/docs/api and issue #1):
  - GET /poe2/api/economy/leagues
  - GET /poe2/api/economy/exchange/current/overview?league={league}&type={type}

Never calls builds, profiles, character, or Path of Building endpoints.
Uses conditional requests (If-None-Match) and a descriptive User-Agent.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

USER_AGENT = "SiegeNotes/1.0 (+https://github.com/braggpd/siege-notes)"
POE_NINJA_BASE = "https://poe.ninja"
LEAGUES_ENDPOINT = f"{POE_NINJA_BASE}/poe2/api/economy/leagues"
OVERVIEW_ENDPOINT = f"{POE_NINJA_BASE}/poe2/api/economy/exchange/current/overview"

CATEGORIES: list[tuple[str, str, str]] = [
    ("Currency", "Currency", "currency"),
    ("Fragments", "Fragments", "fragments"),
    ("Essences", "Essences", "essences"),
    ("Runes", "Runes", "runes"),
    ("SoulCores", "Soul Cores", "soul-cores"),
]

MAX_ITEMS_PER_CATEGORY = 25
MAX_HISTORY_POINTS = 168  # 7 days of hourly snapshots
MIN_MOVER_VOLUME = 50.0


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def league_to_slug(league_id: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", league_id.lower())


def build_poe_ninja_url(league_slug: str, category_slug: str, details_id: str | None = None) -> str:
    base = f"{POE_NINJA_BASE}/poe2/economy/{league_slug}/{category_slug}"
    if details_id:
        safe = urllib.parse.quote(details_id, safe="-_")
        return f"{base}/{safe}"
    return base


def _http_get_json(url: str, *, etag: str | None = None, timeout: int = 20) -> tuple[int, Any, str | None]:
    headers = {
        "Accept": "application/json",
        "User-Agent": USER_AGENT,
    }
    if etag:
        headers["If-None-Match"] = etag

    req = urllib.request.Request(url, headers=headers, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            new_etag = resp.headers.get("ETag") or etag
            body = resp.read().decode("utf-8")
            return resp.status, json.loads(body), new_etag
    except urllib.error.HTTPError as exc:
        if exc.code == 304:
            return 304, None, exc.headers.get("ETag") or etag
        raise


def resolve_current_league(explicit: str | None, etags: dict[str, str]) -> str:
    if explicit:
        return explicit.strip()
    status, data, new_etag = _http_get_json(LEAGUES_ENDPOINT, etag=etags.get("leagues"))
    if new_etag:
        etags["leagues"] = new_etag
    if status == 304 or not isinstance(data, list) or not data:
        # Fallback if leagues returned 304 and caller didn't pass --league
        status, data, new_etag = _http_get_json(LEAGUES_ENDPOINT, etag=None)
        if new_etag:
            etags["leagues"] = new_etag
    if not isinstance(data, list) or not data:
        raise RuntimeError("poe.ninja leagues endpoint returned no leagues.")
    first = data[0]
    league_id = first.get("id") or first.get("name")
    if not isinstance(league_id, str) or not league_id.strip():
        raise RuntimeError("Could not determine active PoE2 challenge league from poe.ninja.")
    return league_id.strip()


def normalize_category(
    cat_id: str,
    cat_label: str,
    cat_slug: str,
    league_slug: str,
    raw: dict[str, Any],
    rates: dict[str, float],
) -> dict[str, Any]:
    items_by_id = {
        item["id"]: item
        for item in (raw.get("items") or [])
        if isinstance(item, dict) and isinstance(item.get("id"), str)
    }
    exalted_rate = float(rates.get("exalted") or 0.0)
    chaos_rate = float(rates.get("chaos") or 0.0)

    normalized: list[dict[str, Any]] = []
    for line in raw.get("lines") or []:
        if not isinstance(line, dict):
            continue
        item_id = line.get("id")
        if not isinstance(item_id, str):
            continue
        meta = items_by_id.get(item_id, {})
        name = meta.get("name") or item_id
        details_id = meta.get("detailsId") or item_id
        primary_val = float(line.get("primaryValue") or 0.0)
        volume_val = float(line.get("volumePrimaryValue") or 0.0)
        spark = line.get("sparkline") if isinstance(line.get("sparkline"), dict) else {}
        total_change = spark.get("totalChange")
        change_pct = round(float(total_change), 2) if isinstance(total_change, (int, float)) else None
        spark_data = [
            round(float(v), 2)
            for v in (spark.get("data") or [])
            if isinstance(v, (int, float))
        ][:14]

        normalized.append(
            {
                "id": item_id,
                "name": str(name),
                "category": cat_id,
                "detailsId": str(details_id),
                "divineValue": round(primary_val, 6),
                "exaltedValue": round(primary_val * exalted_rate, 2) if exalted_rate > 0 else None,
                "chaosValue": round(primary_val * chaos_rate, 2) if chaos_rate > 0 else None,
                "volumeDivine": round(volume_val, 2),
                "changePct": change_pct,
                "sparkline": spark_data,
                "poeNinjaUrl": build_poe_ninja_url(league_slug, cat_slug, str(details_id)),
            }
        )

    normalized.sort(key=lambda row: row["volumeDivine"], reverse=True)
    return {
        "id": cat_id,
        "label": cat_label,
        "slug": cat_slug,
        "poeNinjaUrl": build_poe_ninja_url(league_slug, cat_slug),
        "items": normalized[:MAX_ITEMS_PER_CATEGORY],
    }


def compute_top_movers(categories: list[dict[str, Any]], limit: int = 6) -> dict[str, list[dict[str, Any]]]:
    eligible: list[dict[str, Any]] = []
    for cat in categories:
        for item in cat.get("items", []):
            if item.get("changePct") is None:
                continue
            if float(item.get("volumeDivine") or 0.0) < MIN_MOVER_VOLUME:
                continue
            eligible.append(item)

    gainers = sorted(
        [it for it in eligible if float(it["changePct"]) > 0],
        key=lambda it: float(it["changePct"]),
        reverse=True,
    )[:limit]
    decliners = sorted(
        [it for it in eligible if float(it["changePct"]) < 0],
        key=lambda it: float(it["changePct"]),
    )[:limit]
    return {"gainers": gainers, "decliners": decliners}


def merge_history(
    previous: dict[str, Any] | None,
    *,
    league: str,
    timestamp: str,
    exalted_per_divine: float | None,
    chaos_per_divine: float | None,
) -> list[dict[str, Any]]:
    history: list[dict[str, Any]] = []
    if isinstance(previous, dict) and previous.get("league") == league and isinstance(previous.get("history"), list):
        for pt in previous["history"]:
            if isinstance(pt, dict) and isinstance(pt.get("timestamp"), str):
                history.append(
                    {
                        "timestamp": pt["timestamp"],
                        "exaltedPerDivine": pt.get("exaltedPerDivine"),
                        "chaosPerDivine": pt.get("chaosPerDivine"),
                    }
                )

    if exalted_per_divine is not None or chaos_per_divine is not None:
        point = {
            "timestamp": timestamp,
            "exaltedPerDivine": round(exalted_per_divine, 2) if exalted_per_divine is not None else None,
            "chaosPerDivine": round(chaos_per_divine, 2) if chaos_per_divine is not None else None,
        }
        if not history or history[-1]["timestamp"] != timestamp:
            history.append(point)
        else:
            history[-1] = point

    return history[-MAX_HISTORY_POINTS:]


def fetch_snapshot(
    *,
    league: str | None = None,
    previous: dict[str, Any] | None = None,
    etags: dict[str, str] | None = None,
) -> tuple[dict[str, Any], dict[str, str]]:
    etag_map = dict(etags or {})
    active_league = resolve_current_league(league, etag_map)
    league_slug = league_to_slug(active_league)
    now_iso = utc_now_iso()

    prev_cats = {}
    if isinstance(previous, dict) and previous.get("league") == active_league:
        for cat in previous.get("categories") or []:
            if isinstance(cat, dict) and isinstance(cat.get("id"), str):
                prev_cats[cat["id"]] = cat

    rates: dict[str, float] = {}
    if isinstance(previous, dict) and previous.get("league") == active_league:
        prev_rates = previous.get("rates") or {}
        if isinstance(prev_rates.get("exaltedPerDivine"), (int, float)):
            rates["exalted"] = float(prev_rates["exaltedPerDivine"])
        if isinstance(prev_rates.get("chaosPerDivine"), (int, float)):
            rates["chaos"] = float(prev_rates["chaosPerDivine"])

    raw_by_cat: dict[str, dict[str, Any] | None] = {}
    for cat_id, _label, _slug in CATEGORIES:
        query = urllib.parse.urlencode({"league": active_league, "type": cat_id})
        url = f"{OVERVIEW_ENDPOINT}?{query}"
        etag_key = f"{active_league}:{cat_id}"
        status, data, new_etag = _http_get_json(url, etag=etag_map.get(etag_key))
        if new_etag:
            etag_map[etag_key] = new_etag
        if status == 304:
            raw_by_cat[cat_id] = None
            continue
        if isinstance(data, dict):
            raw_by_cat[cat_id] = data
            core_rates = (data.get("core") or {}).get("rates") or {}
            if cat_id == "Currency" or not rates:
                if isinstance(core_rates.get("exalted"), (int, float)):
                    rates["exalted"] = float(core_rates["exalted"])
                if isinstance(core_rates.get("chaos"), (int, float)):
                    rates["chaos"] = float(core_rates["chaos"])

    categories: list[dict[str, Any]] = []
    for cat_id, cat_label, cat_slug in CATEGORIES:
        raw = raw_by_cat.get(cat_id)
        if raw is None and cat_id in prev_cats:
            categories.append(prev_cats[cat_id])
        elif isinstance(raw, dict):
            categories.append(normalize_category(cat_id, cat_label, cat_slug, league_slug, raw, rates))

    exalted_per_divine = round(rates["exalted"], 2) if "exalted" in rates else None
    chaos_per_divine = round(rates["chaos"], 2) if "chaos" in rates else None

    snapshot: dict[str, Any] = {
        "version": 1,
        "league": active_league,
        "leagueSlug": league_slug,
        "fetchedAt": now_iso,
        "observedOn": now_iso[:10],
        "source": {
            "name": "poe.ninja",
            "url": build_poe_ninja_url(league_slug, "currency"),
        },
        "rates": {
            "exaltedPerDivine": exalted_per_divine,
            "chaosPerDivine": chaos_per_divine,
        },
        "history": merge_history(
            previous,
            league=active_league,
            timestamp=now_iso,
            exalted_per_divine=exalted_per_divine,
            chaos_per_divine=chaos_per_divine,
        ),
        "topMovers": compute_top_movers(categories),
        "categories": categories,
    }
    return snapshot, etag_map


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Fetch compact PoE2 economy snapshot from poe.ninja.")
    parser.add_argument("--league", help="Optional explicit league id (defaults to active challenge league)")
    parser.add_argument("--output", required=True, help="Path to write latest.json")
    parser.add_argument("--previous", help="Optional path to previous latest.json for history & 304 reuse")
    parser.add_argument("--etag-file", help="Optional path to read/write ETag cache JSON")
    parser.add_argument("--history-dir", help="Optional directory to also write hourly timestamped snapshot")
    args = parser.parse_args(argv)

    previous: dict[str, Any] | None = None
    if args.previous and Path(args.previous).is_file():
        previous = json.loads(Path(args.previous).read_text(encoding="utf-8"))

    etags: dict[str, str] = {}
    if args.etag_file and Path(args.etag_file).is_file():
        etags = json.loads(Path(args.etag_file).read_text(encoding="utf-8"))

    snapshot, new_etags = fetch_snapshot(league=args.league, previous=previous, etags=etags)

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(snapshot, indent=2) + "\n", encoding="utf-8")

    if args.etag_file:
        etag_path = Path(args.etag_file)
        etag_path.parent.mkdir(parents=True, exist_ok=True)
        etag_path.write_text(json.dumps(new_etags, indent=2) + "\n", encoding="utf-8")

    if args.history_dir:
        stamp = snapshot["fetchedAt"][:13].replace(":", "-")  # YYYY-MM-DDTHH
        hist_path = Path(args.history_dir) / f"{stamp}.json"
        hist_path.parent.mkdir(parents=True, exist_ok=True)
        hist_path.write_text(json.dumps(snapshot, indent=2) + "\n", encoding="utf-8")

    print(
        f"Wrote economy snapshot for {snapshot['league']} "
        f"(Exalted/Divine={snapshot['rates']['exaltedPerDivine']}, "
        f"Chaos/Divine={snapshot['rates']['chaosPerDivine']}, "
        f"categories={len(snapshot['categories'])}) -> {out_path}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
