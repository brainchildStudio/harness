// 파일 하나, 파일 여러 개를 검사하고 자동 수정을 적용한다. CLI, 훅, 테스트, 쇼케이스 스냅샷이 모두 이 모듈을 쓴다.
// 검사 핵심은 core.ts(Node 없이 돎)에 있고, 여기에는 파일을 읽고 쓰는 부분과 Node 파서 연결만 남겨요.
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { extname, join, relative, resolve, sep } from "node:path";
import { parseSync } from "oxc-parser";
import { host } from "./host.ts";
import "./node-host.ts";
import { fixSource, lintSource, matchesAny } from "./core.ts";
import { DEFAULT_CONFIG, type LintConfig, type Violation } from "./types.ts";

host.parse = parseSync as never;

export * from "./core.ts";

/** 설정 파일을 읽는다. file 을 주면 그 파일(앱 레포를 건드리지 않고 밖에서 검사할 때), 아니면 root/ds-lint.config.json */
export function loadConfig(root: string, file?: string): LintConfig {
  const p = file ? resolve(file) : join(root, "ds-lint.config.json");
  if (!existsSync(p)) return { ...DEFAULT_CONFIG, root };
  const user = JSON.parse(readFileSync(p, "utf8")) as Partial<LintConfig>;
  return { ...DEFAULT_CONFIG, ...user, root };
}

// ---------- 경로 ----------

const EXTS = new Set([".ts", ".tsx", ".css"]);

export function collectFiles(paths: string[], root: string, cfg: LintConfig, opts: { noIgnore?: boolean; explicitMd?: boolean } = {}): string[] {
  const out: string[] = [];
  const visit = (abs: string) => {
    const rel = relative(root, abs).split(sep).join("/");
    if (!opts.noIgnore && matchesAny(rel, cfg.ignore)) return;
    const st = statSync(abs);
    if (st.isDirectory()) {
      for (const name of readdirSync(abs).sort()) {
        if (name === "node_modules" || name.startsWith(".")) continue;
        visit(join(abs, name));
      }
    } else if ((cfg.extensions ? cfg.extensions.includes(extname(abs)) : EXTS.has(extname(abs))) || (opts.explicitMd && extname(abs) === ".md")) out.push(abs);
  };
  for (const p of paths) {
    const abs = resolve(root, p);
    if (!existsSync(abs)) continue;
    visit(abs);
  }
  return out;
}

export interface LintReport {
  files: number;
  violations: Violation[];
}

export function lintPaths(paths: string[], root: string, cfg: LintConfig, opts: { noIgnore?: boolean } = {}): LintReport {
  const files = collectFiles(paths, root, cfg, { ...opts, explicitMd: true });
  const violations: Violation[] = [];
  for (const abs of files) {
    const rel = relative(root, abs).split(sep).join("/");
    violations.push(...lintSource(rel, readFileSync(abs, "utf8"), cfg));
  }
  return { files: files.length, violations };
}

export function fixPaths(paths: string[], root: string, cfg: LintConfig, opts: { noIgnore?: boolean } = {}): { files: number; applied: Violation[]; remaining: Violation[] } {
  const files = collectFiles(paths, root, cfg, { ...opts, explicitMd: true });
  const applied: Violation[] = [];
  const remaining: Violation[] = [];
  for (const abs of files) {
    const rel = relative(root, abs).split(sep).join("/");
    const src = readFileSync(abs, "utf8");
    const r = fixSource(rel, src, cfg);
    if (r.text !== src) writeFileSync(abs, r.text);
    applied.push(...r.applied.map((v) => ({ ...v, file: rel })));
    remaining.push(...r.remaining);
  }
  return { files: files.length, applied, remaining };
}

