// npm 패키지 진입점. 빌드가 굳힌 데이터(harness-baked)를 꽂은 뒤 레포용 서버(tools/ds-mcp/index.ts)를 그대로 띄워요.
import baked from "harness-baked";
import { setBakedData } from "../../../tools/ds-mcp/core.ts";

setBakedData(baked);
await import("../../../tools/ds-mcp/index.ts");
