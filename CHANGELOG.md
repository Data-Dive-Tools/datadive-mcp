# @datadive-tools/mcp

## 0.23.0

### Minor Changes

- f607082: Move to the MCP SDK v2 server package and zod 4 (RS-12737).

  `@modelcontextprotocol/sdk` is replaced by `@modelcontextprotocol/server`, which has no HTTP stack: express, body-parser, proxy-addr, hono, ajv and cross-spawn are no longer installed with this package. The tools, their arguments and their results are unchanged. Hosts that embed the library entry: `inputSchema` is now a zod 4 raw shape and `buildServer()` returns the SDK v2 `McpServer`.

## 0.22.0

### Minor Changes

- 5ef9d00: `get_seller_listing_changes` returns Item Highlights changes (RS-12306).

  The public API now records and returns changes to a listing's Item Highlights (RS-12280), the line Amazon shows under the 75-character title. They come back as Content changes with `contentType: "Highlights"`, with the old and new text in `previousValue` and `newValue`. History starts when RS-12280 ships; earlier edits cannot be recovered. The tool description, README and `whats_new` say so, so an assistant knows a shorter title can mean words moved into the highlights.

- c49d95e: Add `rename_niche` (RS-12545).

  The public API can now rename a niche (`PATCH /v1/niches/:nicheId`), the same rename the web app makes. `rename_niche` sends the new `nicheLabel` and returns the saved name. It is free and is undone by renaming the niche back, so it needs no `confirm`. A name another niche of the organization already has in the same marketplace fails with a conflict, and nothing changes. The acting member needs Manage access to the niche.

## 0.21.0

### Minor Changes

- 61bbccb: Catch up with public API changes the MCP did not describe yet.
  - Add `get_niche_outlier_keywords` and `get_niche_residue_keywords`, which page through a niche's Outliers and Residue lists (RS-11150). Other tools already pointed users at those lists, but nothing could read them.
  - `get_niche_keywords` returns each keyword's exact-match `suggestedBid`, which the API has sent since RS-11150; the description and types now include it.
  - `get_seller_catalog`: `status: "all"` never includes deleted listings, and only listings Amazon reported in the last 30 days are returned (RS-11796).
  - `redive_niche`: `excludedAsins` are saved on the niche and apply to every later dive, and ASINs already excluded on the niche are always skipped unless locked (RS-11872).
  - A 429 now tells the assistant to wait up to a minute and not to loop over one niche: keyword, competitor and ranking juice reads allow 60 calls a minute per niche (RS-12035).
  - `KrtKeyword` no longer declares `adData` / `sqpData`; the API stopped sending them on the keyword rankings endpoint.

### Patch Changes

- ebd3be0: `add_niche_keywords` describes how keyword exclusions are now handled (RS-12026).

  The API has changed how an add treats excluded keywords (backend v9.506.0). A keyword that matches an exact exclusion is now added and the exclusion is removed, where before it was reported as added but stayed hidden. A keyword that matches a phrase exclusion is no longer saved or charged. `originBreakdown` has two new fields that report these cases: `takenFromExcluded`, whose keywords also appear in the group they landed in, and `blockedByPhraseExclusion`, which gives each `keyword` with its `matchedPhrase`. The tool description no longer says that excluded keywords stay hidden. It now explains both fields, and tells the assistant to ask the user before removing a phrase exclusion so a blocked keyword can be added.

- b5458fd: The niche Space and label write tools now describe the same rights as the web app (RS-12151).

  The API no longer limits `add_niche_spaces`, `remove_niche_spaces`, `add_niche_labels` and `remove_niche_labels` to the organization owner or a team admin: a member with Manage access to the niche can change its labels, and its Spaces where they can manage the Space. The tool descriptions, README and what's new now say so, and no longer mention `INSUFFICIENT_ROLE`.

## 0.20.1

### Patch Changes

