// Shared helpers for the magazine plugins (masthead, hero, sections).
// Plain JS, no build step. Loaded by the three local plugins in this folder.

// Minimal preact-compatible vnode factory (same approach as the nav plugin).
var vid = 0;
export function h(type, props, ...kids) {
  props = props || {};
  var p = {};
  for (var k in props) p[k] = props[k];
  var flat = kids.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
  if (flat.length === 1) p.children = flat[0];
  else if (flat.length > 1) p.children = flat;
  return { type, props: p, key: undefined, ref: undefined, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: undefined, __v: --vid, __i: -1, __u: 0 };
}

export const NAV_LINKS = [
  ["Field Notes", "/field-notes"],
  ["Kitchen", "/kitchen/recipes"],
  ["Contact", "/contact"],
];

// Photos for each essay. A note's frontmatter can override these with
// cover, cover_alt and cover_caption.
export const COVERS = {
  "field-notes/its-just-one-more-flavor": {
    src: "/static/photos/bitter-housewife-dinner.jpg",
    alt: "Cans of Bitters & Soda set on a dinner table",
    caption: "The Bitter Housewife at a dinner series, 2019.",
    dek: "Every CPG company thinks this: let's grow sales with more SKUs.",
  },
  "field-notes/diet-and-exercise": {
    src: "/static/photos/bitters-soda-pour.jpg",
    alt: "A can of soda poured into a patterned glass against white tile",
    caption: "Bitters & Soda, studio, 2019.",
    dek: "Everybody likes cake. Especially marketing. The customer wants cake, but wants to pay for rolls.",
  },
  "field-notes/ive-seen-this-movie": {
    src: "/static/photos/film-set-crew.jpg",
    alt: "Dan and his camera crew grinning around a 35mm camera on a dark sound stage",
    caption: "Directing a Crystal Dynamics commercial, around 1996.",
    dek: "And the AI skeptics are reading from the same script. Typesetting, then film editing, then everything after. Old judgment, new reps. That person wins every time.",
  },
};

export const HOME = {
  about: {
    src: "/static/photos/alaska-tug-portrait.jpg",
    alt: "Dan in orange bibs on the iced-over deck of the tug Mike O'Leary, a container barge behind him",
    caption: "Aboard the Mike O'Leary, Alaska, 2008.",
  },
  archive: [
    { src: "/static/photos/cold-sea.jpg", alt: "Snow-capped mountains over a wind-whipped dark sea", caption: "Alaska, 2008.", wide: true },
    { src: "/static/photos/alaska-ice-hammer.jpg", alt: "Two deckhands breaking ice off the tug's rail with mallets", caption: "Chipping ice, Mike O'Leary, 2008." },
    { src: "/static/photos/alaska-iced-winch.jpg", alt: "The tug's towing winch and bitts sheathed in ice", caption: "The tow winch after a night of spray, 2008." },
    { src: "/static/photos/bitters-bottle.jpg", alt: "A flask of aromatic bitters on a seamless white backdrop", caption: "The Bitter Housewife, aromatic bitters, 2020." },
    { src: "/static/photos/alaska-iced-bridge.jpg", alt: "The tug's wheelhouse buried in rime ice under a blue sky", caption: "Wheelhouse, Mike O'Leary, 2008." },
    { src: "/static/photos/film-set-dan-camera.jpg", alt: "Dan bent to the eyepiece of a film camera, lining up a shot of an actor stretched out on a couch", caption: "Lining up a shot on a Crystal Dynamics commercial, around 1996.", wide: true },
  ],
  fortPoint: {
    title: "Fort Point, April 2, 2005",
    note: "Photographs by Chuck Lantz",
    photos: [
      { src: "/static/photos/yachtsea-surf.jpg", alt: "A small white sailboat rolling in breaking surf below the Fort Point seawall", caption: "The Santana 22 Yachtsea in the surf below the Fort Point seawall. Photograph by Chuck Lantz." },
      { src: "/static/photos/yachtsea-surfers.jpg", alt: "Surfers in wetsuits swimming around the swamped, upended sailboat", caption: "Surfers reach the swamped boat. Photograph by Chuck Lantz." },
      { src: "/static/photos/yachtsea-coast-guard.jpg", alt: "Two Coast Guard boats approaching the sailboat's upturned bow", caption: "The Coast Guard arrives as Yachtsea goes down. Photograph by Chuck Lantz." },
    ],
  },
};

