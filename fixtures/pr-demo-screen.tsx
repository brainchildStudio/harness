import { Link20Regular } from "@fluentui/react-icons";
import { krw } from "@/format";

// 시연 PR 용 화면. 규칙을 일부러 어겼어요. 검사 댓글이 이 파일의 위반을 잡는지 보여 주려는 파일이에요.
export function PrDemoScreen({ balance }: { balance: number }) {
  return (
    <section style={{ background: "#f4f5f7", padding: "10px 7px", borderRadius: 14 }}>
      <h3 style={{ color: "#1a5cf0", fontSize: 13 }}>이번 달 송금 요약</h3>
      <p style={{ color: "#b0b8c1" }}>잔액은 {krw(balance)} 입니다</p>
      <div>
        <span style={{ fontSize: 28 }}>{krw(balance)}</span>
      </div>
      <button className="h-8 px-3" type="button">
        송금하기
      </button>
      <button type="button">
        <Link20Regular />
      </button>
    </section>
  );
}
