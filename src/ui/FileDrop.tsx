import { ArrowUpload20Regular, Checkmark12Regular, Dismiss16Regular, Document20Regular, ErrorCircle16Regular } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { useMotion, usePresets, useTicker } from "@/motion";

export type PickedFile = { name: string; size: number };
export type UploadItem = PickedFile & { id: number; pct: number; state: "uploading" | "done" | "error" };

/** 10MB 를 넘는 파일은 가짜 업로드가 중간에 용량 오류로 멈춰요 */
export const UPLOAD_LIMIT = 10 * 1024 * 1024;

export const fmtSize = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(b / 1024))}KB`);

let seq = 0;

/**
 * 가짜 업로드 상태. 서버는 없고 주기마다 진행률이 올라 100% 가 되면 완료예요.
 * 한도(UPLOAD_LIMIT)를 넘으면 45% 에서 오류로 멈추고 retry 로 다시 해 봐도 같은 오류예요.
 * 화면 밖이거나 모션이 꺼지면 멈춰요(useTicker).
 */
export function useFakeUploads(ref?: RefObject<Element | null>, initial: Omit<UploadItem, "id">[] = []) {
  const [items, setItems] = useState<UploadItem[]>(() => initial.map((f) => ({ ...f, id: ++seq })));
  const busy = items.some((i) => i.state === "uploading");
  useTicker(
    () =>
      setItems((list) =>
        list.map((it) => {
          if (it.state !== "uploading") return it;
          const cap = it.size > UPLOAD_LIMIT ? 45 : 100;
          const pct = Math.min(cap, it.pct + 5 + Math.round(Math.random() * 9));
          return { ...it, pct, state: pct >= cap ? (cap === 100 ? "done" : "error") : "uploading" };
        }),
      ),
    280,
    { ref, paused: !busy },
  );
  return {
    items,
    add: (files: PickedFile[]) => setItems((l) => [...files.map((f): UploadItem => ({ ...f, id: ++seq, pct: 0, state: "uploading" })), ...l].slice(0, 6)),
    remove: (id: number) => setItems((l) => l.filter((i) => i.id !== id)),
    retry: (id: number) => setItems((l) => l.map((i) => (i.id === id ? { ...i, pct: 0, state: "uploading" } : i))),
  };
}

/**
 * 끌어 놓는 파일 올리기 칸. 점선 칸에 파일을 끌어 오면 테두리가 켜지고, 눌러서 고를 수도 있어요.
 * 칸은 Enter 나 Space 로도 열려요. 고른 파일은 onFiles 로 넘기고, 올리는 일은 쓰는 쪽이 해요.
 */
export function FileDrop({ onFiles, title = "파일을 끌어다 놓아요", hint = "또는 눌러서 고르기", accept, compact }: { onFiles: (f: PickedFile[]) => void; title?: string; hint?: string; accept?: string; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (list: FileList | null) => {
    const f = [...(list ?? [])].map((x) => ({ name: x.name, size: x.size }));
    if (f.length) onFiles(f);
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    take(e.dataTransfer.files);
  };
  const key = (e: KeyboardEvent) => {
    if (!["Enter", " "].includes(e.key)) return;
    e.preventDefault();
    input.current?.click();
  };
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${title}. ${hint}`}
      className="h-drop hit-44 relative"
      data-over={over ? "true" : "false"}
      data-compact={compact ? "true" : undefined}
      onClick={() => input.current?.click()}
      onKeyDown={key}
      onDragEnter={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
      onDrop={drop}
    >
      <span className="h-drop-icon" aria-hidden>
        <ArrowUpload20Regular />
      </span>
      <span className="h-drop-text">
        <span className="h-drop-title">{over ? "여기에 놓아요" : title}</span>
        <span className="h-drop-hint">{hint}</span>
      </span>
      <input ref={input} hidden aria-label="파일 고르기" type="file" multiple accept={accept} onChange={(e) => take(e.target.files)} />
    </div>
  );
}

/** 올리는 파일 한 줄. 이름, 크기, 진행 막대, 상태. 오른쪽 단추는 진행 중이면 취소, 끝났거나 오류면 삭제 또는 다시 */
export function UploadRow({ item, onRemove, onRetry }: { item: UploadItem; onRemove: () => void; onRetry: () => void }) {
  const m = useMotion();
  const p = usePresets();
  const err = item.state === "error";
  return (
    <motion.li layout="position" className="h-up" data-state={item.state} {...p.presence}>
      <span className="h-up-icon" aria-hidden>
        <Document20Regular />
      </span>
      <div className="h-up-body">
        <div className="h-up-line">
          <span className="h-up-name truncate">{item.name}</span>
          <span className="h-up-meta tabular">
            {err ? <ErrorCircle16Regular aria-hidden /> : item.state === "done" ? <Checkmark12Regular aria-hidden /> : null}
            {err ? "용량 초과" : item.state === "done" ? fmtSize(item.size) : `${item.pct}%`}
          </span>
        </div>
        <div className="h-up-track" role="progressbar" aria-label={`${item.name} 올리는 중`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.pct}>
          <motion.div className="h-up-fill" initial={false} animate={{ width: `${item.pct}%` }} transition={m.off ? { duration: 0 } : { duration: m.d2, ease: "linear" }} />
        </div>
      </div>
      {err ? (
        <button type="button" className="h-up-act hit-44 relative" onClick={onRetry}>
          다시
        </button>
      ) : null}
      <button type="button" aria-label={`${item.name} ${item.state === "uploading" ? "취소" : "삭제"}`} className="h-up-x hit-44 relative" onClick={onRemove}>
        <Dismiss16Regular aria-hidden />
      </button>
    </motion.li>
  );
}

/** 목록 틀. 한 줄이 빠지고 들어올 때 자리를 옮겨 가요 */
export function UploadList({ children }: { children: ReactNode }) {
  return (
    <ul className="h-uplist" aria-label="올리는 파일">
      <AnimatePresence initial={false}>{children}</AnimatePresence>
    </ul>
  );
}

/** 동그란 업로드 단추. 누르면 둘레가 차오르며 올라가고, 끝나면 체크가 돼요. 다시 누르면 처음으로 */
export function UploadRing({ pct, onPress, label, initials }: { pct: number; onPress: () => void; label: string; initials: string }) {
  const m = useMotion();
  const done = pct >= 100;
  return (
    <button type="button" aria-label={label} className="h-ring-btn" data-state={done ? "done" : pct > 0 ? "busy" : "idle"} onClick={onPress}>
      <svg viewBox="0 0 64 64" className="h-ring-svg" aria-hidden>
        <circle cx="32" cy="32" r="29" fill="none" strokeWidth="4" className="h-ring-bg" />
        <motion.circle cx="32" cy="32" r="29" fill="none" strokeWidth="4" strokeLinecap="round" className="h-ring-fg" transform="rotate(-90 32 32)" initial={false} animate={{ pathLength: pct / 100, opacity: pct > 0 ? 1 : 0 }} transition={m.off ? { duration: 0 } : { duration: m.d2, ease: "linear" }} />
      </svg>
      <span className="h-ring-face">{done ? <Checkmark12Regular aria-hidden /> : initials}</span>
    </button>
  );
}
