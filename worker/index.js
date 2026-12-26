// The Worker in front of the site's static files. It draws one page, the one behind a session
// link (https://go.stridebuddy.app/session/<code>), and answers that address's association file;
// every other address is a file.
//
// The session is read here, on the server, so the visitor's browser talks to StrideBuddy's own
// site alone and the Backend never sees the visitor. Nothing is stored or logged, and the page is
// never cached: a session that its sender deletes stops showing at once.
import { messagePage, sessionPage } from "./page.js";
import { pickLanguage } from "./strings.js";

// Session links have an address of their own because iOS cannot tell app versions apart: 1.5.1 and
// older claim every link of stridebuddy.app that the association file names, and show nothing for
// a session. They do not know these two hosts, so there the link opens this page. Each host
// belongs to one app and reads that app's Backend, so a link from the development app never opens
// the App Store app.
const LINK_HOSTS = {
  "go.stridebuddy.app": { appID: "5C7CXW5CFT.com.andreafederici.trackistapp", backend: "BACKEND_ORIGIN" },
  "go-dev.stridebuddy.app": { appID: "5C7CXW5CFT.com.andreafederici.trackistapp.dev", backend: "DEVELOPMENT_BACKEND_ORIGIN" },
};
const ASSOCIATION_FILE = "/.well-known/apple-app-site-association";

const CODE = /^\/session\/([A-HJ-NP-Z2-9]{12})\/?$/i;
const MODES = ["structured", "continuous", "strength"];
const TIMEOUT_MS = 8000;

const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  Vary: "Accept-Language",
  "X-Robots-Tag": "noindex, follow",
  "X-Content-Type-Options": "nosniff",
  // The code stays out of the address that the App Store link hands on.
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

// The Backend's answer for a code: a session, or "gone", or "failed".
async function readSession(code, origin) {
  try {
    const answer = await fetch(`${origin}/v2/friends/session-links/${code}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (answer.status === 404) return "gone";
    if (!answer.ok) return "failed";
    const session = await answer.json();
    return session && MODES.includes(session.workout_mode) && session.payload ? session : "failed";
  } catch {
    return "failed";
  }
}

export async function handleSession(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  const language = pickLanguage(request.headers.get("Accept-Language"));
  const { hostname, pathname } = new URL(request.url);
  const match = CODE.exec(pathname);
  const origin = env[LINK_HOSTS[hostname]?.backend ?? "BACKEND_ORIGIN"];
  const session = match ? await readSession(match[1].toUpperCase(), origin) : "gone";
  const page = typeof session === "string" ? messagePage(session, language) : sessionPage(session, language);
  const status = session === "gone" ? 404 : session === "failed" ? 503 : 200;
  return new Response(request.method === "HEAD" ? null : page, { status, headers: { ...HEADERS, "Content-Language": language } });
}

// The association file of a link host. Null on stridebuddy.app, whose own is a file.
export function associationFile(hostname) {
  const host = LINK_HOSTS[hostname];
  return host ? { applinks: { details: [{ appIDs: [host.appID], components: [{ "/": "/session/*" }] }] } } : null;
}

export default {
  async fetch(request, env) {
    const { hostname, pathname } = new URL(request.url);
    if (pathname.startsWith("/session/")) return handleSession(request, env);
    const association = pathname === ASSOCIATION_FILE && associationFile(hostname);
    if (association) return Response.json(association);
    return env.ASSETS.fetch(request);
  },
};
