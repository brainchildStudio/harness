# 킬른 시장 조사 v0 (2026-12-04)

## 결론 5줄
1. 생성 쪽은 붐빈다(v0·Lovable·Bolt·Figma Make·Stitch·Claude Design·Magic Patterns 등), 다듬기는 「프롬프트로 다시 시키기」와 「요소 골라 직접 손보기(Design Mode, Visual Edits)」 두 가지에 머물러 있다.
2. 굽기(규칙 위반 0 확인, 여러 형식으로 묶어 내보내기)를 하나의 흐름으로 하는 서비스는 찾지 못했다. 린터·접근성·토큰 도구는 Figma 플러그인으로 흩어져 있다.
3. 사용자 불만은 셋으로 모인다: 작은 수정에도 크레딧이 크게 빠짐, 결과가 다 비슷하고 규칙(토큰)에서 벗어남, 디자인 툴로 옮기면 레이어·오토 레이아웃이 깨짐.
4. 킬른의 자리는 「어느 생성기 결과든 받아 같은 기준으로 점수 매기고, 고친 뒤 규칙에 고정해 내보내는 마무리 층」이며, 3D 클레이 아이콘·캐릭터 투명 PNG 까지 한 기준으로 묶는 곳은 없다.
5. 가장 빨리 이 자리로 올 수 있는 쪽은 Figma(에이전트·스킬·MCP·Weave 를 한 캔버스에 이미 모음)와 Google Stitch(DESIGN.md·에이전트 병렬), 그다음 Magic Patterns(디자인 시스템 에이전트)다.

## 조사 방법과 한계
2026-12-04 웹 검색과 공식 페이지 확인으로 썼다.
가격은 공식 페이지를 직접 열어 본 것(v0, Open Design)과 2차 출처만 있는 것이 섞여 있다.
2차 출처끼리 숫자가 다르면 범위로 적고, 공식 확인을 못 한 것은 「확인 못 함」으로 적었다.
가격은 자주 바뀌므로 실제 결정 전에 각 공식 페이지를 다시 확인해야 한다.

## 1. 화면 생성 AI

| 서비스 | 한 줄 | 입력 → 출력 | 다듬기 | 내보내기 | 가격·과금 | BYOK | 웹/앱 |
|---|---|---|---|---|---|---|---|
| v0 (Vercel) | 프롬프트로 React 화면·앱 생성 | 프롬프트·이미지 → React + Tailwind(shadcn) 코드, 미리보기 | Design Mode: 미리보기에서 요소 골라 글꼴·색·간격·그림자 조절, 크레딧 안 씀(2차 출처) | GitHub 동기화, Vercel 배포, 코드 복사. Figma 내보내기는 확인 못 함 | Free $0, Plus $30/인, Business $100/인, 토큰 기반 크레딧(공식) | 없음(공식 페이지에 언급 없음) | 웹 |
| Lovable | 대화로 풀스택 웹앱 생성 | 프롬프트 → React 앱 + 백엔드(Cloud) | Visual Edits(WYSIWYG), 2차 출처는 크레딧 안 쓴다고 함 | GitHub, 호스팅 | Free(하루 5, 월 30 크레딧), Pro 약 $25, Business 약 $50(2차 출처) | 확인 못 함 | 웹 |
| Bolt.new | 브라우저 안에서 풀스택 앱 생성·실행 | 프롬프트 → 코드 + 실행 환경 | 프롬프트 재요청 중심, 별도 시각 편집 확인 못 함 | 코드 다운로드, 배포 | Free 월 1M 토큰, Pro 약 $25(10M), Teams $30/인 | 확인 못 함 | 웹 |
| Figma Make | Figma 안의 프롬프트→앱·프로토타입 | 프롬프트·Figma 프레임 → 코드 기반 프로토타입 | 프롬프트 재요청, 디자인 라이브러리·변수 참조 | Figma Design 으로 복사(레이어 깨짐 보고 다수), 코드 내보내기 범위 확인 못 함 | 좌석별 월 AI 크레딧 + 추가 구독·종량제 | 없음 | 웹·데스크톱 |
| Google Stitch | AI 네이티브 디자인 캔버스 | 텍스트·이미지·코드·URL → 화면 시안 | 음성 비평, 에이전트 매니저로 여러 안 병렬, DESIGN.md 로 규칙 주고받기 | Figma(편집 가능 레이어, 평평한 구조라는 평가 있음), HTML·Tailwind, AI Studio·Antigravity, MCP·SDK | 공식 가격 확인 못 함(무료로 알려짐) | 해당 없음 | 웹 |
| Claude Design (Anthropic Labs) | 프로토타입·슬라이드·원페이저 생성, 브랜드 유지 | 프롬프트·자료 → 시각물 | 대화로 수정 | PPTX, PDF, HTML, Canva(편집 가능), Claude Code 로 인계 | Claude Pro·Max·Team·Enterprise 에 포함(연구 미리보기) | 해당 없음 | 웹 |
| Magic Patterns | 디자인 시스템 기반 프로토타입 생성 | 프롬프트 + Figma·GitHub·URL·Storybook 디자인 시스템 → React 프로토타입 | 디자인 시스템 에이전트(2026-06), 가져온 토큰·컴포넌트로 생성 | 코드, Figma | Free 50~100 크레딧, Starter 약 $20, Business 약 $100(2차 출처, 2026-03 크레딧제로 개편) | 확인 못 함 | 웹 |
| Subframe | 코드 기반 디자인 툴 + AI | 캔버스 편집·프롬프트 → React + Tailwind | 캔버스에서 직접 편집, 코드는 AI 아닌 규칙 기반 생성 | React + Tailwind(TS) | Free 1 프로젝트, Pro $29/편집자(2차 출처) | 확인 못 함 | 웹 |
| Uizard | 비디자이너용 와이어프레임·목업 생성 | 프롬프트·스케치·스크린샷 → 목업 | 캔버스 편집 | PNG·PDF, SVG 는 Pro, 코드는 컴포넌트 단위 | Pro $12~19, Business $39~49(2차 출처) | 확인 못 함 | 웹 |
| Open Design | 디자인 에이전트(UI·브랜드·SNS·슬라이드 등) | 요청 → 디자인 결과, 온라인 공유 | 152개 디자인 시스템, 162개 스킬 흐름 | 구체 형식은 공식 페이지에 없음 | Go $10 ~ Go Max $200, Free 는 체험 크레딧만(공식) | **있음, 전 요금제(Free 포함), 크레딧 차감 없음** | 웹·데스크톱 |

