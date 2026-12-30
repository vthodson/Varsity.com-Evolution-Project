"use strict";

const scenarios = {
  parentCompetition: {
    id: "P1", area: "competition",
    prompt: "Your athlete’s team is going to CHEERSPORT Nationals in Atlanta. Two relatives are coming just for the day, and they want to know how to plan their visit."
  },
  parentSchoolCheerCompetition: {
    id: "P1-school-cheer", area: "competition",
    prompt: "Your athlete’s school cheer team is competing at a UCA regional next month. Two relatives are coming just for the day, and they want to know how to plan their visit."
  },
  parentDanceCompetition: {
    id: "P5", area: "competition",
    prompt: "Your dancer’s school team is competing at a UDA regional. It’s your first dance competition, and another family would like to come with you. You’re figuring out what to share with them."
  },
  parentAllStarDanceCompetition: {
    id: "P5-all-star", area: "competition",
    prompt: "Your dancer’s All Star team is competing next month. It’s your first dance competition, and another family would like to come with you. You’re figuring out what to share with them."
  },
  parentCamp: {
    id: "P3", area: "camp",
    prompt: "Your athlete’s team is going to its first overnight camp. Your family has a conflict on one of the days, and you’re trying to figure out what that means for your athlete. You only have the camp name from the coach’s message."
  },
  parentUniform: {
    id: "P6", area: "uniform",
    prompt: "Your athlete lost the skirt that matches the team’s uniform. The team performs in two weeks, and you have an old photo and the team name. You’re trying to figure out what to do."
  },
  parentCheerShop: {
    id: "P4-cheer", area: "retail",
    prompt: "Your athlete needs a new pair of white cheer shoes for next weekend. Their everyday sneakers are a youth size 3, and you have about $100 to spend."
  },
  parentDanceShop: {
    id: "P4-dance", area: "retail",
    prompt: "Your dancer needs tan jazz shoes for a performance next weekend. They’re between sizes, and you’d like to stay under $75."
  },
  coachAllStarCheerCompetition: {
    id: "C1", area: "competition",
    prompt: "Your team is going to CHEERSPORT Nationals in Atlanta. You need to send one message to athletes and families so everyone knows where to be and what to do."
  },
  coachCompetition: {
    id: "C4", area: "competition",
    prompt: "You coach a newer team. You can take one trip this fall within about three hours, and you’d like to keep open the possibility of competing later in the season."
  },
  coachSchoolCamp: {
    id: "C2", area: "camp",
    prompt: "You coach a first-year middle school team near Nashville. Families can travel about two hours, your team is available in June, and most athletes are new. You’re deciding what to do this summer."
  },
  coachAllStarCamp: {
    id: "C7", area: "camp",
    prompt: "Your newer All Star athletes need more time to work on fundamentals before the season, but an overnight trip is difficult for families. You’re looking for options for your gym."
  },
  coachSchoolUniform: {
    id: "C3", area: "school-uniform",
    prompt: "You coach a high school team. You need navy uniforms for your first performance in October, but you won’t know your final roster until after tryouts. You’re figuring out how to get started."
  },
  coachAllStarUniform: {
    id: "C6", area: "all-star-uniform",
    prompt: "Your gym wants a new competition look across two squads. One squad already has matching pieces you’d like to reuse, and you have new athletes to fit before your first competition in November."
  },
  coachCheerShop: {
    id: "C8-cheer", area: "retail",
    prompt: "You told families to buy the same white cheer shoe before the first performance. Some athletes wear youth sizes and some wear adult sizes. Families will place their own orders, and you want something you can send them."
  },
  coachDanceShop: {
    id: "C8-dance", area: "retail",
    prompt: "You told families to buy the same tan jazz shoe before the first performance. Some athletes wear youth sizes and some wear adult sizes. Families will place their own orders, and you want something you can send them."
  }
};

