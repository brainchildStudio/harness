import { useEffect, useRef, useState } from "react";
import { EXPORTS, exportText, type ExportKind } from "@/tokens/export";
import type { Dials } from "@/tokens/engine";
import { CheckIcon, CloseIcon, CopyIcon } from "./icons";

type Props = { dials: Dials; onClose: () => void; onDone: () => void };

const MIME: Record<ExportKind, string> = { css: "text/css", json: "application/json", md: "text/markdown" };

/** 토큰 내보내기 대화상자. 지금 다이얼 값으로 파일 셋 중 하나를 보여 주고 받거나 복사해요 */
export function ExportSheet({ dials, onClose, onDone }: Props) {
  const [kind, setKind] = useState<ExportKind>("css");
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const meta = EXPORTS.find((e) => e.kind === kind)!;
  const text = exportText(kind, dials);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>("[role=radio][aria-checked=true]")?.focus();
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll<HTMLElement>("button, pre")].filter((x) => !x.hasAttribute("disabled"));
      if (f.length === 0) return;
      const first = f[0]!;
      const last = f[f.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", on);
    return () => {
      window.removeEventListener("keydown", on);
      prev?.focus();
    };
  }, [onClose]);

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: `${MIME[kind]};charset=utf-8` }));
    const a = document.createElement("a");
    a.href = url;
    a.download = meta.file;
    a.click();
    URL.revokeObjectURL(url);
    onDone();
  };
  const copy = () => {
    void navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
    onDone();
  };

  return (
    <div className="wl-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wl-dialog" role="dialog" aria-modal="true" aria-labelledby="wl-export-t" ref={box}>
        <div className="wl-dialog-h">
          <h2 id="wl-export-t">토큰 내보내기</h2>
          <button type="button" className="wl-icon" onClick={onClose} aria-label="닫기">
            <CloseIcon />
          </button>
        </div>
        <div className="wl-seg wl-seg-fill" role="radiogroup" aria-label="파일 종류">
          {EXPORTS.map((e) => (
            <button key={e.kind} type="button" role="radio" aria-checked={e.kind === kind} onClick={() => setKind(e.kind)}>
              {e.file}
            </button>
          ))}
        </div>
        <p className="wl-dialog-note">
          <b>{meta.label}</b> {meta.note}
        </p>
        <pre className="wl-dialog-pre" tabIndex={0} aria-label={meta.file}>
          {text}
        </pre>
        <div className="wl-dialog-f">
          <span className="wl-muted">지금 다이얼 값으로 만든 파일이에요</span>
          <span className="wl-sp" />
          <button type="button" className="wb-btn" onClick={copy}>
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? "복사됨" : "복사"}
          </button>
          <button type="button" className="wb-btn" onClick={download}>
            파일 받기
          </button>
        </div>
      </div>
    </div>
  );
}