근거:
- v0 요금: https://v0.app/pricing , 토큰 계량 전환: https://vercel.com/blog/improved-v0-pricing , Design Mode 2차: https://dupple.com/learn/v0-pricing
- Lovable 크레딧(공식 문서): https://docs.lovable.dev/introduction/plans-and-credits.md , 가격·Visual Edits 2차: https://www.superblocks.com/blog/lovable-dev-pricing , https://www.banani.co/blog/lovable-pricing-and-credits
- Bolt: https://www.bolt.new/pricing , https://dupple.com/learn/bolt-new-pricing
- Figma Make·AI 크레딧: https://help.figma.com/hc/en-us/articles/33459875669015 , https://www.figma.com/ko-kr/solutions/ai-ui-generator/
- Stitch(2026-03-18 공식): https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/ , Figma 내보내기: https://divriots.com/blog/divriots-powers-google-stitch-export-feature , 평가: https://zapier.com/blog/google-stitch/
- Claude Design: https://www.anthropic.com/news/claude-design-anthropic-labs , https://claude.com/product/claude-design
- Magic Patterns: https://www.magicpatterns.com/blog/new-plans-and-pricing , https://www.magicpatterns.com/blog/introducing-design-system-agent , https://www.magicpatterns.com/docs/documentation/design-systems/importing/overview
- Subframe: https://makerstack.co/reviews/subframe-review/ , https://uxmagic.ai/blog/subframe-review
- Uizard: https://www.toolsurf.com/uizard-features-pricing/ , https://flowstep.ai/blog/uizard-pricing/
- Open Design: https://open-design.ai/tr/pricing/ , https://open-design.ai/ja/blog/byok-design-workflow-claude-codex-qwen/

## 2. 디자인 툴 안의 AI

