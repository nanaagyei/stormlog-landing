import { ArrivalSchedule } from "./arrival-schedule";
import { AttainmentBounds } from "./attainment-bounds";
import { SustainedTrigger } from "./sustained-trigger";
import { WorkflowPicker } from "./workflow-picker";

/** Figures an article can embed with a ```figure fence whose body is one of these names. */
const FIGURES = {
  "workflow-picker": WorkflowPicker,
  "arrival-schedule": ArrivalSchedule,
  "attainment-bounds": AttainmentBounds,
  "sustained-trigger": SustainedTrigger,
} as const;

export function BlogFigure({ name }: { name: string }) {
  const Figure = FIGURES[name as keyof typeof FIGURES];
  // Fails the static build, so a typo in an article never ships as an empty block.
  if (!Figure) throw new Error(`Unknown blog figure "${name}"`);
  return <Figure />;
}