- e3e341c: `get_fast_keywords` no longer returns every keyword of every root (RS-12020).

  For a busy product the API lists hundreds of roots and thousands of keywords, about 240 KB, which is more than an assistant can read and tripped client output limits on the tool that is polled. It now returns the top 25 roots by search volume with up to 10 keywords each, plus `totalRoots` and a per-root `keywordCount`, and a `note` pointing at `get_fast_keywords_keywords` when anything was cut. The API is unchanged.

## 0.20.0

### Minor Changes

- f89e1ea: Add Fast Keywords tools (RS-12020).

  The public API can run, refresh and read Fast Keywords (RS-12017, RS-12018). The MCP had no tool for any of it, so an assistant could not find a product's keywords from just its ASIN.
  - `run_fast_keywords` and `refresh_fast_keywords` spend 1 Dive token. The first call is a dry run that spends nothing and returns `confirmation_required` with the API's `tokenCost` and `hasEnoughTokens`; the confirmed call runs. A refresh refused with a 409 (cooldown, or a run in progress) fails with a message that says when to try again, or to poll, and nothing is charged.
  - `get_fast_keywords` is the poll target and returns the roots and top 10 competitors; `get_fast_keywords_keywords` pages through the keywords; `list_fast_keywords` lists the organization's runs.
  - `create_niche_dive` takes an optional `fastKeywordsRequestId` (the `requestId` of a run) to link the dive to a Fast Keywords run (RS-12019).

- b7237a7: Add Space and label tools, and filters by them (RS-12030).

  The public API can now read Spaces and labels, put a niche in them and filter by them (RS-12028, RS-12029). The MCP had no tool for any of it, so an assistant could not keep one end user's niches apart from another's.
  - `list_spaces` and `list_labels` return the trees. A connected member sees only the Spaces they have rights on.
  - `add_niche_spaces`, `remove_niche_spaces`, `add_niche_labels` and `remove_niche_labels` take 1–100 ids per call. They are free and have no confirm gate. They are for the organization owner or a team admin; anyone else is refused with the API's `INSUFFICIENT_ROLE` message. One unknown id, or a Space the member only has view rights on, fails the whole call and nothing changes.
  - `list_niches` and `list_rank_radars` accept `spaces` and `labels` (OR inside one list, AND between them and with the other filters); Rank Radars match through their niche. Each niche in `list_niches` now carries the ids of its `spaces` and `labels`.

## 0.19.0

### Minor Changes

- 30f5c6e: The hosted MCP server can send extra headers on every DataDive API call (`extraHeaders` in the tool config). It uses this to prove to the API that a call really came through it, so the API can trust the end user's IP it forwards. The credential, `accept`, `content-type` and `user-agent` headers cannot be overridden. The local stdio setup is unchanged.

## 0.18.0

### Minor Changes

- 62e2b73: `get_asin_inventory_distribution` returns the ASIN's inventory metrics (RS-11919).

  `GET /v1/sellers/{sellerId}/marketplaces/{marketplace}/asins/{asin}/inventory` (RS-11919) now returns the per-ASIN metrics the DataDive Inventory page shows, next to the per-fulfillment-center distribution. The tool passes them through; its title and description now say so, so an assistant reaches for it on stock, days-of-stock, LILF, LTSF and aged-inventory questions.
  - New fields: `fulfillableStock`, `totalStock`, `reservedStock`, `inboundStock`, `researchingStock`, `unfulfillableStock`, `daysOfStock` + `daysOfStockSource`, `daysOfStock30`, `daysOfStock90`, `inLowInventoryState`, `estWeeklyLilf`, `estLtsfNextAssessment`, `ltsfLastMonthActual`, `agedUnits`, `oldestUnitAgeDays`, and `currency` for the fees.
  - A metric is `null`, never `0`, when Amazon has no data. Metrics the plan does not include are `null` and listed in `lockedFields`, with `lockedReason`.
  - **Changed meaning:** `lastUpdatedAt` now dates the live stock the metrics come from. The distribution date it used to carry is the new `distributionLastUpdatedAt`, usually up to 2 days behind.
  - The tool keeps its name so existing agents and saved prompts keep working.