| 서비스 | 한 줄 | 입력 → 출력 | 다듬기 | 내보내기 | 가격·과금 | BYOK | 웹/앱 |
|---|---|---|---|---|---|---|---|
| Figma (에이전트·MCP·Weave) | 디자인 캔버스 + 에이전트 | 캔버스·프롬프트·외부 에이전트(MCP) → 네이티브 레이어 | Figma 에이전트, 스킬(규칙 묶음), 코드 레이어(대기자), Extract to design, AI 디자인 시스템 감사 | 이미지·SVG·PDF, Motion(MP4·WebM·애니 SVG·GIF), Dev Mode 코드 | 좌석제 + AI 크레딧. MCP 캔버스 쓰기는 베타 무료, 이후 사용량 과금 예정 | 외부 에이전트(Claude Code·Codex 등)가 MCP 로 붙는 방식이라 모델 비용은 사용자 쪽 | 웹·데스크톱 |
| Framer AI | 웹사이트 빌더 + AI | 프롬프트 → 반응형 사이트 | 캔버스 편집, AI 번역 | 게시(호스팅) 중심, 코드 내보내기 제한적(확인 못 함) | 사이트별 요금, Basic 월 1,000·Pro 3,000 AI 크레딧 | 없음 | 웹·데스크톱 |
| Penpot | 오픈소스 디자인 툴 | 캔버스·MCP 에이전트 → 레이어·토큰 | 공식 MCP 서버로 에이전트가 컴포넌트·스타일·토큰 읽고 씀, W3C 토큰 기본 지원 | SVG·PNG·PDF, CSS·코드 검사 | 무료·오픈, MCP 서버도 무료 | 에이전트가 사용자 것이라 사실상 BYOK | 웹(자체 호스팅 가능) |
| Canva (+Affinity) | 대중용 디자인 + 자체 디자인 모델 | 프롬프트 → 편집 가능한 레이어 디자인 | Canva AI 로 대화 수정, 브랜드 키트 | PNG·PDF·MP4 등, Affinity 무료화 | Pro 연 $144, AI 는 플랜 할당 + AI Pass 추가 | 없음 | 웹·앱 |
| Kittl | 그래픽·로고·굿즈 디자인 + AI | 프롬프트·템플릿 → 벡터 그래픽 | 캔버스 편집, 브랜드 키트(Expert) | PNG·JPG, SVG·PDF 벡터는 Pro 이상 | Pro 약 $15, Expert $26~30(2차 출처) | 없음 | 웹 |

근거:
- Figma Config 2026(06-23~25) 정리: https://www.figma.com/blog/config-2026-recap/ , https://help.figma.com/hc/en-us/articles/39582753756695-What-s-new-from-Config-2026
- Figma MCP 캔버스 쓰기: https://developers.figma.com/docs/figma-mcp-server/write-to-canvas
- Figma AI 디자인 시스템 감사: https://www.figma.com/solutions/ai-design-system-audit/
- Framer: https://framer.com/blog/ai-credits-simpler-plans-and-lower-prices/ , https://framer.com/pricing
- Penpot MCP: https://help.penpot.app/mcp/ , https://penpot.app/ai/mcp-server , https://smashingmagazine.com/2026/01/penpot-experimenting-mcp-servers-ai-powered-design-workflows/
- Canva 디자인 모델: https://techcrunch.com/2025/10/30/canva-launches-its-own-design-model-adds-new-ai-features-to-the-platform/ , 가격: https://www.canva.com/pricing/
- Kittl: https://www.kittl.com/help/subscription/about-max-plan , https://www.wearefounders.uk/kittl-pricing-2026-every-plan-explained/

## 3. 3D·아이콘·그림 생성

| 서비스 | 한 줄 | 입력 → 출력 | 다듬기 | 내보내기 | 가격·과금 | BYOK | 웹/앱 |
|---|---|---|---|---|---|---|---|
| Meshy | 텍스트·이미지 → 3D 모델 | 프롬프트·이미지 → 텍스처 메시 | 리메시, 리텍스처, 자동 리깅, 애니메이션(크레딧별) | GLB(텍스처 포함), FBX·OBJ·USDZ·STL·BLEND | 월 $20~100 구간(2차 출처), API 크레딧 | 없음 | 웹·앱 |
| Tripo | 텍스트·이미지 → 3D | 프롬프트·이미지 → 메시 | Smart Mesh(정돈된 토폴로지), 리깅 | GLB·FBX·OBJ·USD·STL | Free 월 200 크레딧, 유료 약 $15.9~110(출처마다 다름) | 없음 | 웹 |
| Spline (AI) | 웹용 3D 디자인 툴 + AI 생성 | 프롬프트·이미지 → 3D 오브젝트, 씬 | 3D 에디터에서 재질·조명·인터랙션 직접 편집 | 웹 임베드, 코드, USDZ·STL(유료), 무료는 로고 | Professional·Team + AI 애드온 필요(공식 문서), 월 $15~30 구간 | 없음 | 웹·앱 |
| Recraft | 벡터·브랜드 스타일 이미지 생성 | 프롬프트 + 스타일 → 래스터·SVG | 브랜드 스타일 고정, 벡터 편집 | SVG·PNG 등(어느 요금제부터인지 확인 못 함) | Basic $10~12, Pro $16~20(2차 출처), API 별도 | 없음 | 웹 |
| Krea | 이미지·영상·3D 생성 + 실시간 편집 | 프롬프트·스케치·이미지 → 이미지·영상·3D | 실시간 편집, 노드 앱(3D 아이콘 생성기, 투명 배경 PNG) | PNG 등 | 무료 + 유료 $9~200(2차 출처) | 확인 못 함 | 웹 |
| Higgsfield | 영상·이미지 생성 묶음 + 캔버스 | 프롬프트·이미지 → 이미지·영상·3D | Canvas 로 모델 연결·파이프라인 저장 | 이미지·영상 파일 | 크레딧제, Starter 약 $15 ~, MCP·CLI·Canvas 는 플랜 크레딧 차감 | 없음 | 웹 |
| 3D 클레이 아이콘 생성기류(RunComfy, 미리캔버스 GPT 3D 아이콘 등) | 프롬프트로 3D 스타일 아이콘 그림 | 프롬프트·참고 이미지 → PNG(투명 배경 선택) | 다시 생성 외 거의 없음 | PNG | 무료~소액 | 없음 | 웹 |

