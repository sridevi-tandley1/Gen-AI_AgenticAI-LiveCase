/**
 * @OnlyCurrentDoc
 * Module 8 · Sessions 3–4 · marks backend for the two session pages.
 * IIM Tiruchirappalli CTO Programme · Prof. Dr. Sridevi Tandley.
 *
 * Paste this whole file into Extensions → Apps Script of a new Google Sheet, run setup() once,
 * then Deploy → New deployment → Web app (Execute as: Me; Who has access: Anyone).
 * The answer keys live only here, never in the pages participants open.
 *
 * Sheets it keeps:  Roster (paste the class list: Sl. No., Name, Email, Team) · Attendance (sign-ins)
 *                   Rounds (every individual round received) · Group (every team card received)
 *                   Closed (rounds and team cards the faculty has closed) · Marks (one row per participant)
 *                   Manual (backup codes: Module 8 → Import backups from Gmail, or paste by hand; then Score pasted backups)
 * Faculty may edit the Points column of a Group row (e.g. to mark a written answer down); Refresh marks
 * recalculates from Points ÷ Out of.
 */

const FACULTY_PIN = "854401";
const SESSIONS = {"3": {"date": "2026-11-28", "rounds": {"s3r1": ["s3r1q1", "s3r1q2", "s3r1q3", "s3r1q4", "s3r1q5", "s3r1q6"], "s3r2": ["s3r2q1", "s3r2q2", "s3r2q3", "s3r2q4", "s3r2q5", "s3r2q6"], "s3r3": ["s3r3q1", "s3r3q2", "s3r3q3", "s3r3q4"]}}, "4": {"date": "2026-12-05", "rounds": {"s4r1": ["s4r1q1", "s4r1q2", "s4r1q3", "s4r1q4", "s4r1q5", "s4r1q6"], "s4r2": ["s4r2q1", "s4r2q2", "s4r2q3", "s4r2q4", "s4r2q5", "s4r2q6"], "s4r3": ["s4r3q1", "s4r3q2", "s4r3q3", "s4r3q4", "s4r3q5", "s4r3q6"], "s4r4": ["s4r4q1", "s4r4q2", "s4r4q3", "s4r4q4"]}}};   // per session: date, rounds → question ids
const KEY = {"s3r1q1": {"a": 2, "p": 100, "w": "Experts quoted in the case: 'Data, not size, is the currently active constraint on language modeling performance.' Scaling parameters alone gave diminishing returns."}, "s3r1q2": {"a": 0, "p": 100, "w": "Cutting a query off with simple up-front logic saves computational resources; in-model and output checks let the system reason more carefully about content policy."}, "s3r1q3": {"a": 0, "p": 100, "w": "Cheap per answer, expensive at scale: capacity, latency and cost per task have to be planned. That is why, for most firms, the note's compute decision is about inference, not training. Figures as reported in the case (early 2023)."}, "s3r1q4": {"a": 3, "p": 100, "w": "Cost tracks data volume and compute time. The first test is a small, curated set with a clear before-and-after measure; scale only when the gain is proven. Figures as reported in the case (6.7-billion-parameter model)."}, "s3r1q5": {"a": 1, "p": 100, "w": "Private capacity pays when large, steady workloads amortise the capital cost; public cloud suits fast exploration and firms that do not train foundation models. Colocation sits in between."}, "s3r1q6": {"a": 2, "p": 150, "w": "Training-data provenance is a legal risk you inherit. Indemnity moves part of it to the vendor and disclosure lets you judge it; watermarks and internal-only use reduce exposure but do not touch the source. Have counsel check the indemnity's limits and exclusions."}, "s3r2q1": {"a": 0, "p": 100, "w": "Inside the frontier: more tasks, faster, higher quality. Outside it: 19 points less likely to be correct. The jagged frontier is why evaluation comes before rollout."}, "s3r2q2": {"a": 2, "p": 100, "w": "The Rules are phased: the Data Protection Board from 13 Nov 2025; consent-manager registration (Rule 4) from 13 Nov 2026; the core duties (Rules 3, 5–16) from 13 May 2027. Systems designed today go live under them."}, "s3r2q3": {"a": 0, "p": 100, "w": "CERT-In's directions of 28 April 2022 require specified cyber incidents to be reported within 6 hours. The DPDP 72-hour detailed breach report starts with the core duties in May 2027."}, "s3r2q4": {"a": 2, "p": 100, "w": "Govern sets culture and accountability; Map establishes context; Measure analyses and tracks risks; Manage prioritises and acts on them."}, "s3r2q5": {"a": 3, "p": 100, "w": "Measure what the business pays for — missed defaulters, missed P1s — not the average. (Synthetic data from the faculty's teaching demo.)"}, "s3r2q6": {"a": 1, "p": 150, "w": "Its OpenAI customer story describes evaluations before deployment and a daily regression suite of sample questions — evaluation discipline, not model choice."}, "s3r3q1": {"a": 2, "p": 100, "w": "RAG keeps knowledge in your store, re-indexes tonight, cites sources and inherits access rights. Fine-tune only for fixed format, tone or jargon at volume."}, "s3r3q2": {"a": 0, "p": 100, "w": "Grounding plus explicit permission to say 'not found' — the constraint element of the six-part specification."}, "s3r3q3": {"a": 3, "p": 100, "w": "Product content is a 'generate' use case, and the error that hurts is a wrong fact — price, size, safety. A deterministic check against the master data catches it; a sample review misses most errors at this volume, and a bigger model still invents. Walmart learned this with Sparky's toy prices."}, "s3r3q4": {"a": 1, "p": 100, "w": "No baseline, no business case; no register entry, no governance. Both cost nothing and take a week."}, "s4r1q1": {"a": 1, "p": 100, "w": "Retrieval and answering only — no goal pursued through tools, nothing acted on."}, "s4r1q2": {"a": 1, "p": 100, "w": "Deterministic automation: no goal, no reasoning, no adaptation — and that is fine. Often the right tool."}, "s4r1q3": {"a": 0, "p": 100, "w": "Goal, tools, loop — an agent at L2 (acts with approval)."}, "s4r1q4": {"a": 1, "p": 100, "w": "A prediction inside a tool; the developer is the agent."}, "s4r1q5": {"a": 0, "p": 100, "w": "A bounded agent: a goal, tools (email, ticketing), and a loop over many emails."}, "s4r1q6": {"a": 0, "p": 100, "w": "The case: a goal, retail tools (catalogue, cart, scheduling) and a plan it works through."}, "s4r2q1": {"a": 2, "p": 100, "w": "Let customers state goals and have Sparky work out the details — compressing intent to fulfilment into one conversation."}, "s4r2q2": {"a": 0, "p": 100, "w": "Citations for facts, hedging when unsure, guardrails for sensitive categories, and deterministic checks for items such as baby products."}, "s4r2q3": {"a": 3, "p": 100, "w": "The model proposes, deterministic rules verify — the pattern behind the Session 4 control set."}, "s4r2q4": {"a": 1, "p": 100, "w": "Upgraded APIs and new planning logic — integration, not the model, was the hard problem, handled in the 'agent orchestration' layer."}, "s4r2q5": {"a": 2, "p": 100, "w": "It is early, internal and unaudited, and shoppers who choose an assistant may differ from those who do not. Treat it as a hypothesis: run your own A/B test against your baseline before it goes into a business case."}, "s4r2q6": {"a": 0, "p": 150, "w": "Bounded autonomy first — the trust ladder. Earn each next rung with measured outcomes, an easy undo and clear disclosure. Survey figures as cited in the case."}, "s4r3q1": {"a": 3, "p": 100, "w": "STOP → EXPLAIN → ESCALATE. An agent that quietly picks a number when facts conflict is dangerous however confident it looks."}, "s4r3q2": {"a": 1, "p": 100, "w": "Architecture beats prompting: if the agent cannot grant access, an injected instruction cannot make it."}, "s4r3q3": {"a": 2, "p": 100, "w": "Not importance — reversibility. Drafting is reversible; sending, writing to production and granting access are not."}, "s4r3q4": {"a": 0, "p": 100, "w": "Everyone tests whether it can do the job; almost nobody tests whether it knows when to stop. Start with 12 typical, 5 edge, 3 must-refuse."}, "s4r3q5": {"a": 3, "p": 100, "w": "Cost and rate limits per agent, plus a loop guard in the orchestrator — tabletop card 3."}, "s4r3q6": {"a": 1, "p": 150, "w": "A wrong payout account is hard to claw back: money can leave before anyone notices. Treat it as irreversible and add a second check before the change takes effect. Delhivery reports that its SmartAssist agent updates bank details and GSTIN in chat (Outlook Business, 2 Mar 2026); the controls behind it were not reported."}, "s4r4q1": {"a": 2, "p": 100, "w": "The unit of delegation changed from a question to a task. Because the system acts, it needs an identity, permissions, approvals and an audit trail."}, "s4r4q2": {"a": 0, "p": 100, "w": "Vague instructions and broad permissions — questions two and four of the four platform questions."}, "s4r4q3": {"a": 3, "p": 100, "w": "Moving from L1 (fewer hours) to L2–L3 is a management decision: name the redeployment in the business case."}, "s4r4q4": {"a": 1, "p": 100, "w": "Rent what is commoditising (models, compute); own what stays specific to you — data, workflow and integration. Walmart's own bet, too: Sparky ran on its proprietary product, inventory and fulfilment data."}};             // question id → { a: correct option, p: points, w: explanation }
const GROUP = {"3": {"items": {"A1": {"t": "choice", "p": [2, 0, 0]}, "A2": {"t": "choice", "p": [2, 0, 0]}, "A3": {"t": "choice", "p": [2, 0, 0]}, "A4": {"t": "choice", "p": [0, 2, 1]}, "A5": {"t": "choice", "p": [1, 2, 2]}, "A6": {"t": "choice", "p": [0, 2, 1]}, "A7": {"t": "choice", "p": [0, 2, 1]}, "A8": {"t": "choice", "p": [1, 2, 2]}, "B1": {"t": "choice", "p": [2, 0, 1, 0]}, "B2": {"t": "choice", "p": [2, 0, 0, 0]}, "B3": {"t": "choice", "p": [0, 0, 2, 0]}, "B4": {"t": "choice", "p": [0, 2, 0, 0]}, "B5": {"t": "choice", "p": [0, 0, 1, 2]}, "B6": {"t": "choice", "p": [1, 0, 2, 0]}, "C1": {"t": "numeric", "ans": 3, "tol": 0.05, "max": 3}, "C2": {"t": "choice", "p": [0, 3, 0, 0]}, "D1": {"t": "choice", "p": [2, 1, 0]}, "D2": {"t": "choice", "p": [0, 0, 2]}, "D3": {"t": "choice", "p": [0, 2, 0]}, "D4": {"t": "choice", "p": [0, 1, 2]}, "D5": {"t": "choice", "p": [0, 1, 2]}, "D6": {"t": "choice", "p": [2, 1, 0]}, "E1": {"t": "text", "min": 6, "max": 1}, "E2": {"t": "text", "min": 2, "max": 1}, "E3": {"t": "text", "min": 4, "max": 1}, "E4": {"t": "text", "min": 6, "max": 1}}}, "4": {"items": {"A1": {"t": "choice", "p": [2, 0, 0, 0]}, "A2": {"t": "choice", "p": [0, 2, 0, 0]}, "A3": {"t": "choice", "p": [0, 0, 2, 0]}, "A4": {"t": "choice", "p": [0, 0, 0, 2]}, "A5": {"t": "choice", "p": [2, 0, 0, 0]}, "A6": {"t": "choice", "p": [0, 2, 0, 0]}, "A7": {"t": "choice", "p": [0, 1, 2, 0]}, "A8": {"t": "choice", "p": [0, 0, 0, 2]}, "B1": {"t": "choice", "p": [2, 0]}, "B2": {"t": "choice", "p": [0, 2]}, "B3": {"t": "choice", "p": [2, 0]}, "B4": {"t": "choice", "p": [0, 2]}, "B5": {"t": "choice", "p": [0, 2]}, "B6": {"t": "choice", "p": [2, 0]}, "C1": {"t": "choice", "p": [0, 1, 0, 0, 0, 0, 2, 0]}, "C2": {"t": "choice", "p": [0, 0, 2, 0, 1, 0, 0, 0]}, "C3": {"t": "choice", "p": [0, 0, 0, 0, 2, 0, 0, 0]}, "C4": {"t": "choice", "p": [0, 0, 0, 2, 0, 0, 0, 0]}, "C5": {"t": "choice", "p": [2, 1, 0, 0, 0, 0, 0, 0]}, "C6": {"t": "choice", "p": [0, 0, 0, 0, 0, 2, 0, 0]}, "D1": {"t": "choice", "p": [0, 3, 0, 0]}, "D2": {"t": "choice", "p": [0, 3, 0, 0]}, "D3": {"t": "choice", "p": [2, 0, 0, 0]}, "E1": {"t": "choice", "p": [0, 2, 0, 0]}, "E2": {"t": "choice", "p": [0, 2, 0, 0]}, "E3": {"t": "choice", "p": [0, 0, 2, 0]}, "F1": {"t": "text", "min": 8, "max": 2}, "F2": {"t": "text", "min": 6, "max": 2}, "F3": {"t": "text", "min": 6, "max": 2}, "F4": {"t": "text", "min": 10, "max": 2}}}};         // per session: item id → scoring rule
const WEIGHTS = {"s3_quiz": 18, "s3_group": 12, "s4_quiz": 18, "s4_group": 12};     // marks out of 100 for the module
const SECS = 40;             // seconds per question on the pages
const TZ = "Asia/Kolkata";
const GRACE_MS = 60 * 1000;          // a round or card still counts if it arrives within a minute of closing

