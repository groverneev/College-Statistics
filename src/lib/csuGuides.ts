import { campusName, csuCampusesByName } from "@/data/csu";
export const csuGuides = csuCampusesByName.map((key) => {
  const label = campusName(key);
  const slug = label.toLowerCase().replaceAll("é", "e").replaceAll(" ", "-");
  return { key, slug, label, href: `/csu/${slug}` };
});
