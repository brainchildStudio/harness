import { lazy, type ComponentType } from "react";

type Demo = ComponentType<{ index?: number }>;

/** 데모 조각을 처음 보일 때 불러오게 한다. 첫 화면 번들에는 데모 코드가 실리지 않아요 */
export function demo(load: () => Promise<Record<string, unknown>>, name: string): Demo {
  return lazy(() => load().then((m) => ({ default: m[name] as Demo })));
}
