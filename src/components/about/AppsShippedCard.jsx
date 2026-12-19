import { apps } from "../../data/apps";
import { appsShipped } from "../../data/career";
import { shippedCount } from "../../lib/builds";
import Card from "./Card";

// The fill is darker than the accent so the small white text passes 4.5:1.
export default function AppsShippedCard() {
  return (
    <Card tone="blue" className="flex flex-col items-center justify-center px-6 py-7 text-center text-white">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest">{appsShipped.label}</p>
      <p className="text-[64px] font-extrabold leading-none">{shippedCount(apps)}</p>
      <p className="mt-3.5 text-[13px] leading-normal">{appsShipped.caption}</p>
    </Card>
  );
}
