---
"@datadive-tools/mcp": minor
---

Add `rename_niche` (RS-12545).

The public API can now rename a niche (`PATCH /v1/niches/:nicheId`), the same rename the web app makes. `rename_niche` sends the new `nicheLabel` and returns the saved name. It is free and is undone by renaming the niche back, so it needs no `confirm`. A name another niche of the organization already has in the same marketplace fails with a conflict, and nothing changes. The acting member needs Manage access to the niche.
