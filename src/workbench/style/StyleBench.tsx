import { useEffect, useRef, useState } from "react";
import { TokenProvider } from "@/tokens/store";
import { activePreset, sameDials, type Dials } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { Bench } from "../Bench";
import { DialTab } from "../library/DialTab";
import { StagePanel } from "../library/StagePanel";
import { TabBar } from "../library/TabBar";
import type { Lane } from "../routes";
import { BOARD_KEY } from "./boardKey";
import { ExportTab } from "./ExportTab";
import { PresetsPanel } from "./PresetsPanel";
import { TokensTab } from "./TokensTab";
import { follow, startTrail, type Trail } from "./trail";
import "../library/library.css";
import "./style.css";

type Tab = "dial" | "tokens" | "export";
const TABS: { value: Tab; label: string }[] = [
  { value: "dial", label: "다이얼" },
  { value: "tokens", label: "토큰" },
  { value: "export", label: "내보내기" },
];

/** 다이얼로 스타일 작업대. 다이얼 값은 하네스 기존 저장 방식(주소 쿼리 + 브라우저 저장) 그대로예요 */
export function StyleBench({ lane }: { lane: Lane }) {
  return <TokenProvider>{() => <Inner lane={lane} />}</TokenProvider>;
}

function Inner({ lane }: { lane: Lane }) {
  const { dials, set, tokens, undo, redo } = useTokens();
  const [tab, setTab] = useState<Tab>("dial");
  const [picked, setPicked] = useState(false);
  const [jump, setJump] = useState({ pane: 2, n: 0 });
  const first = useRef(dials);
  const [trail, setTrail] = useState<Trail>(() => startTrail(dials));
  const id = "st-tabs";

  useEffect(() => {
    setTrail((t) => follow(t, dials, Date.now()));
  }, [dials]);

  // 기록의 한 칸으로 가기. 엔진의 되돌리기·다시하기를 칸 수만큼 눌러요
  const go = (index: number) => {
    const diff = index - trail.at;
    for (let i = 0; i < Math.abs(diff); i++) (diff < 0 ? undo : redo)();
  };

  const exportNow = () => {
    setTab("export");
    setJump((j) => ({ pane: 2, n: j.n + 1 }));
  };

  const fixes = tokens.fixes.length;
  const preset = activePreset(dials);
  const step = tab === "export" ? 2 : picked || !sameDials(dials, first.current) ? 1 : 0;
  const status = (
    <>
      <span className="wb-it">
        <i className="wb-dot wl-ok" />
        저장됨
      </span>
      <span className="wb-it wb-sep">{preset ? preset.name : "직접 조정함"}</span>
      <span className="wb-it wb-sep">대비 보정 {fixes}건</span>
    </>
  );

  return (
    <Bench
      lane={lane}
      step={step}
      stats={[["대비 보정", `${fixes}건`]]}
      action={{ label: "토큰 내보내기", onClick: exportNow }}
      jump={jump}
      status={status}
      panes={[
        <PresetsPanel key="p" trail={trail} onJump={go} onPicked={() => setPicked(true)} />,
        <StagePanel key="s" fixed={BOARD_KEY} heading="미리보기" title="다이얼 결과" sub={preset ? preset.name : "직접 조정"} dials={dials} onTheme={(theme: Dials["theme"]) => set({ theme })} onSelect={() => undefined} />,
        <RightPane key="r" id={id} tab={tab} onTab={setTab} />,
      ]}
    />
  );
}

function RightPane({ id, tab, onTab }: { id: string; tab: Tab; onTab: (t: Tab) => void }) {
  return (
    <>
      <TabBar label="스타일" id={id} tabs={TABS} value={tab} onChange={onTab} />
      <div className="wl-tabbody" role="tabpanel" id={`${id}-p`} aria-labelledby={`${id}-${tab}`}>
        {tab === "dial" ? <DialTab presets={false} /> : tab === "tokens" ? <TokensTab /> : <ExportTab />}
      </div>
    </>
  );
}
