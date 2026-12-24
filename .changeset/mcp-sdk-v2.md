---
"@datadive-tools/mcp": minor
---

Move to the MCP SDK v2 server package and zod 4 (RS-12737).

`@modelcontextprotocol/sdk` is replaced by `@modelcontextprotocol/server`, which has no HTTP stack: express, body-parser, proxy-addr, hono, ajv and cross-spawn are no longer installed with this package. The tools, their arguments and their results are unchanged. Hosts that embed the library entry: `inputSchema` is now a zod 4 raw shape and `buildServer()` returns the SDK v2 `McpServer`.