공통점: 3D 쪽은 「메시를 만든다」에 강하고, 아이콘 쪽은 「그림을 만든다」에 그친다.
같은 각도·조명·재질 규칙으로 아이콘 한 벌을 맞춰 뽑는 기능은 확인하지 못했다.

근거:
- Meshy: https://docs.meshy.ai/api/pricing , https://meshy.ai/pricing
- Tripo: https://tripo3d.ai/pricing , https://www.tripo3d.ai/getting-started/zero-to-3d-getting-started-credits-pricing-guide
- Spline: https://docs.spline.design/generate/ai-3d-generation , https://www.spline.design/pricing
- Recraft: https://pricingsaas.com/companies/recraft , https://www.eesel.ai/blog/recraft-ai-pricing
- Krea: https://www.krea.ai/pricing , https://www.krea.ai/nodes/app/PPdesigner/3d-icons-generator
- Higgsfield: https://higgsfield.ai/blog/higgsfield-pricing-explained
- 3D 아이콘 생성기: https://www.runcomfy.com/playground/c/3d-clay-icon-generator , https://www.miricanvas.com/miricle/en/gpt-3d-icon-maker

## 4. 여러 AI 를 나란히 돌리는 도구

| 서비스 | 한 줄 | 입력 → 출력 | 나란히 비교 | 가격 | BYOK | 웹/앱 |
|---|---|---|---|---|---|---|
| Orca (stablyai) | 여러 CLI 에이전트를 워크트리별로 띄우는 ADE | 프롬프트 → 워크트리별 코드 변경 | 같은 요청을 여러 에이전트에, 결과 비교 후 병합 | 무료, MIT | 사용자 구독(Claude Code·Codex 등) 그대로 | 데스크톱 |
| Conductor | 맥에서 Claude Code·Codex 여러 개 병렬 | 작업 → 브랜치·diff·PR | 격리 작업 공간 병렬 | Free, Pro $50, Teams $60/인 | 사용자 구독 그대로 | 맥 앱 + Cloud |
| Cursor 3 | 에이전트 중심 IDE | 프롬프트 → 코드 | `/best-of-n` 으로 여러 모델을 각 워크트리에서 돌려 비교, Design Mode(내장 브라우저에서 UI 요소 지목) | Pro $20 부터(2차 출처) | 일부 지원(확인 못 함) | 데스크톱 |
| Design Arena | AI 디자인 결과 블라인드 비교 벤치마크 | 프롬프트 → 모델 둘의 결과 → 투표 | 모델 나란히, Elo 순위 | 무료 | 해당 없음 | 웹 |
| Google Stitch 에이전트 매니저 | 디자인 아이디어 병렬 탐색 | 위 1절 참고 | 여러 안 병렬 | 위 참고 | 해당 없음 | 웹 |

시사점: 나란히 돌리기는 코드 쪽에서는 이미 흔하다(Orca·Conductor·Cursor).
디자인 결과를 나란히 놓고 「규칙 점수」로 고르는 도구는 확인하지 못했다. Design Arena 는 사람 투표, Cursor 는 코드 diff 로 고른다.

근거:
- Orca: https://github.com/stablyai/orca , https://betterstack.com/community/guides/ai/orca-ai/
- Conductor: https://www.conductor.build/pricing , https://www.conductor.build/docs/core/parallel-agents
- Cursor 3: https://cursor.com/changelog/3-0 , best-of-n 버그 보고: https://forum.cursor.com/t/best-of-n-does-not-run-parallel-model-worktrees-falls-back-to-single-agent/156550
- Design Arena: https://designarena.ai/about , https://www.ycombinator.com/launches/O5h-design-arena-1-benchmark-for-ai-design