function chooseTasks({ role, program, sport }) {
  let assignments;
  if (role === "parent") {
    const competition = sport === "dance"
      ? (program === "school" ? scenarios.parentDanceCompetition : scenarios.parentAllStarDanceCompetition)
      : (program === "school" ? scenarios.parentSchoolCheerCompetition : scenarios.parentCompetition);
    assignments = [
      competition,
      scenarios.parentCamp,
      scenarios.parentUniform,
      sport === "dance" ? scenarios.parentDanceShop : scenarios.parentCheerShop
    ];
  } else {
    assignments = [
      program === "all-star" && sport === "cheer" ? scenarios.coachAllStarCheerCompetition : scenarios.coachCompetition,
      program === "all-star" ? scenarios.coachAllStarCamp : scenarios.coachSchoolCamp,
      program === "all-star" ? scenarios.coachAllStarUniform : scenarios.coachSchoolUniform,
      sport === "dance" ? scenarios.coachDanceShop : scenarios.coachCheerShop
    ];
  }

  const requestedStart = parameters.get("first");
  const start = { competition: 0, camp: 1, uniform: 2, retail: 3 };
  const offset = Object.hasOwn(start, requestedStart) ? start[requestedStart] : 0;
  return [...assignments.slice(offset), ...assignments.slice(0, offset)];
}

const byId = (id) => document.getElementById(id);
const parameters = new URLSearchParams(window.location.search);
const searchInput = byId("search-input");
const answer = byId("answer");
const resultsWrap = byId("results-wrap");
const results = byId("results");
const outcome = byId("outcome");
const nextTask = byId("next-task");
const saveStatus = byId("save-status");
const retrySave = byId("retry-save");
const pending = new Map();
const researchEndpoint = "/.netlify/functions/research-responses";
let flushing = false;
const roleFields = ["role", "sport", "program"];
const opening = parameters.get("opening") === "looking" ? "What are you looking for?" : "How can we help?";
const session = {
  id: window.crypto.randomUUID(),
  startedAt: new Date().toISOString(),
  run: parameters.get("sample") === "1" ? "sample" : "research",
  opening,
  attempts: []
};

let attempt;
let taskIndex;
let taskLog;
let context;
let freeSearch;

for (const key of roleFields) {
  const input = byId(key);
  const requested = parameters.get(key);
  if (Array.from(input.options).some((option) => option.value === requested)) input.value = requested;
}

function resetSearch() {
  context = {};
  searchInput.value = "";
  searchInput.setCustomValidity("");
  searchInput.placeholder = "Ask a question or tell us what you need";
  byId("search-label").textContent = "Search Varsity.com";
  answer.hidden = true;
  resultsWrap.hidden = true;
  results.replaceChildren();
  byId("history").hidden = true;
  byId("queries").replaceChildren();
  outcome.hidden = true;
  for (const choice of outcome.querySelectorAll("input")) choice.checked = false;
}

function showTask() {
  const scenario = freeSearch
    ? { id: "free-search", area: "open-ended", prompt: "Think of something you actually need. Search for it the way you would on Varsity.com." }
    : attempt.tasks[taskIndex];
  taskLog = { ...scenario, queries: [], outcome: null, advanced: false, revision: 0 };
  attempt.situations.push(taskLog);
  resetSearch();
  byId("task-title").textContent = freeSearch ? "Try your own search" : `Situation ${taskIndex + 1} of ${attempt.tasks.length}`;
  byId("task-text").textContent = scenario.prompt;
  nextTask.hidden = freeSearch;
  nextTask.textContent = freeSearch ? "" : "Skip situation";
}

function startAttempt() {
  const participant = Object.fromEntries(roleFields.map((key) => [key, byId(key).value]));
  attempt = { participant, tasks: chooseTasks(participant), situations: [] };
  session.attempts.push(attempt);
  taskIndex = 0;
  freeSearch = false;
  showTask();
}

function queueSave() {
  const position = taskIndex + 1;
  const attemptNumber = session.attempts.length;
  const key = `${attemptNumber}/${position}`;
  const record = {
    session: session.id,
    attempt: attemptNumber,
    position,
    revision: ++taskLog.revision,
    role: attempt.participant.role,
    activity: attempt.participant.sport,
    program: attempt.participant.program,
    scenario: taskLog.id,
    area: taskLog.area,
    prompt: taskLog.prompt,
    opening: session.opening,
    run: session.run,
    queries: taskLog.queries,
    outcome: taskLog.outcome,
    advanced: taskLog.advanced
  };
  pending.set(key, JSON.stringify(record));
  void flushSaves();
}

