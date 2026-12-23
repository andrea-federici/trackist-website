// The Worker in front of the site's static files. It draws one page, the one behind a session
// link (https://stridebuddy.app/session/<code>); every other address is a file.
//
// The session is read here, on the server, so the visitor's browser talks to stridebuddy.app
// alone and the Backend never sees the visitor. Nothing is stored or logged, and the page is
// never cached: a session that its sender deletes stops showing at once.
import { messagePage, sessionPage } from "./page.js";
import { pickLanguage } from "./strings.js";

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
async function readSession(code, env) {
  try {
    const answer = await fetch(`${env.BACKEND_ORIGIN}/v2/friends/session-links/${code}`, {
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
  const match = CODE.exec(new URL(request.url).pathname);
  const session = match ? await readSession(match[1].toUpperCase(), env) : "gone";
  const page = typeof session === "string" ? messagePage(session, language) : sessionPage(session, language);
  const status = session === "gone" ? 404 : session === "failed" ? 503 : 200;
  return new Response(request.method === "HEAD" ? null : page, { status, headers: { ...HEADERS, "Content-Language": language } });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname.startsWith("/session/")) return handleSession(request, env);
    return env.ASSETS.fetch(request);
  },
};
