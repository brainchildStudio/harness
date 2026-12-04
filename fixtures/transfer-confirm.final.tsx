// after 파일에 남은 위반을 사람이 고친 판이에요. 색은 토큰, 누르는 높이는 44px, 문장은 해요체예요.
export function TransferConfirmFinal() {
  return (
    <div style={{ background: "var(--surface-sunken)", padding: 12, width: 340, color: "var(--text-default)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "0 0 4px 8px" }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>송금 확인</h2>
        <button type="button" aria-label="닫기" style={{ width: 44, height: 44, background: "transparent", border: 0 }}>
          <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="var(--text-muted)" strokeWidth="2" /></svg>
        </button>
      </div>
      <div style={{ background: "var(--surface-canvas)", borderRadius: 16, padding: 20 }}>
        <p style={{ fontSize: 14, color: "var(--text-muted)", margin: 0 }}>받는 분</p>
        <p style={{ fontSize: 16, fontWeight: 600, margin: "4px 0 16px" }}>이서아 · 새온은행 1002-***-4821</p>
        <p style={{ fontSize: 14, color: "var(--text-muted)", margin: 0 }}>보낼 금액</p>
        <div className="tabular" style={{ fontSize: 30, fontWeight: 700, color: "var(--text-default)" }}>{(500000).toLocaleString("ko-KR")}원</div>
        <p style={{ fontSize: 12, color: "var(--text-muted)", background: "var(--surface-canvas)", margin: "8px 0 0" }}>수수료 0원 · 오늘 안에 도착해요</p>
      </div>
      <input aria-label="메모" placeholder="받는 분께 남길 메모" style={{ display: "block", width: "100%", height: 44, margin: "12px 0", padding: "0 12px", boxSizing: "border-box", border: "1px solid var(--button-secondary-border)", borderRadius: 12, background: "var(--surface-canvas)" }} />
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" style={{ flex: 1, height: 44, background: "transparent", color: "var(--button-secondary-fg)", border: "1px solid var(--button-secondary-border)", borderRadius: 12, fontSize: 14, fontWeight: 600 }}>취소</button>
        <button type="button" style={{ flex: 2, height: 44, background: "var(--button-bg)", color: "var(--button-fg)", border: 0, borderRadius: 12, fontSize: 14, fontWeight: 600 }}>송금</button>
      </div>
      <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "12px 0 0" }}>송금 후에는 취소할 수 없어요.</p>
    </div>
  );
}
