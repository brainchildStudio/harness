import { useEffect } from "react";
import { Entry } from "./Entry";
import { Bench } from "./Bench";
import { Library } from "./library/Library";
import { useRoute } from "./router";

export function WorkbenchApp() {
  const route = useRoute();
  useEffect(() => {
    document.title = route.kind === "lane" ? `${route.lane.title} | AI 디자인 하네스` : "AI 디자인 하네스";
  }, [route]);
  if (route.kind === "entry") return <Entry />;
  return route.lane.id === "library" ? <Library key="library" lane={route.lane} /> : <Bench key={route.lane.id} lane={route.lane} />;
}