- 7e9e01b: Add Rank Radar tag management (RS-11822).

  Six new tools cover the full tag lifecycle on a Rank Radar:
  - `list_rank_radar_tags` — enumerate tags on a Rank Radar.
  - `create_rank_radar_tag` — create a tag, optionally attaching up to 1000 keywords in the same call.
  - `update_rank_radar_tag` — partial update of title, colour, description, or `startAt`/`endAt` window.
  - `delete_rank_radar_tag` — remove a tag (confirm-gated, since deletion is irreversible).
  - `add_rank_radar_tag_search_terms` / `remove_rank_radar_tag_search_terms` — attach or detach up to 1000 keyword ids per call, idempotent.

  The `highlights` field on each keyword in `get_rank_radar_data` is now typed as `KrtHighlight` — the same shape `list_rank_radar_tags` returns — so a caller can jump from a ranking view to editing its tags without a round trip. Title clashes answer 409 `{ error: 'TAG_TITLE_EXISTS', existingTagId }` so callers can reuse the existing tag instead of retrying. The reserved colour `#EB5757` (the system "paused" tag) is rejected with 400 on create and update.

### Patch Changes

- 7762e4a: The hosted MCP server can now pass the end user's IP address to the DataDive API (`forwardedFor` in the tool config, sent as `x-forwarded-for`), so API logs and rate limits see the person behind a call instead of the MCP server. The local stdio setup is unchanged.

## 0.17.0

### Minor Changes

- 39c1426: Add `list_keyword_exclusions`, `add_keyword_exclusions` and `remove_keyword_exclusions` (RS-11864).

  `/v1/niches/{nicheId}/keyword-exclusions` (RS-11863) lets API users read and change the keywords a niche hides from its Master Keyword List. The MCP had no tool for it, so an assistant could not explain a missing keyword or hide irrelevant ones.
  - Exact and phrase entries, 1–100 in total per call. The total spans both optional lists, so it is checked before the request; per-entry rules (lower-cased, trimmed, ≤255 characters, unique) are in the schema.
  - No confirm gate: exclusions spend nothing, and each tool is undone by the other. Responses are passed through, with `unchanged` making repeats safe.
  - `add_niche_keywords`, `remove_niche_keywords` and `get_niche_keywords` now point at the exclusion tools where a keyword is hidden rather than missing.

- c36f422: Add `add_niche_keywords` and `remove_niche_keywords` (RS-11860).

  `POST /v1/niches/{nicheId}/keywords` and `…/keywords/remove` (RS-11858) let API users change a niche's Master Keyword List. The MCP had no tool for them, so an assistant could read the MKL but not add the user's own keywords or undo an add.
  - `add_niche_keywords` is free on a fresh niche and adds in one call. On a stale niche the add re-dives the niche for one Dive token per competitor, so the first call saves nothing and returns `confirmation_required` with `tokenCost`; the confirmed call passes it back as `maxTokensUsed`, so it can never cost more than the user approved.
  - The unconfirmed call is a real call capped at `maxTokensUsed: 0`, not a dry run plus a real call, so a free add uses one of the route's 2 requests per minute instead of both.
  - `remove_niche_keywords` is free and ungated, and returns the API's per-origin breakdown as-is.
  - Keywords are lower-cased and trimmed the way the API does, so a case-only duplicate is refused before any call.
  - `get_niche_keywords` documents the new `origin` field; `get_dive_status` accepts the re-dive id.

## 0.16.1

### Patch Changes

- 909c248: `get_rank_radar_data`: return every keyword when no page is asked for (RS-11791).

  MCP clients keep the tool list they fetched when they connected. ChatGPT, claude.ai and Claude Code were all seen still offering only `rankRadarId`, `startDate` and `endDate` days after 0.14.0 added `currentPage` / `pageSize`, and MCP has no message that makes a stateless server's clients reload it. Those clients could never ask for page 2, so since the API started paging (RS-11683) they silently got only the first 20 keywords — 16 orgs read truncated Rank Radars this way.
  - A call without `currentPage` and `pageSize` now reads every page itself (100 keywords per request, in order) and returns all active keywords in one result, with `lastPage: 1` and `hasNext: false`.
  - A call with either input returns exactly one page, as before.
  - The walk ends at `lastPage` or on an empty page, so it cannot loop.