const HEAD = {
  Roster: ["Sl. No.", "Name", "Email", "Team"],
  Attendance: ["First sign-in (IST)", "Session", "Email", "Name", "Team", "Scribe", "On roster"],
  Rounds: ["Received (IST)", "Session", "Round", "Email", "Name", "Team", "Points", "Out of", "Answered", "Status", "Answers", "Started on device", "Finished on device", "Check"],
  Group: ["Received (IST)", "Session", "Team", "Scribe email", "Scribe name", "Points", "Out of", "Percent", "Status", "Answers"],
  Closed: ["Round or card", "When (IST)", "When (ms)", "Action"],
  Marks: ["Sl. No.", "Email", "Name", "Team", "S3 quiz %", "S3 card %", "S3 marks (/" + (WEIGHTS.s3_quiz + WEIGHTS.s3_group) + ")", "S4 quiz %", "S4 card %", "S4 marks (/" + (WEIGHTS.s4_quiz + WEIGHTS.s4_group) + ")", "Rounds counted", "Notes"],
  Manual: ["Backup code(s): paste one email's text per row, or use Module 8 → Import backups from Gmail; then Score pasted backups", "Result", "Sender (optional)", "Email date", "Gmail message id"],
};

function setup() { ensureSheets_(); refreshMarks_(); return "ready"; }

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Module 8")
    .addItem("Refresh marks", "refreshMarks")
    .addItem("Import backups from Gmail", "importBackupsFromGmail")
    .addItem("Score pasted backups", "scorePastedBackups")
    .addToUi();
}
// public names for the menu and the editor's Run list (names ending in _ are private in Apps Script)
function refreshMarks() { return refreshMarks_(); }
function scorePastedBackups() { return scoreManual_(); }
function importBackupsFromGmail() { return importGmail_(); }

