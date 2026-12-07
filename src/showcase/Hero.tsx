// 위젯 탭 첫머리. 이 하네스가 무엇을 하는지 한 장으로 말해요. 연락처는 바닥줄에 있어요.

export function Hero() {
  return (
    <header className="flex flex-col gap-5 pb-2 pt-2">
      <p className="sc-eyebrow">AI Design Harness</p>
      <h1 className="m-0 max-w-[820px] text-[30px] font-bold leading-[1.18] tracking-[-0.035em] text-heading [word-break:keep-all] sm:text-[36px]">디자인 규칙은 시스템이 지키고, AI는 그 규칙 안에서 화면을 만들어요</h1>
      <div className="flex max-w-[640px] flex-col gap-2 text-[14px] leading-relaxed text-secondary">
        <p className="m-0">규칙을 한 곳에 적어 두면 사람과 AI, 검사기가 같은 규칙을 읽어요. 규칙을 어긴 화면은 저장하는 순간 되돌아오고, 다이얼 하나로 색과 모서리, 숫자 크기가 모든 화면에 함께 바뀌어요.</p>
        <p className="m-0">아래 위젯은 모두 같은 토큰과 컴포넌트로 만들었어요. 위젯을 누르면 코드와 쓰는 토큰, 지키는 규칙을 볼 수 있어요.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href="/harness-starter.zip" download className="h-btn" data-variant="primary" data-size="md">
          하네스 스타터 받기
        </a>
        <a href="?tab=docs" className="h-btn" data-variant="secondary" data-size="md">
          설치 안내
        </a>
      </div>
    </header>
  );
}