async function flushSaves() {
  if (flushing || !pending.size) return;
  flushing = true;
  retrySave.hidden = true;
  saveStatus.textContent = "Saving response…";
  try {
    for (const [key, body] of pending) {
      const response = await fetch(researchEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: new TextEncoder().encode(body).length < 60000
      });
      if (response.status !== 204) {
        const info = await response.json().catch(() => ({}));
        throw Error(info.error || "Couldn’t save the response.");
      }
      if (pending.get(key) === body) pending.delete(key);
    }
  } catch (error) {
    saveStatus.textContent = error.message || "Couldn’t save the response.";
    retrySave.hidden = false;
  } finally {
    flushing = false;
  }
  if (!pending.size) {
    saveStatus.textContent = "Response saved.";
  } else if (retrySave.hidden) {
    void flushSaves();
  }
}

retrySave.addEventListener("click", flushSaves);
window.addEventListener("online", flushSaves);
window.addEventListener("pagehide", () => {
  for (const body of pending.values()) {
    const payload = new Blob([body], { type: "application/json" });
    if (payload.size < 60000) navigator.sendBeacon(researchEndpoint, payload);
  }
});

function createResult(result, turn) {
  const card = document.createElement("article");
  card.className = "result-card";
  const category = document.createElement("p");
  category.className = "type";
  category.textContent = result.category;
  const heading = document.createElement("h3");
  const link = document.createElement("a");
  link.href = result.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = result.title;
  function recordClick() {
    turn.clicks.push({ id: result.id, url: result.url });
    queueSave();
  }
  link.addEventListener("click", recordClick);
  link.addEventListener("auxclick", (event) => {
    if (event.button === 1) recordClick();
  });
  heading.append(link);
  const detail = document.createElement("p");
  detail.textContent = result.description;
  card.append(category, heading, detail);
  return card;
}

byId("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const raw = searchInput.value;
  if (!raw.trim()) {
    searchInput.setCustomValidity("Enter a search question.");
    searchInput.reportValidity();
    return;
  }

  const match = VarsitySearch.search(raw, context);
  context = match.context;
  const turn = {
    query: raw,
    secondsFromStart: Math.round((Date.now() - Date.parse(session.startedAt)) / 1000),
    shownAnswer: match.summary,
    shownResults: match.results.map(({ id, url }) => ({ id, url })),
    clicks: []
  };
  taskLog.queries.push(turn);
  queueSave();
  byId("last-query").textContent = raw;
  byId("answer-text").textContent = match.summary;
  answer.hidden = false;
  results.replaceChildren(...match.results.map((result) => createResult(result, turn)));
  resultsWrap.hidden = !match.results.length;
  const historyItem = document.createElement("li");
  historyItem.textContent = raw;
  byId("queries").append(historyItem);
  byId("history").hidden = taskLog.queries.length < 2;
  outcome.hidden = false;
  if (!freeSearch) nextTask.textContent = taskIndex + 1 === attempt.tasks.length ? "Try your own search" : "Next situation";
  searchInput.value = "";
  searchInput.placeholder = "Ask a follow-up or try another search";
  byId("search-label").textContent = "Search or ask a follow-up";
  byId("answer-title").focus();
});

searchInput.addEventListener("input", () => searchInput.setCustomValidity(""));
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    byId("search-form").requestSubmit();
  }
});
outcome.addEventListener("change", (event) => {
  if (event.target.name === "outcome") {
    taskLog.outcome = event.target.value;
    queueSave();
  }
});

nextTask.addEventListener("click", () => {
  taskLog.advanced = true;
  queueSave();
  taskIndex++;
  freeSearch = taskIndex >= attempt.tasks.length;
  showTask();
  byId("task-title").focus();
});

byId("apply-settings").addEventListener("click", () => {
  startAttempt();
  byId("task-title").focus();
});

byId("search-title").textContent = opening;
startAttempt();
