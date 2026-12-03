import type { ReactNode } from "react";
import { HARNESS } from "./data.generated";
import { AiFlow } from "./AiFlow";
import { AppResults } from "./AppResults";
import { BeforeAfter } from "./BeforeAfter";
import { LiveContrast } from "./LiveContrast";
import { Scoreboard } from "./Scoreboard";
import { TeamInfra } from "./TeamInfra";

export const HARNESS_SECTIONS = [
  { slug: "compare", label: "전후 비교" },
  { slug: "contrast", label: "실시간 대비" },
  { slug: "board", label: "점수판" },
  { slug: "apps", label: "실제 앱 적용" },
  { slug: "flow", label: "AI 로 화면 만들기" },
  { slug: "infra", label: "팀 인프라" },
] as const;
export type HarnessSection = (typeof HARNESS_SECTIONS)[number]["slug"];

function Board({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="sc-panel mt-6 p-4 sm:p-5">
      <h3 className="m-0 text-base font-bold text-heading">{title}</h3>
      <p className="m-0 mt-1 max-w-[620px] text-sm text-secondary">{note}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function Harness({ section }: { section: string }) {
  const show = (s: HarnessSection) => section === "all" || section === s;
  return (
    <div>
      {show("compare") ? (
        <Board title="전후 비교" note="일부러 규칙을 어긴 송금 확인 화면이에요. 번호 핀이 위반 위치이고, 단계를 눌러 자동 수정과 손질 뒤를 봐요.">
          <BeforeAfter />
        </Board>
      ) : null}
      {show("contrast") ? (
        <Board title="실시간 대비" note="글자 밝기를 움직여 대비를 깨 보세요. 규칙이 바로 위반을 알리고, 엔진 보정을 켜면 색상은 두고 밝기만 밀어 기준을 맞춰요.">
          <LiveContrast />
        </Board>
      ) : null}
      {show("board") ? (
        <Board title="점수판" note={`위젯 코드 전체를 규칙 ${HARNESS.rules.length}개로 검사한 결과예요. M0 때 처음 잰 값에서 지금까지, 고친 기록을 함께 남겼어요.`}>
          <Scoreboard />
        </Board>
      ) : null}
      {show("apps") ? (
        <Board title="실제 앱 적용" note="이미 출시한 두 앱에 같은 검사기를 앱 설정만 바꿔 돌렸어요. 위반은 자동 수정, 직접 수정, 예외로 나뉘어요. 대부분은 하드코딩된 색을 토큰으로 자동으로 옮긴 것이고, 예외는 이유를 주석으로 적고 따로 세요.">
          <AppResults />
        </Board>
      ) : null}
      {show("flow") ? (
        <Board title="AI 로 화면 만들기" note="규칙을 한 번 적으면 사람, AI, 검사기가 같은 것을 읽어요. AI 가 어기면 훅이 바로 돌려보내요.">
          <AiFlow />
        </Board>
      ) : null}
      {show("infra") ? (
        <Board title="팀 인프라" note="혼자 쓰던 하네스를 팀 전체가 쓰는 층으로 넓혔어요. 규칙 원천에서 MCP 와 PR 검사까지 같은 규칙을 읽어요.">
          <TeamInfra />
        </Board>
      ) : null}
    </div>
  );
}
