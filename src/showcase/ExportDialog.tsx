import { useEffect, useMemo, useRef, useState } from "react";
import { copy } from "@/copy";
import { EXPORTS, exportText, type ExportKind } from "@/tokens/export";
import { useTokens } from "@/tokens/useTokens";
import { Button, Tabs } from "@/ui";
// 움직임
import { motion } from "motion/react";
// 아이콘
import { Dismiss20Regular } from "@fluentui/react-icons";

/** 내보내기: tokens.css, 디자인 토큰 JSON, DESIGN.md 를 미리 보고 복사하거나 받아요. */
export function ExportDialog(props: { onClose(): void }) {
  const { onClose } = props;
  const { toast, dials } = useTokens();
  const [kind, setKind] = useState<ExportKind>("css");
  const text = useMemo(() => exportText(kind, dials), [kind, dials]);
  const meta = EXPORTS.find((e) => e.kind === kind)!;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const closeOnEsc = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEsc);
    return () => {
      window.removeEventListener("keydown", closeOnEsc);
      prev?.focus();
    };
  }, [onClose]);

  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast(copy.toast.exported(meta.file));
    } catch {
      toast(copy.toast.linkFailed);
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = meta.file;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div className="fixed inset-0 z-[1000] grid place-items-center bg-black/45 p-4" animate={{ opacity: 1 }} initial={{ opacity: 0 }} transition={{ duration: 0.18 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="내보내기"
        tabIndex={-1}
        initial={{ y: 16, scale: 0.98, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 8, opacity: 0 }}
        transition={{ type: "spring", damping: 32, stiffness: 360 }}
        className="sc-panel flex max-h-[90vh] w-full max-w-[720px] flex-col gap-3 p-5 outline-none"
        style={{ background: "var(--surface-raised)" }}
      >
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-[18px] font-bold text-heading">내보내기</h2>
          <button type="button" className="sc-iconbtn" aria-label="닫기" onClick={onClose}>
            <Dismiss20Regular />
          </button>
        </div>
        <Tabs label="내보내기 형식" value={kind} onChange={setKind} items={EXPORTS.map((e) => ({ value: e.kind, label: e.file }))} />
        <p className="m-0 text-[14px] text-secondary">{meta.note}</p>
        <pre className="sc-pre" tabIndex={0} aria-label={`${meta.file} 미리보기`}>
          {text}
        </pre>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={download}>
            파일 받기
          </Button>
          <Button onClick={doCopy}>복사</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