## 5. 마무리·품질 쪽

| 서비스 | 한 줄 | 입력 → 출력 | 다듬기·검사 | 내보내기 | 가격 | 웹/앱 |
|---|---|---|---|---|---|---|
| Tokens Studio | 디자인 토큰 관리(Figma 플러그인 + 플랫폼) | 토큰 정의 → Figma 변수·코드 | 토큰 적용, 테마, W3C DTCG 형식 | Style Dictionary 변환, Git 동기화 | Team €39/월(연), Organization €499/월(공식 페이지 기준, 지역별 차이) | Figma 플러그인·웹 |
| W3C Design Tokens 형식 2025.10 | 토큰 파일 표준(첫 안정판) | - | - | JSON(`$value`·`$type`) | 무료 표준 | - |
| Stark | 접근성 검사·수정 | Figma·코드·사이트 → 위반 목록 | Auto Scan & Fix, AI 도우미 Sidekick, 시각 시뮬레이션 | 보고서 | 무료 체험, 유료 연 $198/인(2차 출처) | Figma·브라우저·웹 |
| Figma 린터 플러그인류(FigmaLint 등) | 하드코딩 값·떼어 낸 인스턴스·토큰 미사용 찾기 | Figma 파일 → 위반 목록 | 토큰 바인딩 제안 | 없음 | 대부분 무료 | Figma 플러그인 |
| Figma AI 디자인 시스템 감사 | 시스템 불일치·토큰 오용 분석 | Figma 파일 → 감사 결과 | 드리프트 찾기 | - | Figma AI 크레딧 | Figma |
| Builder.io Visual Copilot | Figma → 코드 | Figma 프레임 → React 등 코드 | 기존 컴포넌트 매핑 | 여러 프레임워크 코드 | 무료, Pro $19~24/인, 에이전트 크레딧 | 웹·Figma 플러그인 |
| Locofy | Figma → 코드 | Figma → 코드 | 태그·반응형 지정 | React·Next 등 | 약 $33~80/월, 토큰 소비 | Figma 플러그인 |
| Anima | Figma → 코드 | Figma → React·HTML | 플러그인 안 편집 | React·HTML·Vue 등 | 무료(생성 횟수 제한), 엔터프라이즈 $500~(2차 출처) | Figma 플러그인 |
| Onlook | 실제 React 코드를 시각 편집 | React·Tailwind 코드베이스 → 수정된 코드 | 캔버스 편집이 원본 코드에 바로 반영, AI 편집 | 원본 코드 그대로 | 오픈소스(Apache 2.0), 클라우드 Free·Pro | 웹·자체 호스팅 |

공통점: 검사(린터·접근성)와 내보내기(디자인→코드)가 서로 다른 도구다.
AI 결과물을 받자마자 검사하고 AI 가 다시 고치게 하는 고리는 각자 손으로 엮고 있다(규칙 파일, CI 검사 등).

근거:
- Tokens Studio: https://tokens.studio/pricing , https://docs.tokens.studio/manage-settings/token-format
- DTCG 2025.10: https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/
- Stark: https://getstark.co/pricing/ , https://www.getstark.co/release-notes/
- 린터 글: https://hackernoon.com/building-a-design-system-linter-for-figma-architecture-algorithms-and-lessons-from-development
- Figma 감사: https://www.figma.com/solutions/ai-design-system-audit/ , https://www.figma.com/solutions/ai-ui-consistency-checker/
- 디자인→코드: https://site.builder.io/pricing , https://toolradar.com/guides/best-ai-design-to-code-tools
- Onlook: https://github.com/onlook-dev/onlook , https://www.onlook.com/features

## 6. 한국 서비스

| 서비스 | 한 줄 | AI 기능 | 비고 |
|---|---|---|---|
| 미리캔버스(미리디) | 템플릿 기반 대중 디자인 | AI 프레젠테이션(약 3분 초안 → 에디터 편집), 미리클(이미지·영상 생성, 배경 제거), 맥락 기반 추천, 자체 멀티모달 모델, GPT 3D 아이콘 메이커(투명 PNG) | 2026-05 인터뷰에서 「생성을 넘어 완성까지」, 「AI 프레젠테이션의 핵심은 '편집이 가능한가'」(김희규 CTO) |
| 비즈하우스 | 디자인 → 인쇄 수직 통합 | 미리캔버스 디자인을 가져와 명함·전단 제작 | 2026-03 누적 가입 200만(2차 출처) |
| 망고보드 | 템플릿 기반 디자인 | 확인 못 함 | AI 화면 생성 기능 자료 찾지 못함 |