function ensureSheets_() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(HEAD).forEach(function (name) {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD[name]); sh.setFrozenRows(1); }
  });
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function now_() { return new Date(); }
function ist_(d) { return Utilities.formatDate(d, TZ, "yyyy-MM-dd HH:mm:ss"); }
function rows_(name) { const v = SpreadsheetApp.getActive().getSheetByName(name).getDataRange().getValues(); return v.slice(1); }
function clean_(s, n) { return String(s == null ? "" : s).replace(/[\r\n\t]+/g, " ").slice(0, n || 200).trim(); }
function email_(s) { return clean_(s, 120).toLowerCase(); }
function deadline_(session) {   // 23:59:59 IST on the session date
  const p = SESSIONS[session].date.split("-").map(Number);
  return Date.UTC(p[0], p[1] - 1, p[2], 18, 29, 59);   // 23:59:59 IST = 18:29:59 UTC
}
function state_(id) {   // first close and first reveal since the last reopen
  const st = { closed: null, revealed: null };
  rows_("Closed").forEach(function (x) {
    if (String(x[0]) !== id) return;
    const a = String(x[3] || "close"), t = Number(x[2]);
    if (a === "reopen") { st.closed = null; st.revealed = null; }
    else if (a === "close" && !st.closed) st.closed = t;
    else if (a === "reveal") { if (!st.revealed) st.revealed = t; if (!st.closed) st.closed = t; }
  });
  return st;
}
function closedAt_(id) { return state_(id).closed; }
function mark_(id, action, when) { SpreadsheetApp.getActive().getSheetByName("Closed").appendRow([clean_(id, 10), ist_(when), when.getTime(), action]); }
function roster_() {   // email → { sl, name, team }; empty object when no roster has been pasted
  const out = {};
  rows_("Roster").forEach(function (x) { const e = email_(x[2]); if (e) out[e] = { sl: x[0], name: clean_(x[1], 80), team: Number(x[3]) || "" }; });
  return out;
}
const SEAL_FROM = "2026-11-29";   // pages built before this date did not seal their work
function fnv_(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function canon_(o) { o = o || {}; return JSON.stringify(Object.keys(o).sort().map(function (k) { return [k, o[k] === undefined ? null : o[k]]; })); }
function sealCheck_(d, round, at) {   // "" when fine; otherwise a note for the Check column
  const salt = "m8|" + String(d.session) + "|iimt-cto";
  const s = [String(d.session), round, String(d.email || "").toLowerCase(), canon_(d.answers), at, salt].join("|");
  if (d.seal) return d.seal === fnv_(s).toString(16) + "-" + fnv_(salt + s).toString(16) ? "" : "SEAL MISMATCH: code was edited after the work was done";
  return String(at || "").slice(0, 10) >= SEAL_FROM ? "no seal on a pasted code (should have one) — check" : "";
}
function shortName_(n) { const p = String(n || "").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1].charAt(0) + "." : p[0]; }

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    ensureSheets_();
    const session = String(p.session || "3");
    if (p.action === "leaderboard") return json_({ ok: true, rows: leaderboard_(session) });
    if (p.action === "count") {
      const seen = {}; rows_("Attendance").forEach(function (x) { if (String(x[1]) === session) seen[String(x[2])] = 1; });
      const ros = roster_();
      return json_({ ok: true, signedIn: Object.keys(seen).length, roster: Object.keys(ros).length });
    }
    if (p.action === "key") {   // revealing the answers also closes the round: nothing that arrives afterwards counts
      if (String(p.pin) !== FACULTY_PIN) return json_({ ok: false, error: "PIN" });
      const round = String(p.round), ids = (SESSIONS[session] || { rounds: {} }).rounds[round] || [];
      if (!ids.length) return json_({ ok: false, error: "unknown round" });
      const lock = LockService.getScriptLock(); lock.waitLock(25000);
      try { if (!state_(round).revealed) mark_(round, "reveal", now_()); } finally { lock.releaseLock(); }
      const out = {}; ids.forEach(function (q) { out[q] = { a: KEY[q].a, w: KEY[q].w }; });
      return json_({ ok: true, key: out });
    }
    if (p.action === "closed") {
      const ids = {}; rows_("Closed").forEach(function (x) { ids[String(x[0])] = 1; });
      return json_({ ok: true, closed: Object.keys(ids).filter(function (id) { return !!closedAt_(id); }), revealed: Object.keys(ids).filter(function (id) { return !!state_(id).revealed; }) });
    }
    return json_({ ok: true, service: "Module 8 marks", time: ist_(now_()) });
  } catch (err) { return json_({ ok: false, error: String(err) }); }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    ensureSheets_();
    const d = JSON.parse(e.postData.contents);
    return json_(handle_(d, now_(), false));
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally { lock.releaseLock(); }
}

