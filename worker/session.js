// What a linked session says: its name, its reps with the rest between them, its exercises.
// Pure functions over the Backend's answer, no HTML.
//
// These are the app's own rules, ported so a session reads the same here and in the app:
// StructuredWorkoutDisplayFormatter.swift (the name), WorkoutDetailPresenter.swift (the rows)
// and PlannedSessionNaming in PlannedSessionStore.swift. Change them together.
// A hurdle or steeple rep always keeps its obstacles (`5H`, `2000m (5B+1W)`): it is never
// written as a flat rep.
import { EXERCISE_NAMES } from "./exercise-names.js";

// A page never draws more rows than this, whatever the repeat counts say.
const MAX_ROWS = 200;

const list = (value) => (Array.isArray(value) ? value.filter((item) => item && typeof item === "object") : []);

function number(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !value.trim()) return null;
  const parsed = Number(value.trim());
  return Number.isFinite(parsed) ? parsed : null;
}

const count = (value) => {
  const parsed = number(value);
  return parsed !== null && parsed >= 1 ? Math.floor(parsed) : null;
};
const text = (value) => (typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "");
const repeats = (block) => Math.max(1, Math.round(number(block.repeat_count) ?? 1));
const isHill = (rep) => rep.terrain === "hill";
// A distance timed from a running start. A hill or an obstacle wins over the mark, as in the app.
const isFlying = (rep) => rep.start_type === "flying" && rep.rep_type === "distance" && !isHill(rep)
  && !count(rep.hurdle_count) && !count(rep.barrier_count) && !count(rep.water_jump_count);
const joinsNext = (rep) => rep.recovery_type === "no_stop";
const two = (value) => String(value).padStart(2, "0");

export function clock(totalSeconds) {
  const total = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  return hours ? `${hours}:${two(minutes)}:${two(total % 60)}` : `${minutes}:${two(total % 60)}`;
}