제품 UI·3D·규칙 검사를 하는 한국 서비스는 찾지 못했다.
미리캔버스의 「생성에서 완성까지」는 킬른과 같은 문제의식이지만, 대상이 마케팅 출력물이고 자사 템플릿 안에서 닫혀 있다.

근거:
- https://www.venturesquare.net/1084769/
- https://www.miricanvas.com/miricle/en/gpt-3d-icon-maker
- https://www.toolmage.com/ko/tool/miricanvas/

## 시장 지도: 생성 ↔ 다듬기 ↔ 굽기

| 서비스 | 생성 | 다듬기 | 굽기(규칙 고정·검사) | 굽기(내보내기 묶음) |
|---|---|---|---|---|
| v0 | 강 | 중(Design Mode) | 약 | 중(코드·GitHub) |
| Lovable·Bolt | 강 | 중·약 | 약 | 중(코드·배포) |
| Figma Make | 강 | 약(레이어 깨짐 보고) | 약 | 약 |
| Figma 본체(에이전트·스킬·MCP) | 중 | 강 | 중(감사, 스킬) | 강 |
| Google Stitch | 강 | 중(음성 비평, 병렬 안) | 중(DESIGN.md) | 중 |
| Claude Design | 강 | 중 | 약 | 중(PPTX·PDF·HTML·Canva) |
| Magic Patterns | 강 | 중 | 중(디자인 시스템 에이전트) | 중 |
| Subframe·Onlook | 중 | 강(직접 편집) | 약 | 강(코드 그대로) |
| Canva·Kittl·미리캔버스 | 중 | 강(템플릿 편집) | 약(브랜드 키트) | 강(인쇄·SNS) |
| Meshy·Tripo | 강 | 중(리메시·리텍스처) | 약 | 강(3D 형식) |
| Spline | 중 | 강(3D 편집) | 약 | 중 |
| Recraft·Krea·Higgsfield | 강 | 중 | 약(스타일 고정) | 중 |
| Tokens Studio·린터·Stark | 없음 | 약 | 강 | 중 |
| Builder.io·Locofy·Anima | 없음 | 약 | 약 | 강(코드) |
| Orca·Conductor·Cursor | 강(코드) | 중 | 약 | 약 |
| **킬른(목표)** | **없음(받기)** | **강(레인 비교·다이얼·AI 수정)** | **강(점수·위반 0)** | **강(코드·Figma·PNG·스타터)** |

강·중·약은 이 조사에서 본 공개 자료 기준의 판단이다. 실제로 써서 잰 값이 아니다.

## 빈 곳

### 아무도 잘 못하는 것
1. **어느 생성기 결과든 받아 같은 기준으로 재는 곳이 없다.** 생성기마다 자기 결과만 다듬는다(v0 Design Mode 는 v0 결과만, Figma Make 는 Make 결과만).
2. **「규칙 점수」로 시안을 고르는 곳이 없다.** 병렬 비교는 사람 눈(Design Arena)이나 코드 diff(Cursor·Orca)로 한다.
3. **검사 → AI 재수정 → 재검사 고리가 제품으로 묶여 있지 않다.** 린터·접근성은 위반을 보여 주는 데서 멈추고, 생성기는 위반을 모른다. 사람들이 규칙 파일·CI 로 직접 엮는다.
4. **구운 상태를 지키는 장치가 없다.** 내보낸 뒤 다시 AI 를 돌리면 규칙이 다시 깨진다. 이걸 막는 훅·잠금은 확인하지 못했다.
5. **3D·아이콘을 UI 토큰과 같은 기준으로 묶는 곳이 없다.** 3D 생성기는 메시, 아이콘 생성기는 그림 한 장을 낸다. 같은 각도·조명·재질로 아이콘 한 벌을 맞추고 투명 PNG 로 굽는 흐름은 찾지 못했다.
6. **작은 손질 비용.** 작은 수정도 생성 모델을 다시 부르니 크레딧이 크게 빠진다. 수치 조절(다이얼)과 규칙 기반 자동 수정으로 모델 호출 없이 끝나는 몫이 비어 있다.

