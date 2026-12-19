import Rankings, { guideMetadata } from "@/components/Rankings";
export const metadata = guideMetadata("ed", "/early-decision");
export default function Page() {
  return <Rankings id="ed" />;
}
