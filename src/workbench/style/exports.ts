import { EXPORTS, exportText, type ExportKind } from "@/tokens/export";
import { figmaPushScript, toFigmaSpec } from "@/tokens/figma";
import { dialsToQuery, type Dials } from "@/tokens/engine";

export type ExportFile = { kind: ExportKind; file: string; label: string; note: string; text: string };

/** 내보내기 탭이 보이는 파일 셋. 쇼케이스의 내보내기 대화상자와 같은 exportText 를 거쳐요 */
export const exportFiles = (dials: Dials): ExportFile[] => EXPORTS.map((e) => ({ ...e, text: exportText(e.kind, dials) }));

/** Figma 변수로 넣을 때 쓰는 값. 컬렉션 수와 변수 수, 넘길 주소 조각, 실행 스크립트 */
export function figmaPlan(dials: Dials) {
  const spec = toFigmaSpec(dials);
  const query = `?${dialsToQuery(dials) || "preset=personal"}`;
  return {
    query,
    collections: spec.collections.length,
    vars: spec.collections.reduce((n, c) => n + c.vars.length, 0),
    command: `pnpm figma push "${query}"`,
    script: figmaPushScript(spec),
  };
}