### 사용자 목소리 (출처와 함께)
- 작은 수정의 크레딧 비용, Figma 포럼 「Figma Make AI credit limits not feasible」(2026-03):
  - 「I just did a prompt to move a toast message down 50px - this cost 64 AI credits!!!!!」(Pat5, 2026-03-09)
  - 「I've just done 5 Prompts to fix a dark mode/Light mode issue and its exceeded 5000 Credits, this is non-workable」(익명, 2026-03-12)
  - https://forum.figma.com/share-your-feedback-26/figma-make-ai-credit-limits-not-feasible-51713/index3.html
- 디자인 툴로 옮기면 깨짐:
  - Figma Make 결과에 오토 레이아웃이 없어 패딩 유지가 어렵고 고치려면 다시 만들어야 한다는 기능 요청(2026-01-15): https://forum.figma.com/suggest-a-feature-11/figma-make-needs-auto-layout-49710
  - Make 프레임을 Figma Design 으로 복사하면 간격이 뒤틀리고 오토 레이아웃이 깨지며 글자 스타일이 잘못 매핑된다는 보고: https://forum.figma.com/report-a-problem-6/figma-make-to-figma-design-copy-not-working-properly-47386
  - Stitch 의 Figma 내보내기가 평평한 구조로 온다는 평가: https://animaapp.com/blog/de/ai-design-de/google-stitch-review-2026-ist-es-kostenlos-funktionen-figma-export-mcp-und-alternativen/
  - Stitch 의 HTML·Tailwind 출력은 뼈대일 뿐 접근성을 따지고 하드코딩 값을 모두 바꿔야 한다는 평가: https://zapier.com/blog/google-stitch/
