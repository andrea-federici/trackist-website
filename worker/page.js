// The HTML behind a session link. It has no script, no cookie and no third-party request.
import { LAYOUT } from "./layout.js";
import { exercises, repPath, runDistance, sessionName } from "./session.js";
import { STRINGS } from "./strings.js";

// The page stands on go.stridebuddy.app, and the header's and footer's links lead to the site.
const siteLinks = (html) => html.replaceAll('href="/', 'href="https://stridebuddy.app/');

const APP_STORE = "https://apps.apple.com/app/apple-store/id6760190939?pt=128627634&ct=session&mt=8";
const MARKS = { structured: "session-structured", continuous: "session-continuous", strength: "mark-strength" };
// The share cards that exist, one per language.
const SHARE_IMAGES = { en: "og-image.png", it: "og-image-it.png", es: "og-image-es.png", fr: "og-image-fr.png" };

export const escapeHTML = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
const e = escapeHTML;

export function senderName(sender) {
  if (!sender || typeof sender !== "object") return "";
  return [sender.first_name, sender.last_name].filter((part) => typeof part === "string" && part.trim())
    .map((part) => part.trim()).join(" ");
}

const initials = (name) => {
  const words = name.split(/\s+/);
  return [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => [...word][0] || "").join("").toUpperCase();
};

function layout({ language, title, description, body, band, isSession }) {
  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${e(title)} | StrideBuddy</title>
  <meta name="description" content="${e(description)}">
  <meta name="robots" content="noindex, follow">
  <meta name="theme-color" content="#000000">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="StrideBuddy">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:image" content="https://stridebuddy.app/assets/${SHARE_IMAGES[language]}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" href="/assets/stridebuddy_icon_track.png">
  <link rel="stylesheet" href="/site.css">
  <link rel="stylesheet" href="/legal.css">
  <link rel="stylesheet" href="/s/session.css">
</head>
<body class="session${isSession ? "" : " session-message"}">
${siteLinks(LAYOUT[language].header)}
  <main>
    <div class="wrap">
${body}
    </div>
  </main>
  <div class="band">
    <div class="wrap">
      <a class="save" href="${e(APP_STORE)}">${e(band.button)}</a>
${band.text ? `      <p>${e(band.text)}</p>\n` : ""}    </div>
  </div>
${siteLinks(LAYOUT[language].footer)}
</body>
</html>
`;
}

function card(icon, words, content) {
  return `      <section class="card" aria-labelledby="details">
        <h2 id="details"><span><img src="/assets/icons/${icon}.png" alt="" width="22" height="22"></span>${e(words.details)}</h2>
${content}
      </section>`;
}

function repsCard(session, words) {
  const rows = repPath(session.payload, words);
  if (!rows.length) return "";
  const items = rows.map((row, index) => {
    const { after } = row;
    const next = !after ? "" : `
            <div class="${after.joined ? "join" : "rest"}"><i style="height:${after.joined ? 18 : after.height}px"></i>${after.text ? `<span>${e(after.text)}</span>` : ""}</div>`;
    return `          <li>
            <div class="rep"><b aria-hidden="true">${index + 1}</b><span>${e(row.label)}${row.detail ? ` <small>${e(row.detail)}</small>` : ""}</span><em aria-hidden="true">–</em></div>${next}
          </li>`;
  });
  return card("session-stopwatch", words, `        <ol class="path">\n${items.join("\n")}\n        </ol>`);
}

function runCard(session, words) {
  const run = runDistance(session.payload);
  if (!run) return "";
  return card("session-stopwatch", words, `        <dl class="run"><dt>${e(words[run.kind])}</dt><dd>${e(run.value)}${run.unit ? ` <small>${run.unit}</small>` : ""}</dd></dl>`);
}

function strengthCard(session, language, words) {
  const rows = exercises(session.payload, language, words);
  if (!rows.length) return "";
  return card("session-sets", words, rows.map((exercise) => `        <div class="exercise">
          <h3>${e(exercise.name)}</h3>
${exercise.sets.length ? `          <table>
            <thead><tr>${exercise.numbered ? `<th scope="col">${e(words.set)}</th>` : ""}<th scope="col">${e(exercise.timed ? words.time : words.reps)}</th></tr></thead>
            <tbody>${exercise.sets.map((amount, index) => `<tr>${exercise.numbered ? `<td><i>${index + 1}</i></td>` : ""}<td>${e(amount)}</td></tr>`).join("")}</tbody>
          </table>
` : ""}${exercise.rest ? `          <p>${e(words.restBetweenSets)} ${e(exercise.rest)}</p>\n` : ""}        </div>`).join("\n"));
}

export function sessionPage(session, language) {
  const words = STRINGS[language];
  const name = sessionName(session, words);
  const sender = senderName(session.sender);
  const details = { structured: repsCard, continuous: runCard }[session.workout_mode];
  const mode = Object.hasOwn(MARKS, session.workout_mode) ? session.workout_mode : "structured";
  return layout({
    language,
    title: name,
    description: sender ? words.sentBy(sender) : words.sent,
    isSession: true,
    band: { button: words.save, text: words.install },
    body: `      <div class="head">
        <div class="mark ${mode}"><img src="/assets/icons/${MARKS[mode]}.png" alt="" width="45" height="45"></div>
${sender ? `        <p class="by"><i aria-hidden="true">${e(initials(sender))}</i>${e(sender)}</p>\n` : ""}        <h1>${e(name)}</h1>
      </div>
${details ? details(session, words) : strengthCard(session, language, words)}`,
  });
}

export function messagePage(kind, language) {
  const words = STRINGS[language];
  return layout({
    language,
    title: words[`${kind}Title`],
    description: words[`${kind}Text`],
    isSession: false,
    band: { button: words.download },
    body: `      <h1>${e(words[`${kind}Title`])}</h1>
      <p>${e(words[`${kind}Text`])}</p>`,
  });
}