## 0.16.0

### Minor Changes

- 922a89e: Add `create_niche_dive_from_competitors_list` (RS-11631).

  `POST /v1/niches/dive_with_competitors` (RS-11148) builds a niche from an explicit list of 2–200 competitor ASINs, with no automatic competitor discovery — the API side of the extension's "ASIN tray → Create Niche" flow. The MCP had no tool for it, so an assistant could only research a niche by discovering competitors around one seed ASIN.
  - Confirm-gated like `create_niche_dive`: spends dive tokens per ASIN, and the confirmation note states how many ASINs are being paid for.
  - ASINs are trimmed and upper-cased as the API does, and a list with the same ASIN twice is refused before any call.
  - The description says which failures cost nothing (plan ASIN limit, niche limit, no product data for enough ASINs) and that the returned `diveId` is polled with `get_dive_status`, whose description now names the new tool.
  - New "what's new" entry for 0.16.0.

## 0.15.0

### Minor Changes

- 2e74a42: Add `get_rank_radar_sqp_data`, `get_rank_radar_ppc_data` and `list_ppc_campaigns` (RS-11631).

  The public API gained three read endpoints (RS-11628, RS-11629) that the MCP could not reach, so an assistant had no way to answer "how is my advertising doing" or "how do shoppers convert on this keyword".
  - `get_rank_radar_sqp_data` → `GET /v1/niches/rank-radars/{id}/sqp`: Amazon Search Query Performance per tracked keyword, market total vs this ASIN family.
  - `get_rank_radar_ppc_data` → `GET /v1/niches/rank-radars/{id}/ppc`: Sponsored Products metrics per tracked keyword; `includeCampaigns` adds the per-campaign/ad-group breakdown.
  - `list_ppc_campaigns` → `GET /v1/seller_profiles/{sellerId}/marketplaces/{marketplace}/ppc/campaigns`: a seller's campaigns with window totals and per-placement metrics, filterable by `asin` / `parentAsin`, `state` and `search`, sortable by any metric.

  The two Rank Radar tools share `get_rank_radar_data`'s inputs (date range up to 90 days, keyword paging up to 100 per page), now defined once in `rank-radar-keyword-query.ts`. `get_rank_radar_data`'s description points to the new tools and explains that a rank of 101 means "not in the top 100". All three are read-only; each call counts toward API usage and is rate limited to about 60 requests/minute, which the descriptions say.

- 2e74a42: Tell assistants and users what is new (RS-11631).

  MCP has no "new version is out" message, and `tools/list_changed` never reaches users of the stateless hosted server, so new tools went unnoticed. Two protocol features now carry the news, both built from one hand-kept list in `src/whats-new.ts`:
  - **Server instructions** (`initialize` result): a short overview of the tool set plus the last two releases' additions, so the assistant can mention a new tool once when it fits.
  - **`whats_new` prompt**: the full recent list, picked by the user (e.g. `/mcp__datadive__whats_new` in Claude Code), asking the assistant for a short summary with an example question per addition.

  `buildServer` registers both. `SERVER_INSTRUCTIONS`, `WHATS_NEW`, `WHATS_NEW_PROMPT` and `whatsNewPromptText` are exported so the hosted server registers the same text.

## 0.14.0

### Minor Changes

- b6ee8e6: `get_rank_radar_data`: page through a Rank Radar's keywords (RS-11631).

  Since RS-11683 the API returns `GET /v1/niches/rank-radars/{id}` one page of keywords at a time (20 by default, 100 at most) inside the standard paging envelope. The tool had no way to ask for a page, so an assistant only ever saw the first 20 keywords of a Rank Radar and could not reach the rest.
  - New `currentPage` and `pageSize` inputs. `pageSize` is capped at 100 in the schema: the API does not reject a larger value, it silently falls back to 20.
  - The description now tells the model the result is paged, to walk `currentPage` while `hasNext` is true, and that the date range is at most 90 days.
  - `RankRadarKeywordList` is now `PaginationResponse<KrtKeyword>`; `KrtKeyword` gains `relevancy` and the still-sent `adData` / `sqpData` (due for removal in RS-11744), and ranks gain `sponsoredRank`.

  The response shape itself changed on the API side, not here: this release only lets callers ask for the other pages.

