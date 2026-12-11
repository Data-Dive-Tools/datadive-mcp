import { describe, expect, it } from "vitest";
import {
  NO_LOG_MESSAGE,
  UNKNOWN_MESSAGE,
  classifyPublishFailure,
} from "../../.github/scripts/classify-publish-error.mjs";

// Real output of the failed Release run on 2026-12-11 (Sigstore Rekor outage).
const SIGSTORE_2026_12_11 = `
🦋  info Publishing "@datadive-tools/mcp" at "0.22.0"
🦋  error an error occurred while publishing @datadive-tools/mcp: TLOG_CREATE_ENTRY_ERROR error creating tlog entry - (502) Bad Gateway
🦋  error (502) Bad Gateway
🦋  error npm error code TLOG_CREATE_ENTRY_ERROR
🦋  error npm error error creating tlog entry - (502) Bad Gateway
🦋  error npm error cause (502) Bad Gateway
🦋  error npm error A complete log of this run can be found in: /home/runner/.npm/_logs/2026-12-11T14_04_33_084Z-debug-0.log
`;

describe("classifyPublishFailure", () => {
  it("names the signing service for the 2026-12-11 failure, not the registry", () => {
    const result = classifyPublishFailure(SIGSTORE_2026_12_11);
    expect(result.cause).toBe("signing");
    expect(result.message).toContain("status.sigstore.dev");
  });

  it.each([
    ["npm error code E401\nnpm error 401 Unauthorized - PUT https://registry.npmjs.org/@datadive-tools%2fmcp", "auth"],
    ["npm error code E403\nnpm error 403 Forbidden - you are not authorized to publish", "auth"],
    ["npm error code ENEEDAUTH\nnpm error need auth This command requires you to be logged in", "auth"],
    ["npm error code EOTP\nnpm error This operation requires a one-time password", "auth"],
    ["npm error code EPUBLISHCONFLICT", "version-exists"],
    ["npm error code E403\nnpm error 403 Forbidden - PUT https://registry.npmjs.org/@datadive-tools%2fmcp - You cannot publish over the previously published versions: 0.22.0", "version-exists"],
    ["npm error You cannot publish over the previously published versions: 0.22.0", "version-exists"],
    ["npm error code E503\nnpm error 503 Service Unavailable - PUT https://registry.npmjs.org/", "registry"],
    ["npm error code ETIMEDOUT\nnpm error network request failed", "registry"],
    ["npm error code ECONNRESET", "registry"],
    ["npm error (502) Bad Gateway", "registry"],
  ])("classifies %j as %s", (text, cause) => {
    expect(classifyPublishFailure(text).cause).toBe(cause);
  });

  it("falls back to unknown for output it does not recognise", () => {
    expect(classifyPublishFailure("npm error code ELIFECYCLE\nnpm error lint failed")).toEqual({
      cause: "unknown",
      message: UNKNOWN_MESSAGE,
    });
  });

  it("says no publish ran when there is no log", () => {
    expect(classifyPublishFailure(null)).toEqual({ cause: "no-publish", message: NO_LOG_MESSAGE });
  });

  it("does not treat a successful publish notice as a failure cause", () => {
    const ok = "npm notice publish Signed provenance statement with source and build information\n🦋  New tag:  v0.22.0";
    expect(classifyPublishFailure(ok).cause).toBe("unknown");
  });
});
