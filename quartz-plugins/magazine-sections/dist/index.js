// Home page sections and the Field Notes story grid (afterBody, priority 0).
import { h, slugOf, essays, coverFor, titleOf, kickerOf, dekOf, href, HOME, Figure, formatDate, seaLog } from "../../../magazine-shared.js";

function Card({ file, size, kicker }) {
  const photo = coverFor(file);
  const url = href(slugOf(file));
  const dek = dekOf(file);
  return h("article", { class: "mag-card " + (size || "") },
    photo ? h("a", { href: url, class: "mag-card-img", tabindex: "-1", "aria-hidden": "true" },
      h("img", { src: photo.src, alt: "", loading: "lazy", decoding: "async" })) : null,
    h("p", { class: "mag-cap mag-accent" }, kicker || kickerOf(file)),
    h("h3", null, h("a", { href: url }, titleOf(file))),
    dek ? h("p", { class: "mag-card-dek" }, dek) : null,
    h("p", { class: "mag-cap mag-muted" }, formatDate(file)));
}

function SectionHead({ title, link, linkText, note }) {
  return h("div", { class: "mag-section-head" },
    h("h2", { class: "mag-cap" }, title),
    link ? h("a", { class: "mag-cap", href: link }, linkText) : note ? h("span", { class: "mag-cap mag-muted" }, note) : null);
}

function Home({ allFiles }) {
  const list = essays(allFiles);
  const rest = list.filter((f) => coverFor(f)).slice(1);
  const recipes = (allFiles || []).filter((f) => slugOf(f).startsWith("kitchen/recipes/")).length;
  const archive = HOME.archive;
  return h("div", { class: "mag-sections" },
    rest.length ? h("section", { class: "mag-wrap mag-issue", "aria-label": "In this issue" },
      SectionHead({ title: "In this issue", link: "/field-notes", linkText: "All Field Notes" }),
      h("div", { class: "mag-issue-grid" }, rest.slice(0, 4).map((f, i) => Card({ file: f, size: i === 0 ? "is-lead" : "" }))),
      h("blockquote", { class: "mag-pull" }, "“The work doesn't care how you feel about it, so you may as well be useful and kind while you get it done.”")) : null,
    h("section", { class: "mag-wrap mag-archive", "aria-label": "From the archive" },
      SectionHead({ title: "From the archive", note: "Photographs by Dan Brazelton unless credited" }),
      h("div", { class: "mag-archive-grid" }, archive.map((p) => Figure({ photo: p, cls: p.wide ? "is-wide" : "" }))),
      HOME.fortPoint ? h("div", { class: "mag-archive-set" },
        h("div", { class: "mag-archive-set-head" },
          h("h3", null, HOME.fortPoint.title),
          h("span", { class: "mag-cap mag-muted" }, HOME.fortPoint.note)),
        h("div", { class: "mag-archive-set-grid" }, HOME.fortPoint.photos.map((p) => Figure({ photo: p }))) ) : null),
    h("section", { class: "mag-kitchen mag-bleed", "aria-label": "The Kitchen" },
      h("div", { class: "mag-wrap" },
        SectionHead({ title: "The Kitchen", link: "/kitchen/recipes", linkText: "All recipes" }),
        h("p", { class: "mag-kitchen-lede" }, "Thirteen years or so of our regular rotation, the meals we actually make. Some original, some traditional, some stolen."),
        h("a", { class: "mag-cap mag-button", href: "/kitchen/recipes" }, "Into the Kitchen"))));
}

function FieldNotes({ allFiles }) {
  const list = essays(allFiles);
  return h("section", { class: "mag-wrap mag-notes", "aria-label": "All Field Notes" },
    h("div", { class: "mag-notes-grid" }, list.map((f, i) => Card({ file: f, size: i === 0 ? "is-lead" : "" }))));
}

function SeaLog({ allFiles }) {
  const list = seaLog(allFiles);
  return h("section", { class: "mag-wrap mag-notes", "aria-label": "Sea Log" },
    h("div", { class: "mag-notes-grid" }, list.map((f) => Card({ file: f, kicker: "Sea Log" }))));
}

const MagazineSections = ({ fileData, allFiles }) => {
  const slug = slugOf(fileData);
  if (slug === "index") return Home({ allFiles });
  if (slug === "field-notes/index" || slug === "field-notes") return FieldNotes({ allFiles });
  if (slug === "sea-log/index" || slug === "sea-log") return SeaLog({ allFiles });
  return null;
};

const MagazineSections_default = () => MagazineSections;
export { MagazineSections_default as MagazineSections };