## 0.13.0

### Minor Changes

- f03025b: Tell the user a Rank Radar family is already tracked before they pay for it again (RS-11615).

  `create_rank_radar`'s unconfirmed pass now previews the creation against `POST /v1/niches/rank-radars` with `dryRun: true` — which runs the API's full validation, quota check and duplicate check, and creates nothing — and folds the `warnings` it returns into the existing `confirmation_required` payload next to the cost note. So the assistant can say "this product family is already tracked by another of your Rank Radars, and a second one spends Tracked Search Terms on it again" _before_ asking the user to confirm, in the same words the DataDive UI uses. Previously the payload was static and knew only the token cost.

  A warning never blocks the creation: two Rank Radars on one family is how a customer tracks two different sets of search terms and keeps separate statistics. Warnings are also returned on a real create, which is the only place the `DATADIVE_AUTO_CONFIRM_WRITES` opt-out path can surface them.

  `dryRun` is set by the handler and is deliberately absent from the tool's input schema — a model able to set it could dry-run, read a success-shaped response, and report a Rank Radar that was never created. New exports on the confirm gate (`needsConfirmation`, `confirmationRequired`) and a new `ApiWarning` type; `CreateRankRadarResult.rankRadarId` widens to `string | null` and gains optional `warnings`.

  Requires a backend with RS-11615 deployed. Against an older one the unknown `dryRun` field is ignored and the Rank Radar is really created — the tool detects that (a dry run returns a null id) and reports the creation instead of claiming a confirmation is still pending.

## 0.12.0

### Minor Changes

- ce0cdc9: `list_niches`: restore the search and ordering inputs, drop the paging warning (RS-11517).

  `GET /v1/niches` now reads the filters and applies paging, so the inputs withdrawn on 2026-08-28 are back and the temporary limitation notice is gone.
  - `searchText` (niche label / hero keyword), `searchAsin` (niches whose competitor set contains the ASIN), `orderBy` (`lastDived` | `name`) and `sortOrder` (`ASC` | `DESC`) are forwarded again. Prefer them over paging through the whole account.
  - `currentPage` / `pageSize` now return real pages: walk `currentPage` while `hasNext` is true.

  Additive for callers — the tool name and the response shape never changed.

### Patch Changes

- dadad55: Turn the backend's structured `QUOTA_EXCEEDED` responses into an actionable tool error (RS-11430).

  When a token-spending call is blocked by quota, `api.datadive.tools` now answers with `error: "QUOTA_EXCEEDED"` plus the exhausted feature, usage, next refresh date and a `subscriptionUrl`. `ApiError.fromHttp` recognises that body ahead of the generic 400/403 mappings and produces a deterministic message that names the feature (e.g. "Rank Radar tracked keywords (5000 of 5000 used)"), points at the subscription overview page, and tells the model not to retry — instead of the previous `Bad request: Quota exceeded`, which left the model guessing what ran out and where to send the user.

  New `ApiErrorKind` value `"quota"`; `isQuotaExceededBody` and `quotaExceededMessage` are exported for hosts that render their own errors. Legacy flat `{ message: "Quota exceeded" }` bodies from older backends still map to `bad_request` unchanged.

## 0.11.0

### Minor Changes

