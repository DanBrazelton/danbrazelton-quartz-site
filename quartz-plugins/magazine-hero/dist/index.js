// Essay hero photo, placed after the title and byline (beforeBody, priority 40).
import { h, slugOf, isStory, coverFor, dekOf, Figure } from "../../../magazine-shared.js";

const MagazineHero = ({ fileData }) => {
  const slug = slugOf(fileData);
  if (!isStory(slug) && slug !== "sea-log/index") return null;
  const photo = coverFor(fileData);
  const fm = fileData.frontmatter || {};
  const dek = fm.dek ? String(fm.dek) : "";
  return h("div", { class: "mag-hero-wrap" },
    dek ? h("p", { class: "mag-dek" }, dek) : null,
    photo ? h(Figure, { photo, cls: "mag-hero mag-bleed", loading: "eager" }) : null);
};

const MagazineHero_default = () => MagazineHero;
export { MagazineHero_default as MagazineHero };
