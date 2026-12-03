// 일 분야의 분류와 위젯 목록. B2B 대시보드 위젯이에요. 회사와 서비스 이름은 모두 지어낸 것이에요.
import type { Category, Domain, Entry } from "@/catalog/types";
import { DeployPipelineWidget } from "./deploy-pipeline";
import { InquiryQueueWidget } from "./inquiry-queue";
import { LiveMetricsWidget } from "./live-metrics";
import { ServiceStatusWidget } from "./service-status";
import { TaskBoardWidget } from "./task-board";

export const domain: Domain = { slug: "work", name: "일", order: 4 };

export const categories: Category[] = [
  { slug: "team", name: "팀" },
  { slug: "metrics", name: "지표" },
  { slug: "dev", name: "개발" },
  { slug: "support", name: "고객" },
];

export const entries: Entry[] = [
  { id: "task-board", file: "work/task-board", title: "업무 보드", description: "카드가 할 일에서 진행, 끝으로 저절로 옮겨 가요. 카드를 누르면 담당자가 나와요", size: "large", category: "team", tokens: ["widget.surface", "accent.soft", "status.positive", "series.1", "series.2"], Component: TaskBoardWidget },
  { id: "live-metrics", file: "work/live-metrics", title: "실시간 지표", description: "접속 중인 사용자 수가 굴러가고 곡선이 이어 그려져요. 기간 칩으로 구간을 바꿔요", size: "medium", category: "metrics", tokens: ["widget.surface", "accent.default", "accent.soft", "trend.up", "trend.down"], Component: LiveMetricsWidget },
  { id: "deploy-pipeline", file: "work/deploy-pipeline", title: "배포 파이프라인", description: "빌드, 테스트, 배포가 차례로 켜져요. 테스트가 실패하면 다시 돌려 통과하고 처음부터 이어져요", size: "medium", category: "dev", tokens: ["widget.surface", "status.positive", "status.negative", "accent.soft"], Component: DeployPipelineWidget },
  { id: "inquiry-queue", file: "work/inquiry-queue", title: "문의 대기열", description: "새 문의가 위로 들어오고 응답 시간 게이지가 움직여요. 문의를 누르면 처리됨으로 빠져요", size: "large", category: "support", tokens: ["widget.surface", "status.positive", "status.warning", "status.negative", "series.3"], Component: InquiryQueueWidget },
  { id: "service-status", file: "work/service-status", title: "서비스 상태", description: "지역별 응답 시간 점이 깜박이고 지난 90일 가동률 띠가 이어져요. 장애가 한 번 생겼다 복구돼요", size: "medium", category: "dev", tokens: ["widget.surface", "status.positive", "status.warning", "status.negative", "series.2"], Component: ServiceStatusWidget },
];
