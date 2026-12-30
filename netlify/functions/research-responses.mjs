import { createHash, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import ExcelJS from "exceljs";

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const limits = { payload: 224 * 1024, queries: 75 };

function json(data, status) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function matchesKey(value, key) {
  if (typeof value !== "string" || value.length > 512) return false;
  const digest = (secret) => createHash("sha256").update(secret).digest();
  return timingSafeEqual(digest(value), digest(key));
}

const text = (value, limit) => typeof value === "string" ? value.slice(0, limit) : "";
const oneOf = (value, allowed) => allowed.includes(value) ? value : "";
const resultIds = (list) => Array.isArray(list)
  ? list.slice(0, 12).map((result) => text(result?.id, 80)).filter(Boolean)
  : [];

function validate(data) {
  const role = oneOf(data?.role, ["parent", "coach"]);
  const activity = oneOf(data?.activity, ["cheer", "dance"]);
  const program = oneOf(data?.program, ["school", "all-star"]);
  const scenario = text(data?.scenario, 32);
  if (!uuid.test(data?.session) || !role || !activity || !program ||
      !/^(?:[PC][1-8](?:-[a-z-]+)?|free-search)$/.test(scenario) ||
      !Number.isInteger(data.attempt) || data.attempt < 1 || data.attempt > 100 ||
      !Number.isInteger(data.position) || data.position < 1 || data.position > 5 ||
      !Number.isInteger(data.revision) || data.revision < 1 || data.revision > 5000 ||
      !Array.isArray(data.queries) || data.queries.length > limits.queries) return null;

  return {
    session: data.session.toLowerCase(),
    attempt: data.attempt,
    position: data.position,
    revision: data.revision,
    role, activity, program, scenario,
    area: text(data.area, 32),
    prompt: text(data.prompt, 500),
    opening: text(data.opening, 90),
    run: oneOf(data.run, ["sample", "research"]) || "research",
    outcome: oneOf(data.outcome, ["yes", "partly", "no"]),
    advanced: data.advanced === true,
    updatedAt: new Date().toISOString(),
    queries: data.queries.map((entry) => ({
      query: text(entry?.query, 1000),
      seconds: Number.isFinite(entry?.secondsFromStart) ? entry.secondsFromStart : null,
      answer: text(entry?.shownAnswer, 2400),
      results: resultIds(entry?.shownResults),
      clicks: resultIds(entry?.clicks)
    }))
  };
}

async function createWorkbook(records) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Research responses", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = [
    ["Audience", 14], ["Scenario", 23], ["Area", 19], ["Activity", 12], ["Program", 14],
    ["Query type", 14], ["Query", 65], ["Results shown", 40], ["Results clicked", 38], ["Found what they needed?", 25],
    ["Run", 12], ["Session ID", 38], ["Attempt", 10], ["Scenario order", 15], ["Query number", 14],
    ["Seconds from start", 18], ["Opening", 26], ["Scenario prompt", 70],
    ["Answer shown", 70], ["Last saved (UTC)", 25]
  ].map(([header, width]) => ({ header, width }));

  for (const row of records) {
    const queries = row.queries.length ? row.queries : [null];
    queries.forEach((query, index) => {
      sheet.addRow([
        row.role === "parent" ? "Parent" : "Coach", row.scenario, row.area, row.activity, row.program,
        query ? (index === 0 ? "First" : "Follow-up") : "Skipped",
        query?.query, query?.results.join(", "), query?.clicks.join(", "), row.outcome,
        row.run, row.session, row.attempt, row.position, query ? index + 1 : null, query?.seconds,
        row.opening, row.prompt, query?.answer, row.updatedAt
      ]);
    });
  }
  sheet.autoFilter = { from: "A1", to: `T${Math.max(2, sheet.rowCount)}` };
  sheet.getRow(1).height = 24;
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF101F35" } };
  return workbook.xlsx.writeBuffer();
}

export default async function handle(request) {
  const key = process.env.RESEARCH_REVIEW_KEY;
  if (key?.length < 24 || !key) return json({ error: "Automatic saving is unavailable until the Netlify reviewer key is configured." }, 503);
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "Use the research preview to access this endpoint." }, 403);
  const contentType = request.headers.get("content-type") || "";
  const store = () => getStore({ name: "varsity-search-research", consistency: "strong" });

  if (contentType.startsWith("application/json")) {
    if (Number(request.headers.get("content-length")) > limits.payload) return json({ error: "Response is too large." }, 413);
    const body = await request.text();
    if (Buffer.byteLength(body) > limits.payload) return json({ error: "Response is too large." }, 413);
    let record;
    try { record = validate(JSON.parse(body)); }
    catch { return json({ error: "Invalid research response." }, 400); }
    if (!record) return json({ error: "Invalid research response." }, 400);

    const revision = String(record.revision).padStart(5, "0");
    await store().setJSON(`${record.session}/${record.attempt}/${record.position}/${revision}`, record, { onlyIfNew: true });
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }

  if (!contentType.startsWith("application/x-www-form-urlencoded")) return json({ error: "Unsupported request." }, 415);
  const credentials = new URLSearchParams(await request.text());
  if (!matchesKey(credentials.get("reviewerKey"), key)) return json({ error: "The reviewer key did not match." }, 403);

  const responses = store();
  const latest = new Map();
  const { blobs } = await responses.list();
  for (const { key: entry } of blobs) {
    const separator = entry.lastIndexOf("/");
    const rowId = entry.slice(0, separator);
    if (!latest.has(rowId) || entry > latest.get(rowId)) latest.set(rowId, entry);
  }
  const records = [];
  const entries = [...latest.values()].sort();
  for (let start = 0; start < entries.length; start += 20) {
    const batch = await Promise.all(entries.slice(start, start + 20).map((entry) => responses.get(entry, { type: "json" })));
    records.push(...batch.filter(Boolean));
  }
  const output = await createWorkbook(records);
  return new Response(output, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="Varsity_Search_Research_Responses.xlsx"',
      "Cache-Control": "no-store"
    }
  });
}