function parseTime(value) {
  const parts = text(value).split(":").map(Number);
  if (parts.some((part) => !Number.isFinite(part))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts.length === 1 ? parts[0] : 0;
}

// ---- The name -------------------------------------------------------------------------

function repLabel(rep, words) {
  const hurdles = count(rep.hurdle_count);
  if (hurdles) return `${hurdles}H`;
  const barriers = count(rep.barrier_count);
  const water = count(rep.water_jump_count);
  if (barriers || water) return [barriers && `${barriers}B`, water && `${water}W`].filter(Boolean).join("/");
  if (rep.rep_type === "distance" || rep.distance_m != null) {
    const distance = number(rep.distance_m);
    return distance > 0 ? `${distance}m${isFlying(rep) ? ` ${words.flying}` : ""}` : null;
  }
  const seconds = parseTime(rep.duration);
  if (!(seconds > 0)) return null;
  return seconds >= 60 ? `${Math.floor(seconds / 60)}:${two(Math.floor(seconds) % 60)}` : `${Math.floor(seconds)}s`;
}

// Neighbouring reps with one label are written once with their count. Reps run without
// stopping never group: they are one effort.
function groupedLabels(terms, blockRepeats) {
  const runs = [];
  let lastCanGroup = false;
  terms.forEach((term, index) => {
    const joinedFromBefore = index > 0 ? terms[index - 1].joins : blockRepeats && terms[terms.length - 1].joins;
    const canGroup = !term.joins && !joinedFromBefore;
    const last = runs[runs.length - 1];
    if (canGroup && lastCanGroup && last.label === term.label) last.count += 1;
    else runs.push({ label: term.label, count: 1 });
    lastCanGroup = canGroup;
  });
  return runs.map((run) => (run.count > 1 ? `${run.count}x${run.label}` : run.label));
}

function blockTerm(block, words) {
  const reps = list(block.reps);
  const hills = reps.filter(isHill).length;
  const mixed = hills > 0 && hills < reps.length;
  const terms = reps
    .map((rep) => ({ label: repLabel(rep, words), hill: isHill(rep), joins: joinsNext(rep) }))
    .filter((term) => term.label)
    .map((term) => ({ label: mixed && term.hill ? `${term.label} ${words.hill}` : term.label, joins: term.joins }));
  if (!terms.length) return null;
  const times = repeats(block);
  const groups = groupedLabels(terms, times > 1);
  const joined = groups.join(" + ");
  return {
    text: times === 1 ? joined : groups.length === 1 ? `${times}x${groups[0]}` : `${times}x(${joined})`,
    allHills: hills === reps.length,
    loose: times === 1 && terms.length === 1 ? terms[0] : null,
  };
}

function mergeLooseReps(parts) {
  const merged = [];
  let run = 0;
  let previousJoins = false;
  for (const part of parts) {
    const canGroup = Boolean(part.loose) && !part.loose.joins && !previousJoins;
    const last = merged[merged.length - 1];
    if (canGroup && run > 0 && last.loose && last.loose.label === part.loose.label && last.allHills === part.allHills) {
      run += 1;
      last.text = `${run}x${part.loose.label}`;
    } else {
      merged.push({ ...part });
      run = canGroup ? 1 : 0;
    }
    previousJoins = Boolean(part.loose && part.loose.joins);
  }
  return merged;
}

function structuredName(blocks, words) {
  const filled = blocks.filter((block) => list(block.reps).length);
  const parts = filled.map((block) => blockTerm(block, words));
  if (!parts.length) return null;
  if (parts.some((part) => !part)) {
    return words.repsTotal(filled.reduce((sum, block) => sum + list(block.reps).length * repeats(block), 0));
  }
  const merged = mergeLooseReps(parts);
  if (merged.every((part) => part.allHills)) return merged.map((part) => part.text).join(" + ") + words.allHills;
  return merged.map((part) => part.text + (part.allHills ? words.hills : "")).join(" + ");
}

export function sessionName(session, words) {
  const payload = session.payload || {};
  if (session.workout_mode === "structured") return structuredName(list(payload.blocks), words) || words.structured;
  if (session.workout_mode === "strength") return words.strength;
  const run = payload.continuous || {};
  const meters = number(run.total_distance_m);
  if (meters > 0) return `${Number((meters / 1000).toPrecision(meters % 1000 ? 3 : 15))} km`;
  const seconds = number(run.total_duration_seconds);
  return seconds > 0 ? clock(seconds) : words.continuous;
}

// ---- The reps -------------------------------------------------------------------------

function storedTime(value, format) {
  const raw = text(value);
  if (format !== "minutesSeconds" || raw.includes(":") || number(raw) === null) return raw;
  const total = Math.floor(number(raw));
  return `${Math.floor(total / 60)}:${two(total % 60)}`;
}

function restTime(value, format) {
  const raw = text(value);
  if (format !== "seconds" || raw.includes(":") || number(raw) === null) return storedTime(raw, format || "minutesSeconds");
  const total = Math.round(number(raw));
  return total < 60 ? `${total}s` : `${Math.floor(total / 60)}:${two(total % 60)}`;
}

function repRow(rep, words) {
  const distance = text(rep.distance_m);
  const hurdles = count(rep.hurdle_count);
  const barriers = count(rep.barrier_count);
  const water = count(rep.water_jump_count);
  let label;
  let detail = [];
  if (hurdles) {
    label = `${hurdles}H`;
    if (typeof rep.hurdle_height === "string" && rep.hurdle_height.trim()) detail.push(`${rep.hurdle_height.trim()}m`);
    if (distance) detail.push(`(${distance}m)`);
  } else if (barriers || water) {
    const obstacles = [barriers && `${barriers}B`, water && `${water}W`].filter(Boolean).join("+");
    label = `${distance ? `${distance}m` : "–"} (${obstacles})`;
  } else if (rep.rep_type === "distance" || (rep.rep_type == null && (rep.distance_m != null || rep.duration == null))) {
    label = distance ? `${distance}m` : "–";
  } else {
    label = storedTime(rep.duration, rep.duration_format || "minutesSeconds") || "–";
  }
  if (isHill(rep)) detail.push(words.hill);
  if (isFlying(rep)) detail.push(words.flying);
  return { label, detail: detail.join(" ") };
}

// The rest after a rep or after a block, with the length the app draws its line at: 20 px for
// 30 seconds or less, 56 px for 6 minutes or more, and as 90 seconds when it was not timed.
function restRow(source, prefix, words) {
  const type = ["jog", "float"].includes(source[`${prefix}recovery_type`]) ? source[`${prefix}recovery_type`] : "rest";
  let value = "";
  if (type !== "rest" && source[`${prefix}recovery_measure`] === "distance") {
    const distance = text(source[`${prefix}recovery_distance_m`]);
    value = distance && `${distance}m`;
  } else {
    value = restTime(source[`${prefix}recovery`], source[`${prefix}recovery_format`]);
  }
  if (type === "rest" && !value) return null;
  return { type, text: { rest: words.recovery, jog: words.jog, float: words.float }[type](value || "–"), height: restHeight(value) };
}

export function restHeight(value) {
  let seconds = 90;
  if (/^\d+s$/.test(value)) seconds = Number(value.slice(0, -1));
  else if (/^\d+(:\d+)+$/.test(value)) seconds = value.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);
  return Math.round(20 + 36 * Math.min(1, Math.max(0, (seconds - 30) / 330)));
}