export function rel(base, url) {
  // Quartz pages live at different depths; absolute paths work because the site is served from the domain root.
  return url;
}

export function slugOf(fileData) {
  return fileData && fileData.slug ? String(fileData.slug) : "";
}

export function isEssay(slug) {
  return slug.startsWith("field-notes/") && !slug.endsWith("/index") && slug !== "field-notes/index";
}

// The 2006-2008 sea log, rebuilt from the Internet Archive. Shown like essays,
// but kept out of the Field Notes grid and the home cover story.
export function isSeaLog(slug) {
  return slug.startsWith("sea-log/") && !slug.endsWith("/index") && slug !== "sea-log/index";
}

export function isStory(slug) {
  return isEssay(slug) || isSeaLog(slug);
}

export function sectionOf(slug) {
  return isSeaLog(slug) ? "Sea Log" : "Field Notes";
}

export function seaLog(allFiles) {
  return (allFiles || [])
    .filter((f) => isSeaLog(slugOf(f)) && !(f.frontmatter && (f.frontmatter.draft === true || f.frontmatter.publish === false)))
    .sort((a, b) => dateOf(a) - dateOf(b));
}

export function coverFor(file) {
  var fm = (file && file.frontmatter) || {};
  var base = COVERS[slugOf(file)] || null;
  if (fm.cover) {
    return { src: String(fm.cover), alt: String(fm.cover_alt || fm.title || ""), caption: fm.cover_caption ? String(fm.cover_caption) : (base ? base.caption : "") };
  }
  return base;
}

function dateOf(file) {
  var d = (file.dates && (file.dates.created || file.dates.published)) || (file.frontmatter && file.frontmatter.created);
  var t = d ? new Date(d).getTime() : 0;
  return isNaN(t) ? 0 : t;
}

export function essays(allFiles) {
  var list = (allFiles || [])
    .filter((f) => isEssay(slugOf(f)) && !(f.frontmatter && (f.frontmatter.draft === true || f.frontmatter.publish === false)))
    .sort((a, b) => dateOf(b) - dateOf(a));
  // The Sea Log index rides along as an entry, always last.
  var log = (allFiles || []).find((f) => slugOf(f) === "sea-log/index" && !(f.frontmatter && f.frontmatter.publish === false));
  if (log) list.push(log);
  return list;
}

export function titleOf(file) {
  return (file.frontmatter && file.frontmatter.title) || slugOf(file).split("/").pop();
}

export function kickerOf(file) {
  if (slugOf(file) === "sea-log/index") return "Sea Log";
  var tags = (file.frontmatter && file.frontmatter.tags) || [];
  if (!Array.isArray(tags)) tags = [tags];
  var t = tags[0] ? String(tags[0]) : "";
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : "Field Notes";
}

export function dekOf(file) {
  var fm = file.frontmatter || {};
  if (fm.dek) return String(fm.dek);
  if (fm.description) return String(fm.description);
  var base = COVERS[slugOf(file)];
  if (base && base.dek) return base.dek;
  var d = String(file.description || "");
  var t = String(fm.title || "");
  if (t && d.startsWith(t)) d = d.slice(t.length).trim();
  return d;
}

export function formatDate(file) {
  var fm = (file && file.frontmatter) || {};
  if (fm.date_label) return String(fm.date_label);
  var t = dateOf(file);
  if (!t) return "";
  return new Date(t).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function href(slug) {
  return "/" + slug.replace(/\/index$/, "/");
}

export function Figure({ photo, cls, loading }) {
  if (!photo) return null;
  return h(
    "figure",
    { class: "mag-figure " + (cls || "") },
    h("img", { src: photo.src, alt: photo.alt || "", loading: loading || "lazy", decoding: "async" }),
    photo.caption ? h("figcaption", null, photo.caption) : null,
  );
}
