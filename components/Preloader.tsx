import { founder } from "@/data/portfolio";
import { Mark } from "./Mark";

/** The mark oozes in, then the curtain lifts. Pure CSS. */
export function Preloader() {
  return (
    <div
      aria-hidden="true"
      className="preloader pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-dark text-ink"
    >
      <div className="flex flex-col items-center">
        <Mark className="ooze w-20 sm:w-24" />
        <p className="fade caps mt-8 text-3xl tracking-[0.06em]">{founder.name}</p>
        <p className="fade label mt-3 text-ink/50">Tech Entrepreneur</p>
      </div>
    </div>
  );
}
