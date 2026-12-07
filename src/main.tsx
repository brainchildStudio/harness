// 주소가 /app 이면 작업대, 아니면 지금의 쇼케이스 페이지를 연다. 두 쪽이 서로의 전역 스타일을 끌어오지 않게 갈라 불러온다.
const isWorkbench = /^\/app(\/|$)/.test(location.pathname);

if (isWorkbench) await import("./workbench/boot");
else await import("./boot-site");
