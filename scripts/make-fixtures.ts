// fixtures/*.before.tsx 에 ds-lint --fix 를 적용해 *.after.tsx 를 만든다.
// 만든 결과에 남은 위반은 사람이 고쳐야 하는 것이고, 손으로 고친 판은 *.final.tsx 로 따로 둔다.
import { readFileSync, writeFileSync } from "node:fs";
import { DEFAULT_CONFIG, fixSource, lintSource } from "../tools/ds-lint/lint.ts";

const NAMES = ["transfer-confirm"];
const COMPONENT = (kind: string) => (kind === "before" ? "Before" : kind === "after" ? "After" : "Final");

for (const name of NAMES) {
  const file = `fixtures/${name}.before.tsx`;
  const text = readFileSync(file, "utf8");
  const before = lintSource(file, text, DEFAULT_CONFIG);
  const fixed = fixSource(file, text, DEFAULT_CONFIG);
  const out = fixed.text
    .replace("TransferConfirmBefore", `TransferConfirm${COMPONENT("after")}`)
    .replace("// 일부러 규칙을 어긴 송금 확인 화면이에요. ds-lint 시연용이라 고치지 않아요.", "// 위의 before 파일에 ds-lint --fix 를 적용한 결과예요. 자동으로 고칠 수 없는 위반은 그대로 남아 있어요.");
  writeFileSync(`fixtures/${name}.after.tsx`, out);
  console.log(`${name}: 원본 ${before.length}건 -> --fix 뒤 ${fixed.remaining.length}건 (자동 수정 ${fixed.applied.length}건)`);
  for (const v of fixed.remaining) console.log(`  남음 ${v.line}:${v.col} ${v.ruleId} ${v.message}`);
}
