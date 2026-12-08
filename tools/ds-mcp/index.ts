#!/usr/bin/env node
// stdio 로 도는 디자인 시스템 MCP 서버. .mcp.json 이 `node tools/ds-mcp/index.ts` 로 띄워요.
// stdout 은 프로토콜 전용이라 로그는 stderr 로만 써요.
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { createServer } from "./server.ts";

const server = createServer();
await server.connect(new StdioServerTransport());
console.error("ds-mcp: 준비됐어요 (stdio)");
