import {
  ChangingSelectivity,
  UCComputerScience,
} from "@/components/trends/stories/AdmissionsStories";
import type { ComponentType } from "react";
import CommonApp2026Story from "@/components/trends/stories/CommonApp2026Story";
import CommonAppDecember2026Story from "@/components/trends/stories/CommonAppDecember2026Story";
import CSEnrollmentReversalStory from "@/components/trends/stories/CSEnrollmentReversalStory";
import InternationalEnrollmentStory from "@/components/trends/stories/InternationalEnrollmentStory";
import UC2026Story from "@/components/trends/stories/UC2026Story";

const storyComponentMap: Record<string, ComponentType> = {
  "uc-computer-science-admissions": UCComputerScience,
  "acceptance-rate-declines": ChangingSelectivity,
  "common-app-2026": CommonApp2026Story,
  "common-app-december-2026": CommonAppDecember2026Story,
  "cs-enrollment-reversal": CSEnrollmentReversalStory,
  "international-enrollment-exposure": InternationalEnrollmentStory,
  "uc-2026-applications": UC2026Story,
};

export function getStoryComponent(slug: string): ComponentType | null {
  return storyComponentMap[slug] ?? null;
}