- ff085cb: Document the fields `get_niche_competitors` now returns. The `/v1/niches/{nicheId}/competitors` endpoint gained `title` and `bsr` (previously stripped from the response, so unavailable through any v1 endpoint), and its `category`, `categoryTree` and `advertisedKwsEvaluation` fields are now part of the published contract instead of undeclared extras.
  - The tool description names product title, BSR, category and category tree, so the model knows they are available. BSR supports ranking Competitors by sales position within mentioned category.
  - `Competitor` is now a real type in `src/types/api.ts` rather than an opaque `Record<string, unknown>`. It keeps an index signature, so the remaining keyword and ads diagnostics stay visible to the model.
  - `listingRankingJuice` on a Competitor keeps its `{ value }` object but no longer carries the `contribution` breakdown, so existing `listingRankingJuice.value` reads keep working. `get_ranking_juice` remains the tool for the per-property breakdown.

  No tool inputs changed and no tool was added or removed.

- f7280cd: `list_niches`: withdraw the search and ordering inputs, state the paging limitation (RS-11517).
  - Removed `searchText`, `searchAsin`, `orderBy` and `sortOrder`. `GET /v1/niches` binds only `currentPage` and `pageSize` and drops unknown query params silently, so these four filtered nothing while the tool told the model they did.
  - The description now says that the API does not apply paging yet: one call returns every niche of the account whatever `currentPage`/`pageSize` say, the pagination metadata describes a page that was not applied, and walking pages only repeats the same rows. Read `data` once and filter locally.
  - Verified against prod on 2026-08-28 on an org with 907 niches: `pageSize: 2` returned all 907 rows; page 2 was byte-identical to page 1; `searchText: "dog hat"` was byte-identical again, though only 80 rows contain that text.

  Both the filters and normal paging come back once the API fix ships (planned 2026-09-07). No change to the tool name or the response shape.

- db1f633: Add nine tools covering the remaining public `/v1` write endpoints: `add_rank_radar_search_terms`, `pause_rank_radar_search_terms`, `resume_rank_radar_search_terms`, `pause_rank_radar`, `resume_rank_radar`, `delete_rank_radar`, `delete_niche`, `generate_listing_copy` and `get_listing_copy_generation_status`. The pause tools sit on the API's "archive" endpoints, renamed because archiving there pauses — `status: ARCHIVED` in `list_rank_radars` means deleted.

  The `confirm: true` gate is applied only where an action cannot be undone — the two deletes and `generate_listing_copy`, which spends an AI Copywriter prompt. Pause/resume and add-search-terms are not gated: they move Daily Tracked Keywords capacity, which the backend frees again on pause, and each is undone by its counterpart.

  Also adds `httpDelete` to the API client.

- 69561d2: `list_rank_radars`: correct the status enum, cap `pageSize`, and stop leaking `krt_asin` internals (RS-11518).
  - `status` now offers the values the API actually honors: `ACTIVE`, `PAUSED`, `ARCHIVED` and `ALL`. The three advertised before were partly fiction — the API accepted only `ALL`/`PAUSED` and answered anything else with the active set and no error, so `status: "ARCHIVED"` returned every active Rank Radar. The paired API fix (RS-11518) makes each value select what it names and rejects an unknown one with 400.
  - `pageSize` is capped at 50, the API's real maximum. The schema claimed 100, which the API silently replaced with the default 20.
  - Each item's `asin` is now the ASIN string instead of a `krt_asin` row. The row carried `id`, `krtId` (a copy of the item's own `id`), `parent_asin`, `image_url`, `variation_attributes`, `created_at`, `updated_at` and `deleted_at` — internal identifiers and logging timestamps that no tool accepts as input.
  - Each item now carries `status` in the same vocabulary the filter accepts. It used to be the internal `"normal"`, which matched no input value.
  - The description no longer names fields that are not returned.

### Patch Changes

- f2176ce: Require complete read/write annotations on every tool, and add `openWorldHint: false` to the three write tools.

  `annotations` is now a required field on `ToolDefinition` / `AnyTool`: read tools must declare `readOnlyHint: true`; write tools must declare `readOnlyHint: false` plus `destructiveHint` and `openWorldHint`. The in-product connector directories review these — Claude's Connectors Directory requires `title` + `readOnlyHint`/`destructiveHint`, and OpenAI's plugin review additionally requires `openWorldHint` on write tools and names missing or wrong hint values as a rejection cause. `create_niche_dive`, `create_rank_radar` and `redive_niche` set `openWorldHint: false`: they change only the caller's own DataDive account, never public internet state.

