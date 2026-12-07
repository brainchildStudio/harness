import { LaneIcon } from "./icons";
import { linkClick } from "./router";
import { LANES, entryHref, laneHref } from "./routes";

/** 입구: 할 일을 고르는 화면. 고르면 그 길의 작업대로 가요 */
export function Entry() {
  return (
    <div className="wb wb-entry">
      <header className="wb-etop">
        <a className="wb-brand" href={entryHref()} onClick={linkClick}>
          <img src="/brand/harness-icon.webp" alt="" width={24} height={24} />
          <span>AI 디자인 하네스</span>
        </a>
      </header>
      <main className="wb-emain">
        <div className="wb-ehd">
          <h1>어떤 일부터 할까요?</h1>
          <p>화면 규칙을 시스템이 지키게 하고, AI는 그 안에서 화면을 만들어요.</p>
        </div>
        <ul className="wb-cards">
          {LANES.map((lane) => (
            <li key={lane.id}>
              <a className="wb-card" href={laneHref(lane.id)} onClick={linkClick}>
                <span className="wb-card-ic">
                  <LaneIcon id={lane.id} />
                </span>
                <b>{lane.title}</b>
                <small>{lane.blurb}</small>
                <span className="wb-card-steps">{lane.steps.join(" > ")}</span>
              </a>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
