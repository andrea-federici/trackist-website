// Run with: node --test worker/tests/*.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import worker, { associationFile, handleSession } from "../index.js";
import { exercises, repPath, restHeight, runDistance, sessionName } from "../session.js";
import { LANGUAGES, STRINGS, pickLanguage } from "../strings.js";

const en = STRINGS.en;
const run = (distance_m, extra = {}) => ({ rep_type: "distance", distance_m, ...extra });
const timed = (duration, extra = {}) => ({ rep_type: "time", duration, duration_format: "minutesSeconds", ...extra });
const block = (repeat_count, ...reps) => ({ repeat_count, reps });
const structured = (...blocks) => ({ workout_mode: "structured", payload: { blocks } });
const name = (...blocks) => sessionName(structured(...blocks), en);

test("a structured session is named as the app names it", () => {
  assert.equal(name(block(5, run(300))), "5x300m");
  assert.equal(name(block(1, run(500)), block(1, run(400))), "500m + 400m");
  assert.equal(name(block(4, run(200), run(300))), "4x(200m + 300m)");
  assert.equal(name(block(1, run(80)), block(1, run(80)), block(1, run(80))), "3x80m");
  assert.equal(name(block(3, run(80)), block(3, run(80))), "3x80m + 3x80m");
  assert.equal(name(block(4, run(80), run(80), run(80))), "4x3x80m");
  assert.equal(name(block(1, timed("60")), block(1, timed("45"))), "1:00 + 45s");
});

test("reps run without stopping never group", () => {
  const fast = timed("60", { recovery_type: "no_stop" });
  assert.equal(name(block(8, fast, timed("60"))), "8x(1:00 + 1:00)");
  assert.equal(name(block(1, run(80, { recovery_type: "no_stop" })), block(1, run(80))), "80m + 80m");
});

test("hurdle, steeple and hill reps are never written as flat reps", () => {
  const hurdles = run(185, { hurdle_count: 5, hurdle_height: "0.84" });
  const steeple = run(2000, { barrier_count: 5, water_jump_count: 1 });
  const hill = run(80, { terrain: "hill" });
  assert.equal(name(block(3, hurdles)), "3x5H");
  assert.equal(name(block(1, steeple)), "5B/1W");
  assert.equal(name(block(6, hill)), "6x80m (all hills)");
  assert.equal(name(block(6, hill), block(2, run(200))), "6x80m (hills) + 2x200m");
  assert.equal(name(block(2, hill, run(200))), "2x(80m hill + 200m)");
  const rows = repPath(structured(block(1, hurdles), block(1, steeple), block(1, hill)).payload, en);
  assert.deepEqual(rows.map((row) => [row.label, row.detail]),
    [["5H", "0.84m (185m)"], ["2000m (5B+1W)", ""], ["80m", "hill"]]);
});

test("a flying rep carries its word, and a hill or an obstacle wins over it", () => {
  const flying = run(30, { start_type: "flying" });
  assert.equal(name(block(4, flying), block(2, run(60))), "4x30m flying + 2x60m");
  assert.equal(name(block(3, flying, run(30))), "3x(30m flying + 30m)");
  assert.equal(name(block(1, flying), block(1, flying)), "2x30m flying");
  assert.equal(name(block(1, { ...flying, terrain: "hill" })), "30m (all hills)");
  assert.equal(name(block(1, { ...flying, hurdle_count: 5 })), "5H");
  assert.deepEqual(repPath(structured(block(1, flying)).payload, en).map((row) => [row.label, row.detail]), [["30m", "flying"]]);
  assert.deepEqual(LANGUAGES.map((language) => STRINGS[language].flying), ["flying", "lanciati", "lanzados", "lancés"]);
});

test("the rest stands between the reps, and a block's own rest follows its last rep", () => {
  const set = { ...block(2, run(300, { recovery: "90", recovery_format: "minutesSeconds" }),
    run(200, { recovery: "45", recovery_format: "seconds" })), block_recovery: "480", block_recovery_format: "minutesSeconds" };
  const jog = run(400, { recovery_type: "jog", recovery_measure: "distance", recovery_distance_m: 200 });
  const rows = repPath({ blocks: [set, block(2, jog)] }, en);
  assert.deepEqual(rows.map((row) => row.after && row.after.text),
    ["Recovery 1:30", "Recovery 45s", "Recovery 1:30", "Recovery 8:00", "Jog recovery 200m", null]);
});

test("a join takes the place of the rest, and the line grows with the rest", () => {
  const joined = timed("60", { recovery_type: "no_stop" });
  const rows = repPath({ blocks: [block(1, joined, timed("30"))] }, en);
  assert.deepEqual(rows.map((row) => [row.label, row.after]), [["1:00", { joined: true, text: "Without stopping" }], ["0:30", null]]);
  assert.deepEqual(["15s", "6:00", "20:00", ""].map(restHeight), [20, 56, 56, 27]);
});

test("a payload with odd values still draws", () => {
  assert.equal(name(block(1, { rep_type: "distance" }), block(2, run(200))), "3 reps total");
  assert.equal(sessionName(structured(), en), "Structured");
  assert.equal(repPath({ blocks: [block(100000, run(100))] }, en).length, 200);
  assert.deepEqual(repPath({ blocks: "x" }, en), []);
});