## 0.10.0

### Minor Changes

- dc32086: `list_niches`: truthful pagination and new filters (RS-11517).
  - `pageSize` is now capped at 50, the API's real maximum. The schema used to advertise 100, which the API silently clamped; combined with a server bug that ignored paging altogether, the tool looked like it returned everything. It never did by contract — walk `currentPage` while `hasNext` is true.
  - New `searchText` (label / hero keyword), `searchAsin` (niches whose competitor set contains the ASIN), `orderBy` (`lastDived` | `name`) and `sortOrder` (`ASC` | `DESC`) inputs, forwarded to `GET /v1/niches`. Prefer them over paging through the whole account.

### Patch Changes

- b0e66e2: State retry-unsafety in the three write tools' descriptions (RS-11519): `create_niche_dive`, `redive_niche` and `create_rank_radar` now say each call spends tokens again and creates a separate dive / re-dive / Rank Radar, and point at `get_dive_status` / `list_niches` / `list_rank_radars` to check what already exists instead of re-calling. Documentation only — the `confirm: true` gate and all behavior are unchanged.

## 0.9.0

### Minor Changes

- b51ffe2: Add `redive_niche` — refresh an existing niche with current Amazon data instead of creating a new one (RS-11198).
  - Wraps `POST /v1/niches/{nicheId}/redive`. Two modes: `same_competitors` re-dives the niche's current competitor set, and `discover` finds a fresh set of `numberOfCompetitors` ASINs, steerable with `heroAsin`, `lockedAsins` and `excludedAsins`.
  - A token-spending write (`datadive.write`, `destructiveHint: true`), so it goes through the same `confirm: true` gate as `create_niche_dive` / `create_rank_radar`.
  - Asynchronous like a new dive: returns a `diveId` and `estimatedCompletionDate` to poll with `get_dive_status`. The niche keeps its `nicheId`, so existing rank radars and reports follow the refreshed data — `get_dive_status` now says so, and covers both entry points.

## 0.8.0

### Minor Changes

- 5101b1c: Expose an embeddable library entry for the remote MCP resource server (RS-11347):
  - New package export (`@datadive-tools/mcp`) with `buildServer`, `allTools`, `requiredScope`, `loadConfig`, `SCOPE_READ`/`SCOPE_WRITE`, `ApiError`, `PKG_VERSION`, and the `Config`/`Credentials`/`ToolDefinition` types. The stdio bin is unchanged.
  - Pluggable credentials: `Config.apiKey` is replaced by `Config.credentials` — `{ kind: "api-key", apiKey }` (local stdio path, unchanged behavior) or `{ kind: "bearer", token }`, which sends `Authorization: Bearer` to `/v1` for the OAuth path.
  - Optional OAuth scope gating: when `Config.scopes` is set, read tools require `datadive.read` and the token-spending writes require `datadive.write`; unset (stdio) means no gating.
  - Every read tool now carries `readOnlyHint: true` (the two writes already carried `readOnlyHint: false` + `destructiveHint: true`), so MCP clients can allow-read / block-write.

## 0.7.0

### Minor Changes

- af066ab: Add three read-only seller-profile tools:
  - `list_seller_profiles` — paginated list of connected Amazon seller accounts (`sellerId`, `sellerName`, `marketplace`, `hasAdApi`, `createdAt`). This is the discovery step that yields the `sellerId` + `marketplace` the seller-scoped tools (and the alert tools) require. Wraps `GET /v1/seller_profiles`.
  - `get_seller_catalog` — paginated catalog of a seller's own ASINs, filterable by `search`, `brand`, and `status` (Active by default). Wraps `GET /v1/seller_profiles/{sellerId}/marketplaces/{marketplace}/catalog`.
  - `get_seller_listing_changes` — paginated price/content/image changes on a seller's listings, filterable by `types`, `asin`, `brand`, `search`, and a `startDate`/`endDate` range with `sortBy`/`sortOrder`; pass `includeCorrelations: true` to attach per-change ranking/conversion impact. Wraps `GET /v1/seller_profiles/{sellerId}/marketplaces/{marketplace}/listing-changes`.

  Also updates `get_asin_inventory_distribution` to point users at `list_seller_profiles` for discovering their `sellerId` (previously it noted no such tool existed).