function handle_(d, when, manual) {
  if (d.type === "signin") return signin_(d, when);
  if (d.type === "round") return round_(d, when, manual);
  if (d.type === "group") return group_(d, when, manual);
  if (d.type === "close" || d.type === "reopen") {
    if (String(d.pin) !== FACULTY_PIN) return { ok: false, error: "PIN" };
    const id = clean_(d.round, 10);
    if (d.type === "reopen" || !closedAt_(id)) mark_(id, d.type, when);   // closing twice does not move the close time
    return { ok: true, round: id, closed: d.type === "close" };
  }
  return { ok: false, error: "unknown type" };
}

function signin_(d, when) {
  const session = String(d.session), email = email_(d.email);
  if (!SESSIONS[session] || !email || email.indexOf("@") < 1) return { ok: false, error: "email" };
  const ros = roster_(), known = !Object.keys(ros).length || !!ros[email];
  const seen = rows_("Attendance").some(function (x) { return String(x[1]) === session && String(x[2]) === email; });
  if (!seen) SpreadsheetApp.getActive().getSheetByName("Attendance").appendRow([ist_(when), session, email, clean_(d.name, 80), Number(d.team) || "", d.scribe ? "yes" : "", known ? "yes" : "NOT ON ROSTER"]);
  return { ok: true, onRoster: known, rosterTeam: ros[email] ? ros[email].team : null };
}

