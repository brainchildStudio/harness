// 컴포넌트 정보를 소스에서 뽑는다. 손으로 적은 목록이 없어서 컴포넌트를 고치면 MCP 답도 같이 바뀌어요.
//   props: src/ui/<이름>.tsx 의 함수 매개변수 타입과 기본값
//   쓰는 토큰: 컴포넌트가 쓰는 클래스(h-btn 등)가 ui.css 에서 읽는 var(--*)
//   사용 예: src/showcase/component-demos.tsx 에서 처음 나오는 JSX
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseSync } from "oxc-parser";

export interface ComponentProp {
  name: string;
  type: string;
  required: boolean;
  default?: string;
}

export interface ComponentInfo {
  name: string;
  file: string;
  description: string;
  props: ComponentProp[];
  /** 타입이 그대로 이어받는 것(예: 버튼의 기본 속성) */
  extendsFrom: string[];
  tokens: string[];
  classes: string[];
  /** 토큰을 읽는 Tailwind 클래스(ui.css 를 거치지 않는 컴포넌트) */
  tokenClasses: string[];
  example: string;
}

type Node = Record<string, any>;

// 색 토큰을 읽는 Tailwind 클래스. 크기, 두께처럼 토큰 색이 아닌 것은 뺀다
const TOKEN_CLASS = /^(bg|text|ring|border|fill|stroke|divide)-[a-z]+(-[a-z]+)*$/;
const PLAIN_CLASS = /^(text-(xs|sm|base|lg|xl|center|left|right|ellipsis|nowrap)|ring-inset|border-(collapse|separate|solid|dashed)|bg-(none|clip|cover|center))$/;

const dedent = (s: string) => {
  const lines = s.split("\n");
  const indent = Math.min(...lines.slice(1).filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length), Infinity);
  return lines.map((l, i) => (i === 0 || !Number.isFinite(indent) ? l : l.slice(indent))).join("\n");
};

const walk = (n: unknown, visit: (n: Node) => void) => {
  if (!n || typeof n !== "object") return;
  if (Array.isArray(n)) return n.forEach((x) => walk(x, visit));
  const node = n as Node;
  if (typeof node.type === "string") visit(node);
  for (const k of Object.keys(node)) if (k !== "type" && k !== "start" && k !== "end") walk(node[k], visit);
};

/** 선언 바로 앞의 블록 주석(JSDoc)을 한 줄로 */
function docBefore(comments: Node[], text: string, start: number): string {
  const c = comments.filter((x) => x.type === "Block" && x.value.startsWith("*") && x.end <= start && text.slice(x.end, start).trim() === "").pop();
  if (!c) return "";
  return c.value
    .split("\n")
    .map((l: string) => l.replace(/^\s*\*+\s?/, "").trim())
    .filter(Boolean)
    .join(" ");
}

