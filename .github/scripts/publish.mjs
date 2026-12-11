// Runs `changeset publish` for the Release workflow and keeps a copy of its
// output in $PUBLISH_LOG, so a later step can say why a publish failed.
//
// stdout must pass through unchanged: changesets/action detects a publish by
// the "New tag:" line it prints. The exit code is passed through too.
import { spawn } from "node:child_process";
import { createWriteStream } from "node:fs";

const logPath = process.env.PUBLISH_LOG;
const log = logPath ? createWriteStream(logPath, { flags: "w" }) : null;

const finish = (code) => {
  if (log) log.end(() => process.exit(code));
  else process.exit(code);
};

const child = spawn("npx", ["changeset", "publish"], {
  stdio: ["inherit", "pipe", "pipe"],
  shell: process.platform === "win32",
});

child.stdout.on("data", (chunk) => {
  process.stdout.write(chunk);
  log?.write(chunk);
});
child.stderr.on("data", (chunk) => {
  process.stderr.write(chunk);
  log?.write(chunk);
});
child.on("error", (err) => {
  const line = `could not start changeset publish: ${err.message}\n`;
  process.stderr.write(line);
  log?.write(line);
  finish(1);
});
child.on("close", (code) => finish(code ?? 1));
