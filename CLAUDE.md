# Siege Notes

Read [docs/CONTEXT.md](docs/CONTEXT.md) before you change anything. It is the source of truth for project state.

Every pull request updates `docs/CONTEXT.md`: the decision log, the backlog, and the Last updated line, including this pull request's number. When a convention changes, update `AGENTS.md` and this file in the same pull request. A check fails the pull request if files outside `docs/` change and `docs/CONTEXT.md` does not. The label `no-context-update` skips that check for a trivial pull request.

The editing rules are in [AGENTS.md](AGENTS.md). Follow that file. It is the same rule set this file used to copy. Keep the two files consistent: this one stays a pointer, and the rules stay in `AGENTS.md`.

@AGENTS.md