function round_(d, when, manual) {
  const session = String(d.session), round = String(d.round);
  const ids = (SESSIONS[session] || { rounds: {} }).rounds[round];
  if (!ids) return { ok: false, error: "unknown round" };
  const email = email_(d.email);
  if (!email || email.indexOf("@") < 1) return { ok: false, error: "email" };
  let pts = 0, max = 0, answered = 0;
  const ans = d.answers || {};
  ids.forEach(function (q) {
    max += KEY[q].p;
    if (ans[q] !== undefined && ans[q] !== null && ans[q] !== "") { answered++; if (Number(ans[q]) === KEY[q].a) pts += KEY[q].p; }
  });
  const t = when.getTime(), st = state_(round), closed = st.closed;
  const dup = rows_("Rounds").some(function (x) { return x[2] === round && String(x[3]).toLowerCase() === email && String(x[9]).indexOf("counted") === 0; });
  // a round delayed by a dropped connection still counts (flagged) if the device finished it in time
  const t0 = Date.parse(d.startedAt), fi = Date.parse(d.finishedAt), finOk = fi && fi <= t + 120000;
  const LATE = "counted (finished in time on the device, arrived late — check)";
  let status = "counted";
  if (dup) status = "duplicate (first one counts)";
  else if (t > deadline_(session)) status = "after the deadline";
  else if (st.revealed && t > st.revealed) status = finOk && fi <= st.revealed ? LATE : "after the answers were shown";
  else if (closed && t > closed + GRACE_MS) status = finOk && fi <= closed + GRACE_MS ? LATE : "after the round closed";
  if (manual && status === "counted") status = "counted (pasted backup — check)";
  const seal = manual ? sealCheck_(d, round, d.finishedAt) : "";
  if (seal.indexOf("SEAL MISMATCH") === 0 && status.indexOf("counted") === 0) status = "not counted: seal mismatch (edit this cell to 'counted' to overrule)";
  let check = [seal, manual && manual.sender && manual.sender !== email ? "emailed from " + manual.sender : ""].filter(String).join("; ");
  if (t0 && fi && fi - t0 > (ids.length * SECS + 45) * 1000) check = (check ? check + "; " : "") + "took longer than the timers allow";
  if (t0 && fi && fi < t0) check = (check ? check + "; " : "") + "device clock inconsistent";
  SpreadsheetApp.getActive().getSheetByName("Rounds").appendRow([ist_(when), session, round, email, clean_(d.name, 80), Number(d.team) || "", pts, max, answered, status,
    JSON.stringify(ans).slice(0, 2000), clean_(d.startedAt, 40), clean_(d.finishedAt, 40), check]);
  return { ok: true, status: status, points: status.indexOf("counted") === 0 ? pts : 0, outOf: max };
}