// Every rep in running order, blocks unrolled. `after` is what stands between it and the next:
// a rest, a join, or nothing after the last.
export function repPath(payload, words) {
  const blocks = list(payload && payload.blocks).filter((block) => list(block.reps).length);
  const rows = [];
  blocks.forEach((block, blockIndex) => {
    const reps = list(block.reps);
    const times = repeats(block);
    const isLastBlock = blockIndex === blocks.length - 1;
    const single = reps.length === 1 && times === 1;
    for (let pass = 0; pass < times && rows.length < MAX_ROWS; pass += 1) {
      reps.forEach((rep, repIndex) => {
        const endsBlock = pass === times - 1 && repIndex === reps.length - 1;
        let after = { height: restHeight("") };
        if (endsBlock && isLastBlock) after = null;
        else if (joinsNext(rep) && (!endsBlock || single)) after = { joined: true, text: words.noStop };
        else after = (endsBlock && restRow(block, "block_", words)) || restRow(rep, "", words) || after;
        rows.push({ ...repRow(rep, words), after });
      });
    }
  });
  return rows.slice(0, MAX_ROWS);
}

// ---- The exercises --------------------------------------------------------------------

export function exercises(payload, language, words) {
  return list(payload && payload.exercises).filter((exercise) => text(exercise.name)).map((exercise) => {
    const timed = exercise.time_mode === true;
    const amount = (set) => (timed ? text(set.time_seconds) && `${text(set.time_seconds)}s` : text(set.reps)) || "–";
    const detail = list(exercise.sets_detail);
    const known = number(exercise.sets);
    const shared = amount(exercise);
    const sets = detail.length
      ? detail.map(amount)
      : known !== null
        ? Array(Math.min(MAX_ROWS, Math.max(1, Math.floor(known)))).fill(shared)
        : shared === "–" ? [] : [shared];
    const numbered = detail.length > 0 || known !== null;
    const rest = number(exercise.set_recovery_seconds);
    return {
      name: (EXERCISE_NAMES[language] || {})[text(exercise.name)] || text(exercise.name),
      timed,
      numbered,
      sets,
      rest: numbered && sets.length > 1 && rest !== null && rest >= 0 ? (rest === 0 ? words.noRest : clock(rest)) : null,
    };
  });
}

export function runDistance(payload) {
  const run = (payload && payload.continuous) || {};
  const meters = number(run.total_distance_m);
  if (meters > 0) {
    const rounded = Math.round(meters);
    return { kind: "distance", value: (rounded / 1000).toFixed(rounded % 100 ? 2 : 1), unit: "km" };
  }
  const seconds = number(run.total_duration_seconds);
  return seconds > 0 ? { kind: "time", value: clock(seconds), unit: "" } : null;
}