function cssTokens(css: string, classes: string[]): string[] {
  const out = new Set<string>();
  // 규칙 블록: 선택자 { 본문 }. 안쪽 @layer 는 괄호 깊이를 세어 걸러요.
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (let m = re.exec(css); m; m = re.exec(css)) {
    const sel = m[1];
    if (!classes.some((c) => new RegExp(`\\.${c}(?![\\w-])`).test(sel))) continue;
    for (const v of m[2].matchAll(/var\((--[a-z][\w-]*)/g)) out.add(v[1]);
  }
  return [...out].sort();
}

export function extractComponents(root: string): ComponentInfo[] {
  const dir = join(root, "src/ui");
  const css = readFileSync(join(dir, "ui.css"), "utf8");
  // 사용 예를 찾을 화면 코드. 먼저 나오는 파일의 첫 사용을 써요.
  const demoFiles = ["src/showcase/component-demos.tsx", ...readdirSync(join(root, "src/widgets/finance")).sort().map((n) => `src/widgets/finance/${n}`)].filter((f) => f.endsWith(".tsx"));
  const demos = demoFiles.map((f) => {
    const src = readFileSync(join(root, f), "utf8");
    return { src, ast: parseSync(f, src, { lang: "tsx" }) };
  });
  const cssClasses = new Set([...css.matchAll(/\.(h-[\w-]+)/g)].map((m) => m[1]));

  const found: ComponentInfo[] = [];
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".tsx")).sort()) {
    const text = readFileSync(join(dir, f), "utf8");
    const { program, comments } = parseSync(f, text, { lang: "tsx" });
    const aliases = new Map<string, Node>();
    walk(program, (n) => {
      if (n.type === "TSTypeAliasDeclaration") aliases.set(n.id.name, n.typeAnnotation);
    });

    for (const stmt of program.body as Node[]) {
      const decl = stmt.type === "ExportNamedDeclaration" ? stmt.declaration : null;
      if (!decl || decl.type !== "FunctionDeclaration" || !/^[A-Z]/.test(decl.id?.name ?? "")) continue;
      const param = decl.params[0] as Node | undefined;
      const props: ComponentProp[] = [];
      const extendsFrom: string[] = [];
      const defaults = new Map<string, string>();
      if (param?.type === "ObjectPattern") {
        for (const p of param.properties as Node[]) {
          if (p.type === "Property" && p.value.type === "AssignmentPattern") defaults.set(p.key.name, text.slice(p.value.right.start, p.value.right.end));
        }
      }
      // 매개변수 타입 -> 타입 별칭을 따라가며 속성 목록을 모은다
      const collect = (t: Node | undefined) => {
        if (!t) return;
        if (t.type === "TSTypeAnnotation") return collect(t.typeAnnotation);
        if (t.type === "TSTypeLiteral") {
          for (const m of t.members as Node[]) {
            if (m.type !== "TSPropertySignature") continue;
            const name = m.key.name ?? m.key.value;
            props.push({ name, type: m.typeAnnotation ? text.slice(m.typeAnnotation.typeAnnotation.start, m.typeAnnotation.typeAnnotation.end) : "unknown", required: !m.optional, ...(defaults.has(name) ? { default: defaults.get(name) } : {}) });
          }
        } else if (t.type === "TSIntersectionType") (t.types as Node[]).forEach(collect);
        else if (t.type === "TSTypeReference") {
          const ref = t.typeName.name as string;
          if (aliases.has(ref)) collect(aliases.get(ref));
          else extendsFrom.push(text.slice(t.start, t.end));
        }
      };
      collect(param?.typeAnnotation);

      // 클래스: 컴포넌트 안의 문자열 중 h-* 이름
      const classes = new Set<string>();
      const tokenClasses = new Set<string>();
      const take = (str: string) => {
        for (const c of str.split(/\s+/)) {
          if (cssClasses.has(c)) classes.add(c);
          else if (TOKEN_CLASS.test(c) && !PLAIN_CLASS.test(c)) tokenClasses.add(c);
        }
      };
      walk(decl.body, (n) => {
        if (n.type === "Literal" && typeof n.value === "string") take(n.value);
        if (n.type === "TemplateElement") take(n.value.cooked ?? "");
      });
      const base = [...classes];

      // 사용 예: 데모에서 이 컴포넌트가 처음 나오는 JSX 한 줄 묶음
      let example = "";
      for (const d of demos) {
        if (example) break;
        walk(d.ast.program, (n) => {
          if (example || n.type !== "JSXElement" || n.openingElement.name.name !== decl.id.name) return;
          example = d.src.slice(n.start, n.end);
        });
      }

      found.push({
        name: decl.id.name,
        file: `src/ui/${f}`,
        description: docBefore(comments as Node[], text, stmt.start),
        props,
        extendsFrom,
        tokens: cssTokens(css, base),
        classes: base,
        tokenClasses: [...tokenClasses].sort(),
        example: dedent(example).split("\n").slice(0, 10).join("\n"),
      });
    }
  }
  return found;
}