function words_(v) { return String(v || "").toLowerCase().match(/[a-zऀ-ॿ0-9₹%]+/g) || []; }
function scoreGroup_(session, a) {
  const rules = GROUP[session].items; let pts = 0, max = 0;
  Object.keys(rules).forEach(function (id) {
    const r = rules[id], v = a[id];
    if (r.t === "choice") { max += Math.max.apply(null, r.p); if (v !== undefined && v !== null && v !== "" && r.p[Number(v)] !== undefined) pts += r.p[Number(v)]; }
    else if (r.t === "numeric") { max += r.max; const n = Number(String(v || "").replace(/[^0-9.\-]/g, "")); if (String(v || "").trim() !== "" && Math.abs(n - r.ans) <= r.tol) pts += r.max; }
    else if (r.t === "text") {
      max += r.max;
      const w = words_(v), distinct = {}; w.forEach(function (x) { distinct[x] = 1; });
      const n = Math.min(w.length, Math.round(Object.keys(distinct).length / 0.6));   // repeated filler does not count
      if (n >= r.min) pts += r.max; else if (n >= Math.ceil(r.min / 2) && r.max > 1) pts += Math.floor(r.max / 2);
    }
  });
  return { pts: pts, max: max };
}

function group_(d, when, manual) {
  const session = String(d.session);
  if (!GROUP[session]) return { ok: false, error: "unknown session" };
  const team = Number(d.team);
  if (!(team >= 1 && team <= 10)) return { ok: false, error: "team" };
  const s = scoreGroup_(session, d.answers || {});
  const t = when.getTime(), closed = closedAt_("s" + session + "card");
  let status = "counted";
  if (t > deadline_(session)) status = "after the deadline";
  else if (closed && t > closed + GRACE_MS) status = "after the cards closed";
  if (manual && status === "counted") status = "counted (pasted backup — check)";
  if (d.draft) status = "member's copy (used only if no scribe card arrives)";
  else if (manual) {
    const seal = sealCheck_(d, "card", d.sentAt), from = manual.sender && manual.sender !== email_(d.email) ? "emailed from " + manual.sender : "";
    if (seal.indexOf("SEAL MISMATCH") === 0 && status.indexOf("counted") === 0) status = "not counted: seal mismatch (edit this cell to 'counted' to overrule)";
    else if (seal || from) status += " · " + [seal, from].filter(String).join("; ");
  }
  const pct = s.max ? Math.round(s.pts / s.max * 1000) / 10 : 0;
  SpreadsheetApp.getActive().getSheetByName("Group").appendRow([ist_(when), session, team, email_(d.email), clean_(d.name, 80), s.pts, s.max, pct, status, JSON.stringify(d.answers || {}).slice(0, 5000)]);
  return { ok: true, status: status, points: s.pts, outOf: s.max, percent: pct };
}

