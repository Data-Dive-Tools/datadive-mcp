// Turns the output of a failed `changeset publish` into one short message that
// names the outside service at fault. Used by the Release workflow for the run
// annotation and the Slack failure post.
//
// Order matters: a Sigstore failure also prints "(502) Bad Gateway", so the
// signing check runs before the generic registry/network check. npm reports
// "cannot publish over" as E403, so that check runs before the login check.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const RULES = [
  {
    cause: "signing",
    // npm provenance: GitHub OIDC -> Sigstore Fulcio (certificate) -> Rekor (transparency log).
    pattern: /TLOG_CREATE_ENTRY_ERROR|error creating tlog entry|\brekor\b|\bfulcio\b|sigstore|error creating signing certificate/i,
    message:
      "npm signing service (Sigstore) is down. Not a code problem. Check https://status.sigstore.dev and https://status.npmjs.org, then re-run the failed job.",
  },
  {
    cause: "version-exists",
    pattern: /\bEPUBLISHCONFLICT\b|cannot publish over|previously published version/i,
    message:
      "This version is already on npm. Nothing to publish. If the API still reports the old version, re-run the failed job to write it again.",
  },
  {
    cause: "auth",
    pattern: /\bE401\b|\bE403\b|\bENEEDAUTH\b|\bEOTP\b|401 Unauthorized|403 Forbidden|one-time password|authentication token|not authorized to publish/i,
    message:
      "npm refused the login. The NPM_TOKEN secret is expired or has no publish rights for this package. Renew the token, then re-run the failed job.",
  },
  {
    cause: "registry",
    pattern: /\bE5\d\d\b|\(5\d\d\)|\b5\d\d (?:Bad Gateway|Service Unavailable|Gateway Time-?out|Internal Server Error)|\bETIMEDOUT\b|\bECONNRESET\b|\bECONNREFUSED\b|\bENOTFOUND\b|\bEAI_AGAIN\b|socket hang up|network request failed/i,
    message:
      "npm registry or network problem. Not a code problem. Check https://status.npmjs.org, then re-run the failed job.",
  },
];

export const NO_LOG_MESSAGE = "The release step failed before npm publish started. See the run log.";
export const UNKNOWN_MESSAGE = "npm publish failed for a reason this check does not know. See the run log.";

/** @param {string | null | undefined} text publish output; null when no publish ran */
export function classifyPublishFailure(text) {
  if (text === null || text === undefined) return { cause: "no-publish", message: NO_LOG_MESSAGE };
  for (const rule of RULES) {
    if (rule.pattern.test(text)) return { cause: rule.cause, message: rule.message };
  }
  return { cause: "unknown", message: UNKNOWN_MESSAGE };
}

function main() {
  const logPath = process.argv[2] || process.env.PUBLISH_LOG;
  const text = logPath && existsSync(logPath) ? readFileSync(logPath, "utf8") : null;
  const { cause, message } = classifyPublishFailure(text);
  console.log(`::error title=Release failed (${cause})::${message}`);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `cause=${cause}\nmessage=${message}\n`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
