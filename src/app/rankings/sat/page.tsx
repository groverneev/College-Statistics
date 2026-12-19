import Rankings, { guideMetadata } from "@/components/Rankings";
export const metadata = guideMetadata("sat", "/rankings/sat");
export default function Page() {
  return <Rankings id="sat" />;
}
