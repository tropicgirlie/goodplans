const PUBLIC_ORIGIN = "https://goodplans.luana.systems";
const HOME_URL = `${PUBLIC_ORIGIN}/`;

export const HOME_METADATA = {
  title: "Make Friends in Dublin & Stay in Touch | Us & About",
  description: "New to Dublin? Find things to do, make new connections and keep in touch with friends. Us & About is a friendship planner built with women in mind.",
};

const WORKSPACE_TITLES = {
  plans: "My plans",
  people: "My people",
  saved: "Saved ideas",
  host: "Organiser portal",
};
const SERVICE_TITLES = {
  app: "iPhone app",
  privacy: "Privacy",
  support: "Help & data requests",
};

export function siteMetadataFor(href, { home = HOME_METADATA, signingIn = false } = {}) {
  const { pathname, searchParams } = new URL(href, HOME_URL);
  const view = searchParams.get("view");
  const service = searchParams.get("page");
  const hasPlanContext = ["plan", "event", "tool", "issue", "discovery"].some((key) => searchParams.has(key));

  let title;
  if (searchParams.get("newsletter") === "manage") title = "Newsletter preferences";
  else if (Object.hasOwn(SERVICE_TITLES, service)) title = SERVICE_TITLES[service];
  else if (signingIn) title = "Host sign-in";
  else if (pathname.startsWith("/events/")) title = "Event invitation";
  else if (Object.hasOwn(WORKSPACE_TITLES, view)) title = WORKSPACE_TITLES[view];
  else if (hasPlanContext || service || !["/", "/index.html"].includes(pathname)) title = "Planning tools";

  if (title) return { title: `${title} | Us & About` };

  if (view === "dublin") {
    return {
      title: "Events and Things to Do in Dublin | Us & About",
      description: "Explore upcoming events in Dublin, from creative workshops and dance to festivals and outdoor plans. Pick something you’d like to do and invite a friend.",
      canonical: `${HOME_URL}?view=dublin`,
    };
  }

  return { ...home, canonical: HOME_URL };
}

function updateHeadTag(tag, key, name, attribute, value) {
  const existing = document.head.querySelector(`${tag}[${key}="${name}"]`);
  if (!value) {
    existing?.remove();
    return;
  }
  const element = existing || document.createElement(tag);
  element.setAttribute(key, name);
  element.setAttribute(attribute, value);
  if (!existing) document.head.append(element);
}

export function updateSiteMetadata(href, options) {
  const { title, description, canonical } = siteMetadataFor(href, options);
  document.title = title;
  updateHeadTag("meta", "name", "description", "content", description);
  updateHeadTag("meta", "name", "robots", "content", canonical ? null : "noindex");
  updateHeadTag("link", "rel", "canonical", "href", canonical);
  updateHeadTag("meta", "property", "og:title", "content", title);
  updateHeadTag("meta", "property", "og:description", "content", description);
  updateHeadTag("meta", "property", "og:url", "content", canonical);

  const siteName = document.head.querySelector("#website-structured-data");
  if (canonical !== HOME_URL) siteName?.remove();
  else if (!siteName) {
    const data = document.createElement("script");
    data.id = "website-structured-data";
    data.type = "application/ld+json";
    data.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Us & About", url: HOME_URL });
    document.head.append(data);
  }
}
