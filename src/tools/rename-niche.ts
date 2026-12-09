import { z } from "zod";
import { httpPatch } from "../http/client.js";
import { NICHE_NAME_MAX_LENGTH, type RenameNicheResult } from "../types/api.js";
import type { ToolDefinition } from "./types.js";

const inputSchema = {
  nicheId: z.string().min(1).describe("The niche to rename. Get one from `list_niches`."),
  nicheLabel: z
    .string()
    .trim()
    .min(1)
    .max(NICHE_NAME_MAX_LENGTH)
    .describe(
      `The new niche name, 1-${NICHE_NAME_MAX_LENGTH} characters. Must be unique among the organization's ` +
        "niches in the same marketplace.",
    ),
};

export const renameNicheTool: ToolDefinition<typeof inputSchema> = {
  name: "rename_niche",
  title: "Rename a Niche",
  description:
    "Use this to change a niche's name (its `nicheLabel` in `list_niches`). Free, and undone by renaming it " +
    "back, so no confirmation is required; nothing is re-dived. A name another niche of the organization " +
    "already has in the same marketplace fails with a conflict and nothing changes. Needs Manage access to " +
    "the niche, as in the web app. Returns the `nicheId` and the saved `nicheLabel`.",
  inputSchema,
  annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
  handler: async (args, ctx) => {
    return await httpPatch<RenameNicheResult>(
      { config: ctx.config, toolName: "rename_niche" },
      `/v1/niches/${encodeURIComponent(args.nicheId)}`,
      { nicheLabel: args.nicheLabel },
    );
  },
};