function sessionMax_(session) {
  let m = 0; Object.keys(SESSIONS[session].rounds).forEach(function (r) { SESSIONS[session].rounds[r].forEach(function (q) { m += KEY[q].p; }); });
  return m;
}

function refreshMarks_() {
  ensureSheets_();
  const ros = roster_(), useRoster = Object.keys(ros).length > 0;
  const people = {}, notes = {};
  const note = function (e, t) { if ((notes[e] || "").split("; ").indexOf(t) < 0) notes[e] = (notes[e] ? notes[e] + "; " : "") + t; };
  const person = function (email, name, team) { return people[email] || (people[email] = { name: name, team: team, pts: { "3": 0, "4": 0 }, n: 0 }); };
  Object.keys(ros).forEach(function (e) { person(e, ros[e].name, ros[e].team); });
  rows_("Attendance").forEach(function (x) { const e = String(x[2]).toLowerCase(); if (e && !people[e]) person(e, x[3], x[4]); });
  rows_("Rounds").forEach(function (x) {
    const email = String(x[3]).toLowerCase(); if (!email) return;
    const p = person(email, x[4], x[5]);
    if (!useRoster) { p.name = x[4] || p.name; p.team = x[5] || p.team; }
    if (String(x[9]).indexOf("counted") === 0) {
      p.pts[String(x[1])] += Number(x[6]) || 0; p.n++;
      if (x[13]) note(email, x[2] + ": " + x[13]);
      if (String(x[9]).indexOf("pasted backup") > 0) note(email, "S" + x[1] + " from a pasted backup");
      else if (String(x[9]).indexOf("check") > 0) note(email, x[2] + ": " + String(x[9]).replace(/^counted \(|\)$/g, ""));
    }
    else if (String(x[9]).indexOf("after") === 0) note(email, x[2] + " " + x[9]);
  });
  // team cards: the latest card that arrived before the cards closed; if none, the first late one (flagged)
  const card = { "3": {}, "4": {} }, late = { "3": {}, "4": {} }, draft = { "3": {}, "4": {} }, scribes = { "3": {}, "4": {} };
  rows_("Group").forEach(function (x) {
    const s = String(x[1]), t = String(x[2]), pct = Number(x[6]) ? Math.round(Number(x[5]) / Number(x[6]) * 1000) / 10 : 0;
    (scribes[s][t] = scribes[s][t] || {})[String(x[3])] = 1;
    if (String(x[8]).indexOf("counted") === 0) card[s][t] = pct;
    else if (String(x[8]) === "after the cards closed" && late[s][t] === undefined) late[s][t] = pct;
    else if (String(x[8]).indexOf("member's copy") === 0) draft[s][t] = Math.max(draft[s][t] || 0, pct);
  });
  const cardFor = function (s, t, e) {
    if (card[s][t] !== undefined) { if (Object.keys(scribes[s][t]).length > 1) note(e, "S" + s + " card: more than one scribe submitted — check"); return card[s][t]; }
    if (late[s][t] !== undefined) { note(e, "S" + s + " card arrived after the cards closed — counted, check"); return late[s][t]; }
    if (draft[s][t] !== undefined) { note(e, "S" + s + " card: no scribe card arrived; a team member's copy was used — check"); return draft[s][t]; }
    return 0;
  };
  const out = Object.keys(people).sort().map(function (email) {
    const p = people[email], t = String(useRoster && ros[email] ? ros[email].team : p.team);
    if (useRoster && !ros[email]) note(email, "NOT ON ROSTER — match by hand");
    const q3 = round1_(p.pts["3"] / sessionMax_("3") * 100), q4 = round1_(p.pts["4"] / sessionMax_("4") * 100);
    const g3 = cardFor("3", t, email), g4 = cardFor("4", t, email);
    const m3 = round1_(q3 / 100 * WEIGHTS.s3_quiz + g3 / 100 * WEIGHTS.s3_group);
    const m4 = round1_(q4 / 100 * WEIGHTS.s4_quiz + g4 / 100 * WEIGHTS.s4_group);
    return [useRoster && ros[email] ? ros[email].sl : "", email, useRoster && ros[email] ? ros[email].name : p.name, t, q3, g3, m3, q4, g4, m4, p.n, notes[email] || ""];
  });
  const sh = SpreadsheetApp.getActive().getSheetByName("Marks");
  sh.clear(); sh.appendRow(HEAD.Marks); sh.setFrozenRows(1);
  if (out.length) sh.getRange(2, 1, out.length, HEAD.Marks.length).setValues(out);
  return out.length;
}
function round1_(x) { return Math.round(x * 10) / 10; }

