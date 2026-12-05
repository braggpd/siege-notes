# Pictures

Siege Notes may show official Path of Exile 2 art the way other non-commercial fan sites do: by linking to the file on a Grinding Gear Games host. The site does not copy those files into this repo or into the S3 bucket.

## Rules

- Hotlink only. A picture URL has to be `https` on `web.poecdn.com`, `pathofexile2.com`, or `www.pathofexile.com`.
- Before you add a URL, request it and check two things: the response is HTTP 200, and the content type is an image. If you cannot confirm both, leave the picture out.
- Do not use the Path of Exile logo, the Path of Exile 2 logo, or any mark that makes this site look official. The header keeps the word "Unofficial".
- Every picture has alt text, a visible credit `Image: Grinding Gear Games`, and a link to the page it came from. The Sources page lists those pages.
- Give each picture a width and a height so the layout does not jump. If the hotlink fails, the component hides the broken icon and shows the site's dark background instead.
- Use `referrerPolicy="no-referrer"` and `loading="lazy"`.
- No ads. The site stays non-commercial.

The list of pictures in use is `web/src/images.ts`. `npm test` checks that each entry follows the host, size, and logo rules.

## Checked on 2026-12-05

These four files are used on the site. Each returned HTTP 200 and `image/webp`. They are shown on https://pathofexile2.com/fullrelease.

| Where | File |
| --- | --- |
| Home hero | `orange-campaign-banner_1_1x.webp` (fortress gate) |
| Factions | `announcements/conquerors/Panel17.webp` (stronghold hall) |
| Castles | `announcements/conquerors/Panel4.webp` (castle spires) |
| Sieges | `announcements/conquerors/Panel1.webp` (army before a walled city) |
