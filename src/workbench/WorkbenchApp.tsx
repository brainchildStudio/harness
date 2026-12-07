import { useEffect } from "react";
import { Entry } from "./Entry";
import { Bench } from "./Bench";
import { useRoute } from "./router";

export function WorkbenchApp() {
  const route = useRoute();
  useEffect(() => {
    document.title = route.kind === "lane" ? `${route.lane.title} | AI 디자인 하네스` : "AI 디자인 하네스";
  }, [route]);
  return route.kind === "entry" ? <Entry /> : <Bench key={route.lane.id} lane={route.lane} />;
}