- 다 비슷하고 규칙이 없음(Reddit, 2026-07 정리 글 경유 https://duply.ai/blog/why-ai-generated-apps-look-the-same-reddit):
  - r/webdesign 「Same colors, fonts, shadow, etc. Does everyone just copy each other? Is this a style?」 https://www.reddit.com/r/webdesign/comments/1m2om61/why_is_every_ai_website_designed_the_same/
  - r/vibecoding 「Buttons, cards, and layouts end up generic, mismatched, and lifeless.」 https://www.reddit.com/r/vibecoding/comments/1ozor6w/why_my_aibuilt_apps_always_looked_like_templates/
  - r/vibecoding 글쓴이는 Lovable·v0·Bolt 를 다 써 봤고 「PROMPT BETTER」라는 답만 듣는다고 함: https://www.reddit.com/r/vibecoding/comments/1o18bb4/why_do_all_ai_generated_websites_look_the_same/
- 디자인 시스템에서 벗어남(Smashing Magazine, Vitaly Friedman, 2026-06):
  - 「tiny inconsistencies scattered all across a design system」, 「hard-coded values never cleaned up」
  - 처방은 「AI always chooses from a closed set of named variables instead of inventing plausible values ad hoc.」
  - https://smashingmagazine.com/2026/06/how-make-design-system-ai-ready/
- 한국: 「AI 프레젠테이션의 핵심은 '편집이 가능한가'입니다.」(미리디 김희규 CTO, 2026-05) https://www.venturesquare.net/1084769/

X(트위터) 글은 이번 검색에서 직접 인용할 만한 것을 확인하지 못했다.

## 킬른에 주는 시사점

### 가져갈 것
- **DESIGN.md·스킬처럼 규칙을 파일로 주고받기.** Stitch(DESIGN.md), Figma(스킬), 하네스(`llms.txt`·`DESIGN.md`)가 같은 방향이다. 킬른 기준 한 벌을 DESIGN.md·W3C 토큰(DTCG 2025.10) 형식으로 내보내고 받으면 다른 생성기와 바로 이어진다.
- **수치 손질은 모델을 부르지 않기.** v0 Design Mode·Lovable Visual Edits 가 크레딧 없이 고치는 것을 내세운다. 킬른 다이얼도 「모델 호출 0」을 기본으로 둔다.
- **편집 가능한 결과물.** Canva 디자인 모델·Claude Design→Canva·Stitch→Figma 모두 「레이어로 온다」를 내세운다. 킬른의 Figma 내보내기는 변수·오토 레이아웃이 살아 있어야 한다.
- **병렬은 워크트리처럼 격리.** Orca·Conductor·Cursor 가 레인마다 격리 공간을 둔다. 웹판은 레인마다 독립 결과·기록, 앱판은 워크트리.
- **BYOK 는 전 요금제에, 크레딧 차감 없이.** Open Design 이 그렇게 한다. 플랫폼 요금은 따로.

### 피할 것
- **생성 품질로 겨루기.** v0·Lovable·Stitch·Claude Design·Figma 와 정면으로 붙는 자리다.
- **불투명한 크레딧.** Figma Make 불만의 핵심이다. 레인마다 예상 토큰·비용을 보여 준다.
- **평평한 내보내기.** 겉은 맞고 구조(오토 레이아웃, 시맨틱 태그, 토큰 바인딩)가 없는 결과물은 바로 불만이 된다.
- **한 스택에 갇히기.** Subframe 은 React+Tailwind 고정이 약점으로 꼽힌다. 킬른은 가져오기에서 HTML·React·이미지·glb 를 넓게 받는다.

### 킬른만의 자리
- 「생성기 무관 마무리 층」: 어느 AI 의 결과든 받아 **같은 규칙으로 점수 매기고, 위반을 AI 가 고치고, 위반 0 으로 구워 잠그는 곳.**
- 레인 비교의 기준이 사람 취향이 아니라 **규칙 점수**라는 점.
- 화면·3D·아이콘·출력물을 **한 기준(다이얼 토큰)**으로 끝까지 끌고 가는 점. 특히 3D 클레이 아이콘·캐릭터를 같은 조명·각도 규칙으로 뽑아 투명 PNG 로 굽는 것은 이번 조사에서 경쟁 상대를 찾지 못했다.

### 경쟁 위험 (빠른 순)
1. **Figma.** 에이전트·스킬·커넥터·MCP 쓰기·AI 디자인 시스템 감사·Weave(노드형 생성)·코드 레이어를 한 캔버스에 이미 모았다. 감사 결과를 에이전트 수정으로 잇기만 하면 킬른 다듬기·굽기의 상당 부분이 겹친다. 다만 외부 생성기 결과를 「같은 기준으로 비교」하는 데는 동기가 약하다.
2. **Google Stitch.** DESIGN.md, URL 에서 디자인 시스템 추출, 에이전트 병렬, MCP·SDK 를 갖췄고 무료로 알려져 있다. 검사 점수만 붙이면 가깝다.
3. **Magic Patterns.** 디자인 시스템 가져오기(Figma·GitHub·URL·Storybook) + 디자인 시스템 에이전트(2026-06). 생성기지만 「우리 디자인 시스템에 맞게」에 가장 가깝다.
4. **Cursor 3.** best-of-n(여러 모델 병렬) + Design Mode(UI 요소 지목). 개발자 쪽에서 화면 다듬기를 가져갈 수 있다. 3D·아이콘·출력물은 범위 밖.
5. **Claude Design.** 브랜드 유지와 Claude Code 인계를 내세운다. 같은 모델 회사라 BYOK 레인의 공급자이자 경쟁자다.

## 가격 참고: BYOK 사례

| 서비스 | 방식 | 플랫폼 요금 | 근거 |
|---|---|---|---|
| Open Design | BYOK 전 요금제(Free 포함), BYOK 사용분은 크레딧 차감 없음 | Go $10 ~ Go Max $200(자체 크레딧 포함) | https://open-design.ai/tr/pricing/ |
| Orca | 사용자의 Claude Code·Codex 구독을 그대로 씀 | 무료(MIT) | https://github.com/stablyai/orca |
| Conductor | 사용자 구독 그대로, 모델 비용은 공급자에게 | Free / Pro $50 / Teams $60 | https://www.conductor.build/pricing |
| Figma MCP 쓰기 | 외부 에이전트(사용자 쪽 모델)가 Figma 에 씀 | Full 좌석 필요, 베타 무료 → 사용량 과금 예정 | https://developers.figma.com/docs/figma-mcp-server/write-to-canvas |
| Penpot MCP | 사용자 에이전트가 붙음 | 무료·오픈 | https://penpot.app/ai/mcp-server |
| 일반 패턴 | BYOK 는 가벼운 플랫폼 요금 + 모델 비용은 사용자 몫. 일부는 BYOK 를 상위·엔터프라이즈 요금제에만 둠 | 예시 월 $19 정액 | https://kinde.com/learn/billing/billing-for-ai/byok-pricing/ , https://www.taskade.com/blog/byok-ai-builders |

참고: Taskade 정리 글은 BYOK 를 내세운 도구라도 키가 실제로 쓰이는 호출은 일부뿐인 경우가 많다고 지적한다.
킬른은 「모든 AI 호출이 사용자 키로 나간다」를 명시하는 것이 차별점이 될 수 있다.

킬른 요금 방향 후보(결정 아님):
- 첫 공개: 무료, BYOK, 기기 저장(설계 문서 12-04 결정과 같음).
- 반응 뒤: 클라우드 저장·공유·팀 기준 공유에 플랫폼 요금(위 사례 기준 월 $10~20 구간), 모델 비용은 계속 사용자 키.