function leaderboard_(session) {
  const tot = {}, ros = roster_(), useRoster = Object.keys(ros).length > 0;
  rows_("Rounds").forEach(function (x) {
    if (String(x[1]) !== session || String(x[9]).indexOf("counted") !== 0) return;
    const e = String(x[3]).toLowerCase(); if (useRoster && !ros[e]) return;
    const t = tot[e] || (tot[e] = { name: shortName_(useRoster ? ros[e].name : x[4]), team: useRoster ? ros[e].team : x[5], points: 0 });
    t.points += Number(x[6]) || 0;
  });
  return Object.keys(tot).map(function (e) { return tot[e]; }).sort(function (a, b) { return b.points - a.points; }).slice(0, 10);
}

function codesIn_(raw) {   // every backup code in a pasted email: tolerant of line breaks, quotes and surrounding text
  raw = String(raw || "").trim();
  if (raw.charAt(0) === "[" || raw.charAt(0) === "{") { const j = JSON.parse(raw); return Array.isArray(j) ? j : [j]; }
  const out = [], runs = raw.match(/[A-Za-z0-9+\/=\s]{120,}/g) || [];
  runs.forEach(function (r) {
    const b = r.replace(/\s+/g, "");
    if (b.length < 80) return;
    try { const j = JSON.parse(Utilities.newBlob(Utilities.base64Decode(b)).getDataAsString("UTF-8")); (Array.isArray(j) ? j : [j]).forEach(function (x) { if (x && x.type) out.push(x); }); } catch (e) {}
  });
  return out;
}
function scoreManual_() {
  ensureSheets_();
  const sh = SpreadsheetApp.getActive().getSheetByName("Manual");
  const v = sh.getDataRange().getValues();
  let n = 0;
  for (let i = 1; i < v.length; i++) {
    if (!v[i][0] || v[i][1]) continue;
    let res;
    try {
      const items = codesIn_(v[i][0]);
      if (!items.length) throw "no backup code found in this cell";
      const sender = email_(String(v[i][2] || "").replace(/^.*<|>.*$/g, ""));
      res = items.map(function (d) { const r = handle_(d, d.sentAt ? new Date(d.sentAt) : now_(), { sender: sender }); return (d.round || (d.draft ? "member card" : d.type)) + ": " + (r.status || r.error || "ok"); }).join(" · ");
      n++;
    } catch (err) { res = "could not read: " + err; }
    sh.getRange(i + 1, 2).setValue(res);
  }
  refreshMarks_();
  return n;
}
function importGmail_() {   // pulls codes from emails with "Module 8 backup" in the subject: the body and any .txt attachment
  ensureSheets_();
  const sh = SpreadsheetApp.getActive().getSheetByName("Manual");
  const seen = {}; sh.getDataRange().getValues().slice(1).forEach(function (r) { if (r[4]) seen[String(r[4])] = 1; });
  const rows = [];
  GmailApp.search('subject:"Module 8 backup"', 0, 300).forEach(function (th) {
    th.getMessages().forEach(function (m) {
      if (seen[m.getId()]) return;
      let text = m.getPlainBody() || "";
      m.getAttachments().forEach(function (a) { if (/\.txt$/i.test(a.getName())) text += "\n" + a.getDataAsString("UTF-8"); });
      if (!codesIn_(text).length) return;
      rows.push([text.slice(0, 45000), "", m.getFrom(), m.getDate(), m.getId()]);
    });
  });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 5).setValues(rows);
  const scored = scoreManual_();
  SpreadsheetApp.getActive().toast(rows.length + " new email(s) imported; " + scored + " row(s) scored. Check the Result column.", "Module 8", 8);
  return rows.length;
}