## 0.6.0

### Minor Changes

- 7f887f9: Add write tools for creating niche dives and rank radars — the server's first non-read-only operations.
  - `create_niche_dive` — starts niche research from a seed ASIN (`marketplace`, `asin`, `numberOfCompetitors`). Wraps `POST /v1/niches/dives`; runs asynchronously and returns a `diveId` plus an estimated completion time.
  - `get_dive_status` — polls a dive by `diveId`, returning `in_progress`, `success` (with the new `nicheId` and token usage), or `error`. Wraps `GET /v1/niches/dives/{diveId}`.
  - `create_rank_radar` — starts tracking keyword rankings for an ASIN in a niche (`asin`, `numberOfKeywords`, `nicheId`). Wraps `POST /v1/niches/rank-radars` and returns a `rankRadarId`.

  Both creation tools spend billable tokens irreversibly, so they require an explicit `confirm: true` and are marked with MCP destructive annotations. Set the new `DATADIVE_AUTO_CONFIRM_WRITES` env var truthy to skip the confirmation gate. Adds `httpPost` to the API client.

## 0.5.0

### Minor Changes

- d8caf5f: Add three read-only tools: `get_niche_roots` (keyword lexical roots for a niche — high-impact words with frequency and broad search volume), `get_quota` (current usage/capacity per billable feature plus next refresh date), and `list_usage` (paginated billable usage logs, filterable by `type`, `search`, and `startDate`/`endDate`). Wraps `GET /v1/niches/{nicheId}/roots`, `GET /v1/quota`, and `GET /v1/usage`.

## 0.4.0

### Minor Changes

- 3c3d43f: Add `list_indexing_issue_alerts` and `list_blind_spend_alerts` tools — paginated, read-only access to the new `/v1/alerts/indexing-issues` and `/v1/alerts/blind-spend` endpoints, with `sellerId`/`marketplace`/`status`/`updatedSince` filters.

## 0.3.0

### Minor Changes

- 11762fd: Warn when a newer version is available. The version reported in the User-Agent (and to the MCP client) is now sourced from `package.json` at build time instead of a hardcoded constant, so it can't drift. On each API response the server reads an `x-datadive-mcp-latest` header advertised by the backend and, if it's running an older release, appends a one-time upgrade nudge to a tool result so the assistant can relay it to the user.

## 0.2.0

### Minor Changes

- baf0cc9: Add `get_asin_inventory_distribution` tool — returns per-fulfillment-center sellable inventory for a given ASIN. Wraps `GET /v1/sellers/{sellerId}/marketplaces/{marketplace}/asins/{asin}/inventory` and returns `totalSellableUnits` plus a per-FC `distribution` array.
- baf0cc9: Drop support for Node.js <22. `engines.node` is now `>=22`, aligning with the actively supported LTS line. CI also bumped to Node 24.

### Patch Changes

- ff86f98: Fix incorrect API key portal URL in error messages and config docs (was `app.datadive.tools`, should be `2.datadive.tools`).

## 0.1.0

Initial release. MVP MCP server that wraps the existing DataDive `/v1/*` external
API as 6 read-only tools usable from Claude Desktop, Claude Code, and Cursor.

### Tools

- `list_niches` — list user's niches (paginated)
- `get_niche_keywords` — master keyword list for a niche
- `get_niche_competitors` — competitor ASINs and niche statistics
- `get_ranking_juice` — DataDive proprietary ranking-juice metric per competitor
- `list_rank_radars` — list of keyword rank trackers (paginated, filterable)
- `get_rank_radar_data` — historical keyword rankings for a rank radar (date-range)

### Auth

Requires a DataDive API key. Generate one at https://2.datadive.tools/api-key
(billing-manager role required, Standard plan or higher).
