import { useEffect } from "react";
import { Entry } from "./Entry";
import { CheckBench } from "./check/CheckBench";
import { Library } from "./library/Library";
import { InstallBench } from "./install/InstallBench";
import { StyleBench } from "./style/StyleBench";
import { useRoute } from "./router";

export function WorkbenchApp() {
  const route = useRoute();
  useEffect(() => {
    document.title = route.kind === "lane" ? `${route.lane.title} | AI 디자인 하네스` : "AI 디자인 하네스";
  }, [route]);
  if (route.kind === "entry") return <Entry />;
  if (route.lane.id === "check") return <CheckBench key="check" lane={route.lane} />;
  if (route.lane.id === "style") return <StyleBench key="style" lane={route.lane} />;
  if (route.lane.id === "install") return <InstallBench key="install" lane={route.lane} />;
  return <Library key="library" lane={route.lane} />;
}
