// 한 장을 Markdown 글로 바꿔요. AI 에게 그대로 붙여 넣을 수 있게 복사 버튼이 써요.
import { isValidElement, type ReactNode } from "react";
import { SIZE_SPECS, type Block, type Chapter } from "./content";

type Kids = { children?: ReactNode; href?: string };

/** 본문 조각을 글자로. 코드 조각은 백틱, 링크는 Markdown 링크로 남겨요 */
function plain(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plain).join("");
  if (!isValidElement<Kids>(node)) return "";
  const inner = plain(node.props.children);
  if (node.type === "code") return `\`${inner}\``;
  if (node.type === "a") return `[${inner}](${node.props.href ?? ""})`;
  return inner;
}

const row = (cells: string[]) => `| ${cells.map((c) => c.replace(/\|/g, "\\|")).join(" | ")} |`;

function write(block: Block, depth: number): string {
  switch (block.kind) {
    case "text":
      return plain(block.body);
    case "sub":
      return `${"#".repeat(depth)} ${block.title}`;
    case "video":
      return `[시연 영상](${block.src}): ${block.caption}`;
    case "code":
      return `${block.file ? `\`${block.file}\`\n\n` : ""}\`\`\`\n${block.body}\n\`\`\``;
    case "table":
      return [row(block.head), row(block.head.map(() => "---")), ...block.rows.map(row)].join("\n");
    case "terms":
      return block.rows.map(([term, note]) => `- \`${term}\`: ${note}`).join("\n");
    case "facts":
      return block.rows.map(([value, name]) => `- ${name}: ${value}`).join("\n");
    case "cards":
      return block.rows.map((r) => `- **${r.title}** (\`${r.tag}\`): ${r.body}`).join("\n");
    case "sizes":
      return [row(["크기", "칸"]), row(["---", "---"]), ...SIZE_SPECS.map((s) => row([s.name, `${s.across}x${s.down}`]))].join("\n");
    case "steps":
      return block.steps.map((s, n) => [`${"#".repeat(depth)} ${n + 1}. ${s.title}`, ...s.blocks.map((b) => write(b, depth + 1))].join("\n\n")).join("\n\n");
  }
}

export function chapterMarkdown(chapter: Chapter): string {
  return [`# ${chapter.label}`, ...chapter.blocks.map((b) => write(b, 2))].join("\n\n") + "\n";
}
