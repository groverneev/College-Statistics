import Rankings, { guideMetadata } from "@/components/Rankings";
export const metadata = guideMetadata("ivy", "/ivy-league");
export default function Page() {
  return <Rankings id="ivy" />;
}