test("runs and strength sessions", () => {
  const distance = (total_distance_m) => ({ workout_mode: "continuous", payload: { continuous: { total_distance_m } } });
  assert.deepEqual([10000, 10500, 21097.5].map((m) => sessionName(distance(m), en)), ["10 km", "10.5 km", "21.1 km"]);
  assert.deepEqual(runDistance(distance(10000).payload), { kind: "distance", value: "10.0", unit: "km" });
  assert.deepEqual(runDistance({ continuous: { total_duration_seconds: 2400 } }), { kind: "time", value: "40:00", unit: "" });
  const [squat, plank, own] = exercises({ exercises: [
    { name: "Back Squat", sets: 3, reps: 5, set_recovery_seconds: 180 },
    { name: "Plank", time_mode: true, sets_detail: [{ time_seconds: 40 }, { time_seconds: 30 }], set_recovery_seconds: 0 },
    { name: "My lift", reps: 8 },
  ] }, "es", STRINGS.es);
  assert.deepEqual([squat.name, squat.sets, squat.rest], ["Sentadilla trasera", ["5", "5", "5"], "3:00"]);
  assert.deepEqual([plank.name, plank.sets, plank.rest], ["Plancha", ["40s", "30s"], "Sin descanso"]);
  assert.deepEqual([own.name, own.numbered, own.sets, own.rest], ["My lift", false, ["8"], null]);
});

test("the language follows the visitor", () => {
  assert.equal(pickLanguage("it-IT,it;q=0.9,en;q=0.8"), "it");
  assert.equal(pickLanguage("de-DE,fr;q=0.5,en;q=0.3"), "fr");
  assert.equal(pickLanguage("de"), "en");
  assert.equal(pickLanguage(null), "en");
  for (const language of LANGUAGES) assert.deepEqual(Object.keys(STRINGS[language]), Object.keys(en));
});

async function open(path, answer, headers = {}, method = "GET", host = "go.stridebuddy.app") {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init }); return answer(); };
  try {
    const response = await handleSession(new Request(`https://${host}${path}`, { headers, method }),
      { BACKEND_ORIGIN: "https://backend.test", DEVELOPMENT_BACKEND_ORIGIN: "https://development.test" });
    return { response, html: await response.text(), calls };
  } finally {
    globalThis.fetch = original;
  }
}
const session = { sender: { first_name: "Giulia", last_name: "Conti" }, ...structured(block(5, run(300))) };

test("the page shows the session, hands the visitor's details to nobody and is never cached", async () => {
  const { response, html, calls } = await open("/session/abcdefghjkmn", () => Response.json(session),
    { "Accept-Language": "it", Cookie: "a=b", "CF-Connecting-IP": "192.0.2.1" });
  assert.equal(response.status, 200);
  assert.equal(calls[0].url, "https://backend.test/v2/friends/session-links/ABCDEFGHJKMN");
  assert.deepEqual(calls[0].init.headers, { Accept: "application/json" });
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.equal(response.headers.get("Set-Cookie"), null);
  assert.match(html, /<html lang="it">/);
  assert.match(html, /og:title" content="5x300m"/);
  assert.match(html, /Giulia Conti ti ha inviato un allenamento/);
  assert.doesNotMatch(html, /<script/);
});

test("an athlete's words are never read as HTML", async () => {
  const { html } = await open("/session/ABCDEFGHJKMN", () => Response.json({
    sender: { first_name: '"><script>x</script>', last_name: null }, workout_mode: "strength",
    payload: { exercises: [{ name: "<img src=x>", sets: 1, reps: "<b>" }] },
  }));
  assert.doesNotMatch(html, /<script|<img src=x|<td><b>/);
});

test("a link that is gone, a wrong code and a Backend that fails each say so", async () => {
  const gone = await open("/session/ABCDEFGHJKMN", () => new Response("{}", { status: 404 }));
  assert.equal(gone.response.status, 404);
  assert.match(gone.html, /This session is no longer available\./);
  const wrong = await open("/session/ABC%2F..", () => Response.json(session));
  assert.deepEqual([wrong.response.status, wrong.calls.length], [404, 0]);
  for (const answer of [() => new Response("", { status: 503 }), () => { throw new Error("down"); }, () => new Response("<html>")]) {
    assert.equal((await open("/session/ABCDEFGHJKMN", answer)).response.status, 503);
  }
  const head = await open("/session/ABCDEFGHJKMN", () => Response.json(session), {}, "HEAD");
  assert.deepEqual([head.response.status, head.html], [200, ""]);
  assert.equal((await open("/session/ABCDEFGHJKMN", () => Response.json(session), {}, "POST")).response.status, 405);
});

test("each address reads its own Backend, and its links lead back to the site", async () => {
  const read = async (host) => (await open("/session/ABCDEFGHJKMN", () => Response.json(session), {}, "GET", host));
  const [live, development, site] = [await read("go.stridebuddy.app"), await read("go-dev.stridebuddy.app"), await read("stridebuddy.app")];
  assert.deepEqual([live, development, site].map(({ calls }) => new URL(calls[0].url).host), ["backend.test", "development.test", "backend.test"]);
  assert.match(live.html, /href="https:\/\/stridebuddy\.app\/privacy"/);
  assert.doesNotMatch(live.html, /<a [^>]*href="\//);
});

test("each address names one app, and stridebuddy.app keeps its own file", async () => {
  const [{ appIDs, components }] = associationFile("go.stridebuddy.app").applinks.details;
  assert.deepEqual([appIDs, components], [["5C7CXW5CFT.com.andreafederici.trackistapp"], [{ "/": "/session/*" }]]);
  assert.deepEqual(associationFile("go-dev.stridebuddy.app").applinks.details[0].appIDs, ["5C7CXW5CFT.com.andreafederici.trackistapp.dev"]);
  const env = { ASSETS: { fetch: async () => new Response("the file") } };
  const file = (host) => worker.fetch(new Request(`https://${host}/.well-known/apple-app-site-association`), env);
  assert.equal((await file("go.stridebuddy.app")).headers.get("Content-Type"), "application/json");
  assert.equal(await (await file("stridebuddy.app")).text(), "the file");
});
