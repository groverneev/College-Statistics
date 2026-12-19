import Rankings, { guideMetadata } from "@/components/Rankings";
export const metadata = guideMetadata("acceptance-rate", "/rankings/acceptance-rate");
export default function Page() {
  return <Rankings id="acceptance-rate" />;
}
