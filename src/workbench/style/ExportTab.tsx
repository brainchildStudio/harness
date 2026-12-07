import { useEffect, useMemo, useState } from "react";
import type { ExportKind } from "@/tokens/export";
import { useTokens } from "@/tokens/useTokens";
import { CheckIcon, CopyIcon } from "../library/icons";
import { exportFiles, figmaPlan } from "./exports";

const MIME: Record<ExportKind, string> = { css: "text/css", json: "application/json", md: "text/markdown" };

function useFlash() {
  const [on, setOn] = useState<string | null>(null);
  useEffect(() => {
    if (!on) return;
    const t = window.setTimeout(() => setOn(null), 1400);
    return () => window.clearTimeout(t);
  }, [on]);
  return [on, setOn] as const;
}

/** 내보내기 탭. 토큰 파일 셋을 미리 보고 복사하거나 받고, Figma 변수로 넣는 길을 안내해요 */
export function ExportTab() {
  const { dials } = useTokens();
  const [kind, setKind] = useState<ExportKind>("css");
  const [flash, setFlash] = useFlash();
  const files = useMemo(() => exportFiles(dials), [dials]);
  const figma = useMemo(() => figmaPlan(dials), [dials]);
  const cur = files.find((f) => f.kind === kind)!;

  const copy = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text).catch(() => undefined);
    setFlash(key);
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([cur.text], { type: `${MIME[kind]};charset=utf-8` }));
    const a = document.createElement("a");
    a.href = url;
    a.download = cur.file;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="wl-pad st-exp">
      <div className="wl-line">
        <b>토큰 파일</b>
        <span className="wl-n tabular">{files.length}개</span>
      </div>
      <div className="wl-seg wl-seg-fill" role="radiogroup" aria-label="파일 종류">
        {files.map((f) => (
          <button key={f.kind} type="button" role="radio" aria-checked={f.kind === kind} onClick={() => setKind(f.kind)}>
            {f.file}
          </button>
        ))}
      </div>
      <p className="wl-muted">
        <b className="st-em">{cur.label}</b> {cur.note}
      </p>
      <pre className="st-pre" tabIndex={0} aria-label={`${cur.file} 미리보기`}>
        {cur.text}
      </pre>
      <div className="st-btns">
        <button type="button" className="wb-btn" onClick={() => copy(kind, cur.text)}>
          {flash === kind ? <CheckIcon /> : <CopyIcon />}
          {flash === kind ? "복사됨" : "복사"}
        </button>
        <button type="button" className="wb-btn" onClick={download}>
          파일 받기
        </button>
      </div>

      <div className="wl-line st-gap">
        <b>Figma 변수로 넣기</b>
        <span className="wl-n tabular">
          컬렉션 {figma.collections}개 · 변수 {figma.vars}개
        </span>
      </div>
      <ol className="st-steps">
        <li>
          Figma MCP 가 연결된 AI 와 이 저장소에서 아래 명령을 실행해요. 지금 다이얼 값이 주소에 담겨 있어요
          <code className="st-cmd">{figma.command}</code>
        </li>
        <li>
          만들어진 <b className="st-em">build/figma/push.js</b> 를 Figma MCP 의 <b className="st-em">use_figma</b> 로 돌려요. 같은 이름의 변수는 새로 만들지 않고 고쳐 써요
        </li>
        <li>
          Figma 에서 바꾼 값은 <b className="st-em">pnpm figma pull</b> 로 읽어 와서 다이얼 주소로 돌려받아요
        </li>
      </ol>
      <div className="st-btns">
        <button type="button" className="wb-btn" onClick={() => copy("cmd", figma.command)}>
          {flash === "cmd" ? <CheckIcon /> : <CopyIcon />}
          {flash === "cmd" ? "복사됨" : "명령 복사"}
        </button>
        <button type="button" className="wb-btn" onClick={() => copy("js", figma.script)}>
          {flash === "js" ? <CheckIcon /> : <CopyIcon />}
          {flash === "js" ? "복사됨" : "넣기 스크립트 복사"}
        </button>
      </div>
      <p className="wl-muted">Figma 무료 플랜은 컬렉션 하나에 모드를 하나만 둘 수 있어서, 어두운 값은 「하네스 시맨틱 어둡게」 컬렉션에 따로 들어가요.</p>
    </div>
  );
}
