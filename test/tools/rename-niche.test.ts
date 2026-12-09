import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { z } from "zod";
import { renameNicheTool } from "../../src/tools/rename-niche.js";
import { NICHE_NAME_MAX_LENGTH } from "../../src/types/api.js";
import { CTX, mockFetch, getCallUrl, getCallInit } from "./_helpers.js";

describe("rename_niche tool", () => {
  let originalFetch: typeof fetch;
  beforeEach(() => {
    originalFetch = globalThis.fetch;
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("PATCHes /v1/niches/:nicheId with the new name and returns the saved one", async () => {
    const saved = { nicheId: "z515cGOFg3", nicheLabel: "Dog bowls" };
    const fetchMock = mockFetch({ success: true, data: saved });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await renameNicheTool.handler({ nicheId: "z515cGOFg3", nicheLabel: "Dog bowls" }, CTX);

    expect(new URL(getCallUrl(fetchMock)).pathname).toBe("/v1/niches/z515cGOFg3");
    const init = getCallInit(fetchMock);
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(init.body as string)).toEqual({ nicheLabel: "Dog bowls" });
    expect(result).toEqual(saved);
  });

  it("URL-encodes the nicheId", async () => {
    const fetchMock = mockFetch({ success: true, data: {} });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await renameNicheTool.handler({ nicheId: "a/b c", nicheLabel: "x" }, CTX);

    expect(getCallUrl(fetchMock)).toContain("/v1/niches/a%2Fb%20c");
  });

  it("trims the name and rejects a blank or over-long one at the schema level", () => {
    const schema = z.object(renameNicheTool.inputSchema);
    expect(schema.parse({ nicheId: "n", nicheLabel: "  Dog bowls " }).nicheLabel).toBe("Dog bowls");
    expect(() => schema.parse({ nicheId: "n", nicheLabel: "   " })).toThrow();
    expect(() => schema.parse({ nicheId: "n", nicheLabel: "a".repeat(NICHE_NAME_MAX_LENGTH + 1) })).toThrow();
  });
});
