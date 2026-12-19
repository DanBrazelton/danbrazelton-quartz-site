// Magazine masthead + home cover story (beforeBody, priority 1).
import { h, NAV_LINKS, slugOf, essays, coverFor, titleOf, kickerOf, dekOf, href, isStory, sectionOf } from "../../../magazine-shared.js";

const INTER = "https://fonts.googleapis.com/css2?family=Inter:wght@500;600&display=swap";

function Nav() {
  return h("nav", { class: "mag-nav", "aria-label": "Primary" },
    h("ul", null, NAV_LINKS.map(([label, url]) => h("li", null, h("a", { href: url }, label)))));
}

function Cover({ allFiles }) {
  const list = essays(allFiles).filter((f) => coverFor(f));
  const lead = list[0];
  if (!lead) return null;
  const photo = coverFor(lead);
  const dek = dekOf(lead);
  return h("section", { class: "mag-cover mag-bleed", "aria-label": "Cover story" },
    h("img", { class: "mag-cover-img", src: photo.src, alt: photo.alt || "", loading: "eager", fetchpriority: "high" }),
    h("div", { class: "mag-cover-shade" }),
    h("div", { class: "mag-cover-text" },
      h("p", { class: "mag-cap" }, "Field Notes · " + kickerOf(lead)),
      h("h2", { class: "mag-cover-title" }, h("a", { href: href(slugOf(lead)) }, titleOf(lead))),
      dek ? h("p", { class: "mag-cover-dek" }, dek) : null,
      h("a", { class: "mag-cap mag-cover-link", href: href(slugOf(lead)) }, "Read the essay")));
}

const Magazine = ({ fileData, allFiles }) => {
  const slug = slugOf(fileData);
  const home = slug === "index";
  const essay = isStory(slug);
  return h("div", { class: "mag-top" + (home ? " is-home" : "") },
    h("link", { rel: "stylesheet", href: INTER }),
    h("header", { class: "mag-masthead" },
      h("div", { class: "mag-bar" },
        home ? h("span", { class: "mag-cap mag-tagline" }, "Essays, recipes, and the occasional bad take.")
             : h("a", { class: "mag-wordmark-sm", href: "/" }, "Dan Brazelton"),
        Nav()),
      home ? h("p", { class: "mag-wordmark", role: "presentation" }, "Dan Brazelton") : null),
    home ? Cover({ allFiles }) : null,
    essay ? h("p", { class: "mag-cap mag-kicker" }, sectionOf(slug) === "Sea Log" ? "Sea Log" : "Field Notes · " + kickerOf(fileData)) : null);
};

const Magazine_default = () => Magazine;
export { Magazine_default as Magazine };
