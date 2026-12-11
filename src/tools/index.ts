/**
 * Tool registry. The order here is the order tools appear in `tools/list`
 * over the MCP transport, which biases LLM discovery — keep "discovery" tools
 * (the ones that return IDs needed by other tools) at the top.
 */

import { listNichesTool } from "./list-niches.js";
import { listFastKeywordsTool } from "./list-fast-keywords.js";
import { getFastKeywordsTool } from "./get-fast-keywords.js";
import { getFastKeywordsKeywordsTool } from "./get-fast-keywords-keywords.js";
import { runFastKeywordsTool } from "./run-fast-keywords.js";
import { refreshFastKeywordsTool } from "./refresh-fast-keywords.js";
import { listSpacesTool } from "./list-spaces.js";
import { listLabelsTool } from "./list-labels.js";
import { addNicheSpacesTool } from "./add-niche-spaces.js";
import { removeNicheSpacesTool } from "./remove-niche-spaces.js";
import { addNicheLabelsTool } from "./add-niche-labels.js";
import { removeNicheLabelsTool } from "./remove-niche-labels.js";
import { getNicheKeywordsTool } from "./get-niche-keywords.js";
import { getNicheOutlierKeywordsTool, getNicheResidueKeywordsTool } from "./get-niche-keyword-lists.js";
import { listKeywordExclusionsTool } from "./list-keyword-exclusions.js";
import { getNicheRootsTool } from "./get-niche-roots.js";
import { getNicheCompetitorsTool } from "./get-niche-competitors.js";
import { getRankingJuiceTool } from "./get-ranking-juice.js";
import { listRankRadarsTool } from "./list-rank-radars.js";
import { getRankRadarDataTool } from "./get-rank-radar-data.js";
import { getRankRadarSqpDataTool } from "./get-rank-radar-sqp-data.js";
import { getRankRadarPpcDataTool } from "./get-rank-radar-ppc-data.js";
import { createRankRadarTool } from "./create-rank-radar.js";
import { createNicheDiveTool } from "./create-niche-dive.js";
import { createNicheDiveFromCompetitorsListTool } from "./create-niche-dive-from-competitors-list.js";
import { rediveNicheTool } from "./redive-niche.js";
import { getDiveStatusTool } from "./get-dive-status.js";
import { addNicheKeywordsTool } from "./add-niche-keywords.js";
import { removeNicheKeywordsTool } from "./remove-niche-keywords.js";
import { addKeywordExclusionsTool } from "./add-keyword-exclusions.js";
import { removeKeywordExclusionsTool } from "./remove-keyword-exclusions.js";
import { deleteNicheTool } from "./delete-niche.js";
import { renameNicheTool } from "./rename-niche.js";
import { pauseRankRadarTool } from "./pause-rank-radar.js";
import { resumeRankRadarTool } from "./resume-rank-radar.js";
import { deleteRankRadarTool } from "./delete-rank-radar.js";
import { addRankRadarSearchTermsTool } from "./add-rank-radar-search-terms.js";
import { pauseRankRadarSearchTermsTool } from "./pause-rank-radar-search-terms.js";
import { resumeRankRadarSearchTermsTool } from "./resume-rank-radar-search-terms.js";
import { listRankRadarTagsTool } from "./list-rank-radar-tags.js";
import { createRankRadarTagTool } from "./create-rank-radar-tag.js";
import { updateRankRadarTagTool } from "./update-rank-radar-tag.js";
import { deleteRankRadarTagTool } from "./delete-rank-radar-tag.js";
import { addRankRadarTagSearchTermsTool } from "./add-rank-radar-tag-search-terms.js";
import { removeRankRadarTagSearchTermsTool } from "./remove-rank-radar-tag-search-terms.js";
import { generateListingCopyTool } from "./generate-listing-copy.js";
import { getListingCopyGenerationStatusTool } from "./get-listing-copy-generation-status.js";
import { listSellerProfilesTool } from "./list-seller-profiles.js";
import { getSellerCatalogTool } from "./get-seller-catalog.js";
import { getSellerListingChangesTool } from "./get-seller-listing-changes.js";
import { listPpcCampaignsTool } from "./list-ppc-campaigns.js";
import { getAsinInventoryDistributionTool } from "./get-asin-inventory-distribution.js";
import { listIndexingIssueAlertsTool } from "./list-indexing-issue-alerts.js";
import { listBlindSpendAlertsTool } from "./list-blind-spend-alerts.js";
import { getQuotaTool } from "./get-quota.js";
import { listUsageTool } from "./list-usage.js";
import type { AnyTool } from "./types.js";

// Note on the cast: each ToolDefinition<S> has a handler typed to its specific
// schema; the registry needs a uniform shape. The MCP SDK validates incoming
// args against `inputSchema` before calling the handler, so the cast is safe.
export const allTools: ReadonlyArray<AnyTool> = [
  listNichesTool,
  listFastKeywordsTool,
  getFastKeywordsTool,
  getFastKeywordsKeywordsTool,
  listSpacesTool,
  listLabelsTool,
  getNicheKeywordsTool,
  getNicheOutlierKeywordsTool,
  getNicheResidueKeywordsTool,
  listKeywordExclusionsTool,
  getNicheRootsTool,
  getNicheCompetitorsTool,
  getRankingJuiceTool,
  listRankRadarsTool,
  getRankRadarDataTool,
  getRankRadarSqpDataTool,
  getRankRadarPpcDataTool,
  listRankRadarTagsTool,
  createRankRadarTool,
  runFastKeywordsTool,
  refreshFastKeywordsTool,
  createNicheDiveTool,
  createNicheDiveFromCompetitorsListTool,
  rediveNicheTool,
  getDiveStatusTool,
  addNicheKeywordsTool,
  removeNicheKeywordsTool,
  addKeywordExclusionsTool,
  removeKeywordExclusionsTool,
  addNicheSpacesTool,
  removeNicheSpacesTool,
  addNicheLabelsTool,
  removeNicheLabelsTool,
  renameNicheTool,
  addRankRadarSearchTermsTool,
  pauseRankRadarSearchTermsTool,
  resumeRankRadarSearchTermsTool,
  createRankRadarTagTool,
  updateRankRadarTagTool,
  addRankRadarTagSearchTermsTool,
  removeRankRadarTagSearchTermsTool,
  deleteRankRadarTagTool,
  pauseRankRadarTool,
  resumeRankRadarTool,
  deleteRankRadarTool,
  deleteNicheTool,
  generateListingCopyTool,
  getListingCopyGenerationStatusTool,
  listSellerProfilesTool,
  getSellerCatalogTool,
  getSellerListingChangesTool,
  listPpcCampaignsTool,
  getAsinInventoryDistributionTool,
  listIndexingIssueAlertsTool,
  listBlindSpendAlertsTool,
  getQuotaTool,
  listUsageTool,
] as unknown as ReadonlyArray<AnyTool>;

export type { ToolDefinition, AnyTool } from "./types.js";
