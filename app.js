// ============================================================
// NextUp Routine Clock v3 - app.js
// ============================================================

// ---------- DEFAULT SCHEDULES ----------

const DEFAULT_SCHEDULE = {
  mon_fri: {
    day: [
      { label: "Wake Up",     start: "07:00", end: "07:30", color: "#A8BED4", icon: "\u23F0" },
      { label: "Get Ready",   start: "07:30", end: "08:00", color: "#E0D5CB", icon: "\uD83D\uDC55" },
      { label: "Leave School",start: "08:00", end: "08:30", color: "#C5D4C9", icon: "\uD83D\uDE97" },
      { label: "School",      start: "08:30", end: "09:06", color: "#B5C9D4", icon: "\uD83C\uDFEB" },
      { label: "School",      start: "09:06", end: "15:15", color: "#B5C9D4", icon: "\uD83C\uDFEB" },
      { label: "Arrive Home", start: "15:15", end: "15:45", color: "#C5D4C5", icon: "\uD83C\uDFE0" },
      { label: "Snack",       start: "15:45", end: "16:15", color: "#E8E0D0", icon: "\uD83C\uDF4E" },
      { label: "Play Time",   start: "16:15", end: "17:00", color: "#D0D8C5", icon: "\uD83E\uDE80" },
      { label: "Mom Home",    start: "17:00", end: "17:30", color: "#C9BED4", icon: "\uD83D\uDC69\u200D\uD83D\uDC66" },
      { label: "Make Dinner", start: "17:30", end: "18:00", color: "#E0D0BF", icon: "\uD83D\uDC69\u200D\uD83C\uDF73" },
      { label: "Eat Dinner",  start: "18:00", end: "18:30", color: "#D8C9B8", icon: "\uD83C\uDF7D\uFE0F" },
      { label: "Bath Time",   start: "18:30", end: "19:00", color: "#B8D4D8", icon: "\uD83D\uDEC1" }
    ],
    night: [
      { label: "Screen Time", start: "19:00", end: "20:00", color: "#8B7E99", icon: "\uD83D\uDCFA" },
      { label: "Wind Down",   start: "20:00", end: "21:00", color: "#736680", icon: "\uD83D\uDCD6" },
      { label: "Lights Out",  start: "21:00", end: "21:15", color: "#5C5266", icon: "\uD83D\uDECC" },
      { label: "Sleeping",    start: "21:15", end: "07:00", color: "#4A3F52", icon: "\uD83C\uDF19" }
    ]
  },
  weekend: {
    day: [
      { label: "Wake Up",     start: "08:00", end: "08:30", color: "#A8BED4", icon: "\u23F0" },
      { label: "Breakfast",   start: "08:30", end: "09:30", color: "#E8CFC0", icon: "\uD83E\uDD5E" },
      { label: "Play Time",   start: "09:30", end: "12:30", color: "#D0D8C5", icon: "\uD83E\uDDF8" },
      { label: "Lunch",       start: "12:30", end: "13:30", color: "#D8C9B8", icon: "\uD83E\uDD6A" },
      { label: "Play Time",   start: "13:30", end: "17:00", color: "#D0D8C5", icon: "\uD83E\uDDF8" },
      { label: "Make Dinner", start: "17:00", end: "18:00", color: "#E8CFD8", icon: "\uD83D\uDC69\u200D\uD83C\uDF73" },
      { label: "Eat Dinner",  start: "18:00", end: "18:30", color: "#D8C9B8", icon: "\uD83C\uDF7D\uFE0F" },
      { label: "Bath Time",   start: "18:30", end: "19:00", color: "#B8D4D8", icon: "\uD83D\uDEC1" },
      { label: "Screen Time", start: "19:00", end: "20:00", color: "#8B7E99", icon: "\uD83D\uDCFA" }
    ],
    night: [
      { label: "Sleep", start: "20:00", end: "08:00", color: "#4A3F52", icon: "\uD83C\uDF19" }
    ]
  }
};

const DEFAULT_FOCUS_SCHEDULE = {
  startTime: "14:00",
  tasks: [
    { label: "Greeting",      start: 0,  end: 5,  color: "#A8BED4", icon: "\uD83D\uDC4B" },
    { label: "Table Work",    start: 5,  end: 20, color: "#E0D5CB", icon: "\uD83D\uDCDD" },
    { label: "Sensory Break", start: 20, end: 30, color: "#C5D4C9", icon: "\uD83E\uDDF8" },
    { label: "Table Work",    start: 30, end: 45, color: "#B5C9D4", icon: "\uD83D\uDCDD" },
    { label: "Free Choice",   start: 45, end: 55, color: "#D0D8C5", icon: "\uD83C\uDFA8" },
    { label: "Goodbye",       start: 55, end: 60, color: "#B8D4D8", icon: "\uD83D\uDC4B" }
  ]
};

// ---------- LOAD SAVED DATA ----------

let scheduleData;
try {
  const raw = localStorage.getItem("routineClockSchedule");
  scheduleData = raw ? JSON.parse(raw) : DEFAULT_SCHEDULE;
} catch (e) {
  console.error("Error reading schedule:", e);
  scheduleData = DEFAULT_SCHEDULE;
}

let focusScheduleData;
try {
  const rawFocus = localStorage.getItem("routineClockFocusSchedule");
  focusScheduleData = rawFocus ? JSON.parse(rawFocus) : DEFAULT_FOCUS_SCHEDULE;
} catch (e) {
  console.error("Error reading focus schedule:", e);
  focusScheduleData = DEFAULT_FOCUS_SCHEDULE;
}

// ---------- STATE ----------

const STYLES = ["pictures", "numbers", "words", "frame"];
let displayStyle = "pictures";
try { displayStyle = localStorage.getItem("routineClockStyle") || "pictures"; } catch (e) {}
if (STYLES.indexOf(displayStyle) === -1) displayStyle = "pictures";

let clockMode = "12hr";
let focusSessionActive = false;
let focusCurrentIdx = -1;
let focusTransitionWarningShown = false;
let currentMode = "";
let currentActivityIndex = -1;
let transitionWarningShown = false;
let audioContext = null;

const sectorsGroup = document.getElementById("sectors");
const activityLabel = document.getElementById("current-activity");

// ---------- VOICE ----------

let selectedVoice = null;
let voicesLoaded = false;

function loadVoices() {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    voicesLoaded = true;
    // A voice picked on the Parent Setup page wins. If it is missing, fall back to automatic.
    let savedName = "";
    try { savedName = localStorage.getItem("routineClockVoice") || ""; } catch (e) {}
    selectedVoice =
      (savedName && voices.find(v => v.name === savedName)) ||
      voices.find(v => v.name.includes("Sonia")) ||
      voices.find(v => v.name.includes("Samantha")) ||
      voices.find(v => v.name.includes("Victoria")) ||
      voices.find(v => v.name.includes("Google") && v.name.includes("Female")) ||
      voices.find(v => v.name.includes("Wavenet")) ||
      voices.find(v => v.name.toLowerCase().includes("female")) ||
      voices.find(v => v.lang.startsWith("en") &&
        !v.name.includes("David") &&
        !v.name.includes("Mark") &&
        !v.name.includes("George")) ||
      voices[voices.length - 1];
    console.log("Voice:", selectedVoice?.name);
  }
}

window.speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  if (!voicesLoaded) loadVoices();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.85;
  utterance.pitch = 1.0;
  if (selectedVoice) utterance.voice = selectedVoice;
  window.speechSynthesis.speak(utterance);
}

// ---------- 12-HOUR HELPERS ----------

function getAngles(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  return (h % 12) * 30 + m * 0.5;
}

function createSector(startAngle, endAngle, color, isCurrent) {
  const startRad = ((startAngle - 90) * Math.PI) / 180;
  const endRad = ((endAngle - 90) * Math.PI) / 180;
  const r = 98, cx = 100, cy = 100;

  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);

  let diff = endAngle - startAngle;
  if (diff < 0) diff += 360;

  const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${diff > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  path.setAttribute("fill", color);
  path.setAttribute("opacity", isCurrent ? "0.92" : "0.55");
  path.setAttribute("class", isCurrent ? "current-activity" : "");
  return path;
}

function createIcon(startAngle, endAngle, iconChar, isCurrent, label, photo) {
  if (!iconChar && !photo) return null;

  let diff = endAngle - startAngle;
  if (diff < 0) diff += 360;
  const midAngle = startAngle + diff / 2;
  const midRad = ((midAngle - 90) * Math.PI) / 180;

  const r = iconRadius(isCurrent);
  const cx = 100, cy = 100;
  const x = cx + r * Math.cos(midRad);
  const y = cy + r * Math.sin(midRad);

  // If there's a photo, render a circular image instead of emoji
  if (photo && photo.startsWith("data:")) {
    const imgSize = isCurrent ? 24 : 18;
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("data-label", label || "");

    // Circular clip path with unique ID
    const clipId = "clip-" + Math.random().toString(36).substr(2, 6);
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    const clipPath = document.createElementNS("http://www.w3.org/2000/svg", "clipPath");
    clipPath.setAttribute("id", clipId);
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", x);
    circle.setAttribute("cy", y);
    circle.setAttribute("r", imgSize / 2);
    clipPath.appendChild(circle);
    defs.appendChild(clipPath);
    group.appendChild(defs);

    // White circle background (border effect)
    const bg = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    bg.setAttribute("cx", x);
    bg.setAttribute("cy", y);
    bg.setAttribute("r", imgSize / 2 + 1);
    bg.setAttribute("fill", "#fff");
    group.appendChild(bg);

    // The image
    const img = document.createElementNS("http://www.w3.org/2000/svg", "image");
    img.setAttribute("x", x - imgSize / 2);
    img.setAttribute("y", y - imgSize / 2);
    img.setAttribute("width", imgSize);
    img.setAttribute("height", imgSize);
    img.setAttributeNS("http://www.w3.org/1999/xlink", "href", photo);
    img.setAttribute("clip-path", "url(#" + clipId + ")");
    group.appendChild(img);

    if (isCurrent) group.setAttribute("class", "current-icon");
    return group;
  }

  // Default: emoji text
  const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
  text.setAttribute("x", x);
  text.setAttribute("y", y);
  text.setAttribute("text-anchor", "middle");
  text.setAttribute("dominant-baseline", "central");
  text.setAttribute("font-size", isCurrent ? "16" : "13");
  text.setAttribute("class", isCurrent ? "current-icon" : "");
  text.setAttribute("data-label", label || "");
  text.textContent = iconChar;
  return text;
}

function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

function getCurrentActivity(tasks, currentMinutes) {
  for (let i = 0; i < tasks.length; i++) {
    const startMin = timeToMinutes(tasks[i].start);
    const endMin = timeToMinutes(tasks[i].end);
    if (endMin < startMin) {
      if (currentMinutes >= startMin || currentMinutes < endMin) return i;
    } else {
      if (currentMinutes >= startMin && currentMinutes < endMin) return i;
    }
  }
  return -1;
}

// ---------- FOCUS MODE HELPERS ----------

function getFocusAngle(minuteOffset) {
  return (minuteOffset / 60) * 360;
}

function createFocusSector(startMin, endMin, color, isCurrent) {
  const startAngle = getFocusAngle(startMin);
  const endAngle = getFocusAngle(endMin);
  const startRad = ((startAngle - 90) * Math.PI) / 180;
  const endRad = ((endAngle - 90) * Math.PI) / 180;
  const r = 98, cx = 100, cy = 100;

  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);

  let diff = endAngle - startAngle;
  if (diff <= 0) diff += 360;

  const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${diff > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  path.setAttribute("fill", color);
  path.setAttribute("opacity", isCurrent ? "0.92" : "0.55");
  path.setAttribute("class", isCurrent ? "current-activity" : "");
  return path;
}

function createFocusIcon(startMin, endMin, iconChar, isCurrent, label, photo) {
  if (!iconChar && !photo) return null;

  let diff = endMin - startMin;
  if (diff <= 0) diff += 60;
  const midMin = startMin + diff / 2;
  const midAngle = getFocusAngle(midMin);
  const midRad = ((midAngle - 90) * Math.PI) / 180;

  const r = iconRadius(isCurrent);
  const cx = 100, cy = 100;
  const x = cx + r * Math.cos(midRad);
  const y = cy + r * Math.sin(midRad);

  // If there's a photo, render circular image
  if (photo && photo.startsWith("data:")) {
    const imgSize = isCurrent ? 24 : 18;
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("data-label", label || "");

    const clipId = "fclip-" + Math.random().toString(36).substr(2, 6);
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    const clipPath = document.createElementNS("http://www.w3.org/2000/svg", "clipPath");
    clipPath.setAttribute("id", clipId);
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", x);
    circle.setAttribute("cy", y);
    circle.setAttribute("r", imgSize / 2);
    clipPath.appendChild(circle);
    defs.appendChild(clipPath);
    group.appendChild(defs);

    const bg = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    bg.setAttribute("cx", x);
    bg.setAttribute("cy", y);
    bg.setAttribute("r", imgSize / 2 + 1);
    bg.setAttribute("fill", "#fff");
    group.appendChild(bg);

    const img = document.createElementNS("http://www.w3.org/2000/svg", "image");
    img.setAttribute("x", x - imgSize / 2);
    img.setAttribute("y", y - imgSize / 2);
    img.setAttribute("width", imgSize);
    img.setAttribute("height", imgSize);
    img.setAttributeNS("http://www.w3.org/1999/xlink", "href", photo);
    img.setAttribute("clip-path", "url(#" + clipId + ")");
    group.appendChild(img);

    if (isCurrent) group.setAttribute("class", "current-icon");
    return group;
  }

  const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
  text.setAttribute("x", x);
  text.setAttribute("y", y);
  text.setAttribute("text-anchor", "middle");
  text.setAttribute("dominant-baseline", "central");
  text.setAttribute("font-size", isCurrent ? "16" : "13");
  text.setAttribute("class", isCurrent ? "current-icon" : "");
  text.setAttribute("data-label", label || "");
  text.textContent = iconChar;
  return text;
}

function getCurrentFocusActivity(tasks, minutesIntoSession) {
  for (let i = 0; i < tasks.length; i++) {
    if (minutesIntoSession >= tasks[i].start && minutesIntoSession < tasks[i].end) return i;
  }
  return -1;
}

function drawFocusSectors(tasks, currentIdx) {
  sectorsGroup.innerHTML = "";
  sectorsGroup.dataset.owner = "focus";
  tasks.forEach((task, idx) => {
    const isCurrent = idx === currentIdx;
    sectorsGroup.appendChild(createFocusSector(task.start, task.end, task.color, isCurrent));
    let mark;
    if (displayStyle === "words") {
      let sd = getFocusAngle(task.start), ed = getFocusAngle(task.end);
      if (ed <= sd) ed += 360;
      mark = createWordLabel(sd, ed, task.label, isCurrent, task.color);
    } else {
      mark = createFocusIcon(task.start, task.end, task.icon, isCurrent, task.label, task.photo);
    }
    if (mark) sectorsGroup.appendChild(mark);
  });
}

// ---------- TAP-AND-HOLD TOOLTIP ----------

// ---------- FOCUS MODE UPDATE ----------

function updateFocusClock() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();

  const [startH, startM] = focusScheduleData.startTime.split(":").map(Number);
  const sessionStartMinutes = startH * 60 + startM;
  const currentMinutes = h * 60 + m;
  const minutesIntoSession = currentMinutes - sessionStartMinutes;

  const tasks = focusScheduleData.tasks;

  if (!focusSessionActive) {
    drawFocusSectors(tasks, -1);
    document.getElementById("hour-hand").style.display = "none";
    document.getElementById("minute-hand").style.display = "none";
    document.getElementById("second-hand").style.display = "none";

    if (activityLabel) {
      activityLabel.innerHTML =
        '<div class="now-label">Session not started</div>' +
        '<div class="next-label">Tap Start when ready</div>';
    }
    return;
  }

  // Session over
  if (minutesIntoSession >= 60) {
    focusSessionActive = false;
    if (activityLabel) {
      activityLabel.innerHTML =
        '<div class="now-label">Session complete!</div>' +
        '<div class="next-label">Great job!</div>';
    }
    speak("Session complete! Great job!");

    const btn = document.getElementById("focus-start-stop");
    if (btn) {
      btn.textContent = "Start Session";
      btn.className = "btn btn-start";
    }
    const status = document.getElementById("focus-status");
    if (status) status.textContent = "Session finished. Tap Start for a new one.";
    return;
  }

  // Before start time
  if (minutesIntoSession < 0) {
    drawFocusSectors(tasks, -1);
    document.getElementById("hour-hand").style.display = "none";
    document.getElementById("minute-hand").style.display = "none";
    document.getElementById("second-hand").style.display = "none";

    if (activityLabel) {
      activityLabel.innerHTML =
        '<div class="now-label">Waiting to start...</div>' +
        '<div class="next-label">Session begins at ' + focusScheduleData.startTime + '</div>';
    }
    return;
  }

  // In session
  const exactMinutes = minutesIntoSession + (s / 60);
  const currentIdx = getCurrentFocusActivity(tasks, minutesIntoSession);

  if (currentIdx !== focusCurrentIdx) {
    if (currentIdx >= 0 && currentIdx < tasks.length) {
      speak("It's time for " + tasks[currentIdx].label + ".");
    }
    focusCurrentIdx = currentIdx;
    focusTransitionWarningShown = false;
    drawFocusSectors(tasks, currentIdx);
  }

  // Transition warning (2 min before end)
  if (currentIdx >= 0 && currentIdx < tasks.length) {
    const minutesLeft = tasks[currentIdx].end - minutesIntoSession;
    if (minutesLeft <= 2 && minutesLeft > 0 && !focusTransitionWarningShown) {
      focusTransitionWarningShown = true;
      document.body.classList.add("transition-warning");
      setTimeout(() => document.body.classList.remove("transition-warning"), 3000);
      speak(tasks[currentIdx].label + " is ending soon.");
    }
  }

  // Move focus hand (hour hand repurposed as minute hand for the hour)
  const handDeg = (exactMinutes / 60) * 360;
  document.getElementById("hour-hand").style.display = "";
  document.getElementById("hour-hand").setAttribute("transform", "rotate(" + handDeg + ", 100, 100)");
  document.getElementById("minute-hand").style.display = "none";
  document.getElementById("second-hand").style.display = "none";

  // Labels
  if (activityLabel && currentIdx >= 0 && currentIdx < tasks.length) {
    const nextIdx = (currentIdx + 1) % tasks.length;
    const remaining = Math.ceil(tasks[currentIdx].end - exactMinutes);
    activityLabel.innerHTML =
      '<div class="now-label">Now: ' + tasks[currentIdx].label + ' (' + remaining + ' min left)</div>' +
      '<div class="next-label">Next: ' + (tasks[nextIdx] ? tasks[nextIdx].label : "Done!") + '</div>';
  } else if (activityLabel) {
    activityLabel.innerHTML =
      '<div class="now-label">Focus Session</div>' +
      '<div class="next-label">' + Math.ceil(60 - exactMinutes) + ' minutes remaining</div>';
  }
}

// ---------- ROLLING 12-HOUR WINDOW ----------
// The face always shows the next 12 hours. A wedge stays on the face until its
// scheduled end time. When the hand passes the end, that wedge fades out and the
// activity scheduled for the same spot 12 hours later fades in.

const WINDOW_MIN = 720;          // 12 hours, in minutes
const LATER_HOURS = 6;           // wedges starting more than this far ahead look softer
const FADE_MS = 700;             // fade in / fade out time

const renderedWedges = new Map(); // key -> <g> element currently on the face

// Turn "minutes since today's midnight" into an angle on a 12-hour face
function minToDeg(t) {
  return (((t % WINDOW_MIN) + WINDOW_MIN) % WINDOW_MIN) * 0.5;
}

// Build one list of every activity from yesterday, today and tomorrow.
// Times are minutes from TODAY's midnight (yesterday is negative, tomorrow is 1440+).
function buildTimeline(now) {
  const items = [];
  for (let off = -1; off <= 1; off++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + off);
    const dow = d.getDay();
    const type = (dow === 0 || dow === 6) ? "weekend" : "mon_fri";
    const sched = scheduleData[type];
    if (!sched) continue;
    ["day", "night"].forEach(part => {
      (sched[part] || []).forEach(task => {
        const s = timeToMinutes(task.start);
        let e = timeToMinutes(task.end);
        if (e <= s) e += 1440;            // wraps past midnight (like Sleeping)
        items.push({ task: task, start: s + off * 1440, end: e + off * 1440 });
      });
    });
  }
  items.sort((a, b) => a.start - b.start);
  // If two activities overlap, the one that starts later wins
  for (let i = 0; i < items.length - 1; i++) {
    if (items[i].end > items[i + 1].start) items[i].end = items[i + 1].start;
  }
  return items.filter(it => it.end > it.start);
}

// The calm wedge shown when nothing is scheduled
const FREE_TIME = { label: "Free Time", color: "#E8E2D2", icon: "\uD83C\uDF88" };

// Work out what belongs on the face right now
function getRollingView(now) {
  const nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const timeline = buildTimeline(now);

  const real = timeline.find(it => nowMin >= it.start && nowMin < it.end) || null;

  // The window starts where the current wedge starts, so the whole current wedge stays visible.
  // If we are in a gap, it starts where the last activity ended.
  let winStart = nowMin;
  if (real) {
    winStart = real.start;
  } else {
    const prev = timeline.filter(it => it.end <= nowMin).pop();
    if (prev) winStart = Math.max(prev.end, nowMin - WINDOW_MIN + 1);
  }
  const winEnd = winStart + WINDOW_MIN;

  const visible = [];
  timeline.forEach(it => {
    if (it.end <= winStart || it.start >= winEnd) return;
    visible.push({
      task: it.task,
      cs: Math.max(it.start, winStart),   // clipped start
      ce: Math.min(it.end, winEnd),       // clipped end
      isCurrent: it === real,
      isLater: it.start - nowMin > LATER_HOURS * 60
    });
  });

  // Fill every empty stretch with a calm Free Time wedge
  const gaps = [];
  let cursor = winStart;
  visible.forEach(v => {
    if (v.cs > cursor) gaps.push({ cs: cursor, ce: v.cs });
    cursor = Math.max(cursor, v.ce);
  });
  if (cursor < winEnd) gaps.push({ cs: cursor, ce: winEnd });
  gaps.forEach(g => {
    visible.push({
      task: FREE_TIME,
      cs: g.cs,
      ce: g.ce,
      isCurrent: nowMin >= g.cs && nowMin < g.ce,
      isLater: g.cs - nowMin > LATER_HOURS * 60
    });
  });
  visible.sort((a, b) => a.cs - b.cs);

  const curView = visible.find(v => v.isCurrent) || null;
  const current = curView ? { task: curView.task, start: curView.cs, end: curView.ce } : null;
  const nextView = curView ? visible[visible.indexOf(curView) + 1] : null;
  const next = nextView ? { task: nextView.task, start: nextView.cs, end: nextView.ce } : null;

  return { nowMin, timeline, current, next, visible };
}

// Make the group of shapes (wedge + icon) for one visible activity
function buildWedge(v) {
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("class", "wedge");
  g.style.transition = "opacity " + FADE_MS + "ms ease";

  let startDeg = minToDeg(v.cs);
  let endDeg = minToDeg(v.ce);
  if (endDeg <= startDeg) endDeg += 360;
  if (endDeg - startDeg >= 360) endDeg = startDeg + 359.99;

  const path = createSector(startDeg, endDeg, v.task.color, v.isCurrent);
  if (!v.isCurrent && v.isLater) path.setAttribute("opacity", "0.4");
  g.appendChild(path);

  const mark = displayStyle === "words"
    ? createWordLabel(startDeg, endDeg, v.task.label, v.isCurrent, v.task.color)
    : createIcon(startDeg, endDeg, v.task.icon, v.isCurrent, v.task.label, v.task.photo);
  if (mark) g.appendChild(mark);
  return g;
}

// Add new wedges, remove old ones, leave the rest alone
function syncWedges(visible) {
  const wanted = new Map();
  visible.forEach(v => {
    const key = [v.task.label, v.cs, v.ce, v.isCurrent ? "now" : "next", v.isLater ? "later" : "soon"].join("|");
    wanted.set(key, v);
  });

  // Fade out wedges that are no longer wanted
  renderedWedges.forEach((el, key) => {
    if (!wanted.has(key)) {
      el.style.opacity = "0";
      setTimeout(() => el.remove(), FADE_MS);
      renderedWedges.delete(key);
    }
  });

  // Fade in wedges that are new
  wanted.forEach((v, key) => {
    if (renderedWedges.has(key)) return;
    const g = buildWedge(v);
    g.style.opacity = "0";
    sectorsGroup.appendChild(g);
    renderedWedges.set(key, g);
    requestAnimationFrame(() => requestAnimationFrame(() => { g.style.opacity = "1"; }));
  });
}

// ---------- 12-HOUR UPDATE ----------

function update12HourClock() {
  const now = new Date();
  applyTheme(now.getHours());

  // If the focus clock drew on the face, wipe it and start fresh
  if (sectorsGroup.dataset.owner !== "rolling") {
    sectorsGroup.innerHTML = "";
    renderedWedges.clear();
    sectorsGroup.dataset.owner = "rolling";
  }

  const view = getRollingView(now);
  const current = view.current;
  const next = view.next;

  // Redraw only the wedges that changed
  syncWedges(view.visible);

  // Speak when the activity changes
  const currentKey = current ? current.task.label + "|" + current.start : "";
  if (currentKey !== currentActivityIndex) {
    if (current && currentActivityIndex !== -1) {
      speak("It's time for " + current.task.label + ".");
    }
    currentActivityIndex = currentKey;
    transitionWarningShown = false;
  }

  // Transition warning (5 min before the end)
  if (current) {
    const minutesLeft = current.end - view.nowMin;
    if (minutesLeft <= 5 && minutesLeft > 0 && !transitionWarningShown) {
      transitionWarningShown = true;
      document.body.classList.add("transition-warning");
      setTimeout(() => document.body.classList.remove("transition-warning"), 3000);
      speak(current.task.label + " is ending soon.");
    }
  }

  moveHands(now);

  // Labels
  if (activityLabel && current) {
    activityLabel.innerHTML =
      '<div class="now-label">Now: ' + current.task.label +
      '</div><div class="next-label">Next: ' + (next ? next.task.label : "") + '</div>';
  } else if (activityLabel) {
    activityLabel.innerHTML =
      '<div class="now-label">' + (currentMode === "day" ? "Day Time" : "Night Time") + '</div>' +
      '<div class="next-label">' + (next ? "Next: " + next.task.label : "") + '</div>';
  }
}

// ============================================================
// LOOKS: Pictures, Numbers, Words, Photo Frame
// ============================================================

const SVG_NS = "http://www.w3.org/2000/svg";
const XLINK_NS = "http://www.w3.org/1999/xlink";

// Where the icons sit on the face (a smaller number is closer to the middle)
function iconRadius(isCurrent) {
  if (displayStyle === "numbers") return isCurrent ? 56 : 66;
  return isCurrent ? 68 : 82;
}

// ---------- THEME + HANDS (shared by every look) ----------

// Day / night colors switch at 7am and 7pm
function applyTheme(h) {
  const newMode = h >= 7 && h < 19 ? "day" : "night";
  if (newMode !== currentMode) {
    const isFirstLoad = currentMode === "";
    currentMode = newMode;
    document.body.classList.remove("day-mode", "night-mode");
    document.body.classList.add(newMode + "-mode");
    if (!isFirstLoad && displayStyle !== "frame") {
      speak(newMode === "day" ? "Good morning! Day mode starting." : "Good evening! Night mode starting.");
    }
  }
}

function moveHands(now) {
  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();
  document.getElementById("second-hand").setAttribute("transform", "rotate(" + (s * 6) + ", 100, 100)");
  document.getElementById("minute-hand").setAttribute("transform", "rotate(" + (m * 6 + s * 0.1) + ", 100, 100)");
  document.getElementById("hour-hand").setAttribute("transform", "rotate(" + ((h % 12) * 30 + m * 0.5) + ", 100, 100)");
}

// ---------- WORDS LOOK ----------

// Pick white or dark letters, depending on how dark the wedge looks on the page
function wordColors(hex, isCurrent) {
  let lum = 0.75;
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  if (m) {
    const n = parseInt(m[1], 16);
    const op = isCurrent ? 0.92 : 0.55;                      // wedges are see-through
    const bg = currentMode === "night" ? [38, 52, 66] : [220, 235, 242];
    const r = ((n >> 16) & 255) * op + bg[0] * (1 - op);
    const g = ((n >> 8) & 255) * op + bg[1] * (1 - op);
    const b = (n & 255) * op + bg[2] * (1 - op);
    lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  return lum < 0.5
    ? { fill: "#ffffff", halo: "rgba(0,0,0,0.55)" }
    : { fill: "#1a1a1a", halo: "rgba(255,255,255,0.75)" };
}

// The activity name, written along the wedge from the middle outward
function createWordLabel(startAngle, endAngle, label, isCurrent, color) {
  if (!label) return null;

  let diff = endAngle - startAngle;
  if (diff <= 0) diff += 360;
  let mid = (startAngle + diff / 2) % 360;
  if (mid < 0) mid += 360;

  const rMid = 55;                    // middle of the word, measured from the clock center
  const maxLen = 50;                  // longest a word can be along the wedge
  const maxSize = isCurrent ? 10 : 8; // biggest letters
  const minSize = 3.8;                // smallest letters we allow
  const CHAR_W = 0.58;                // average letter width compared to the font size

  // Very long names get shortened
  let text = String(label);
  const maxChars = Math.floor(maxLen / (minSize * CHAR_W));
  if (text.length > maxChars) text = text.slice(0, maxChars - 1) + "…";

  // Shrink the letters until the word fits both along and across the wedge
  let size = maxSize;
  for (let i = 0; i < 6; i++) {
    const len = Math.min(text.length * size * CHAR_W, maxLen);
    const innerR = rMid - len / 2;
    const across = innerR * (diff * Math.PI / 180) * 0.8;   // room across the wedge at the inner end
    size = Math.min(maxSize, across, maxLen / (text.length * CHAR_W));
  }
  if (size < minSize) return null;                          // wedge is too thin for a word

  // Words on the left half are flipped so they are never upside down
  const flip = mid > 180 && mid < 360;
  const colors = wordColors(color, isCurrent);

  const t = document.createElementNS(SVG_NS, "text");
  t.textContent = text;
  t.setAttribute("x", flip ? -rMid : rMid);
  t.setAttribute("y", 0);
  t.setAttribute("transform", "translate(100 100) rotate(" + (flip ? mid + 90 : mid - 90) + ")");
  t.setAttribute("text-anchor", "middle");
  t.setAttribute("dominant-baseline", "central");
  t.setAttribute("font-size", size.toFixed(2));
  t.setAttribute("font-weight", isCurrent ? "800" : "700");
  t.setAttribute("fill", colors.fill);
  t.setAttribute("stroke", colors.halo);
  t.setAttribute("stroke-width", (size * 0.28).toFixed(2));
  t.setAttribute("paint-order", "stroke");
  t.setAttribute("stroke-linejoin", "round");
  t.setAttribute("class", "word-label");
  t.setAttribute("data-label", label);
  return t;
}

// ---------- CLOCK NUMBERS ----------

function drawNumbers() {
  const g = document.getElementById("numbers");
  if (!g) return;
  g.innerHTML = "";
  if (displayStyle === "pictures") return;

  // In the 1-hour focus clock the numbers count minutes: 5, 10 ... 60
  const minutes = clockMode === "1hr" && displayStyle !== "frame";
  for (let i = 1; i <= 12; i++) {
    const ang = ((i * 30) - 90) * Math.PI / 180;
    const t = document.createElementNS(SVG_NS, "text");
    t.setAttribute("x", (100 + 88 * Math.cos(ang)).toFixed(2));
    t.setAttribute("y", (100 + 88 * Math.sin(ang)).toFixed(2));
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("dominant-baseline", "central");
    t.setAttribute("font-size", "9.5");
    t.setAttribute("class", "clock-num");
    t.textContent = String(minutes ? i * 5 : i);
    g.appendChild(t);
  }
}

// ---------- PHOTO FRAME LOOK ----------

let frameUrls = [];
let frameOrder = [];
let framePos = -1;
let frameTimer = null;
let frameGeneration = 0;            // lets us ignore slow loads that finished too late
let frameSettings = { seconds: 30, shuffle: true };
let wakeLock = null;

function openFrameDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error("No IndexedDB")); return; }
    const req = indexedDB.open("nextup-frame", 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("photos", { keyPath: "id", autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function loadFramePhotos() {
  return openFrameDB().then(db => new Promise((resolve, reject) => {
    const rq = db.transaction("photos", "readonly").objectStore("photos").getAll();
    rq.onsuccess = () => resolve(rq.result.filter(p => p && p.blob).sort((a, b) => a.id - b.id));
    rq.onerror = () => reject(rq.error);
  }));
}

function readFrameSettings() {
  try {
    const raw = localStorage.getItem("routineClockFrame");
    if (raw) {
      const d = JSON.parse(raw);
      if (d.seconds > 0) frameSettings.seconds = d.seconds;
      if (typeof d.shuffle === "boolean") frameSettings.shuffle = d.shuffle;
    }
  } catch (e) {}
}

function buildFrameOrder() {
  frameOrder = frameUrls.map((u, i) => i);
  if (frameSettings.shuffle) {
    for (let i = frameOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = frameOrder[i]; frameOrder[i] = frameOrder[j]; frameOrder[j] = tmp;
    }
  }
  framePos = -1;
}

function showFramePhoto(url) {
  const layer = document.getElementById("frame-layer");
  if (!layer) return;
  const loader = new Image();
  loader.onload = () => {
    const img = document.createElementNS(SVG_NS, "image");
    img.setAttribute("x", "0");
    img.setAttribute("y", "0");
    img.setAttribute("width", "200");
    img.setAttribute("height", "200");
    img.setAttribute("preserveAspectRatio", "xMidYMid slice");
    img.setAttributeNS(XLINK_NS, "href", url);
    img.style.opacity = "0";
    img.style.transition = "opacity 1.6s ease";
    const older = Array.prototype.slice.call(layer.querySelectorAll("image"));
    layer.appendChild(img);
    // two frames later, so the browser sees opacity 0 first and then fades to 1
    requestAnimationFrame(() => requestAnimationFrame(() => { img.style.opacity = "1"; }));
    setTimeout(() => older.forEach(e => e.remove()), 1900);
  };
  loader.src = url;
}

function nextFramePhoto() {
  if (!frameUrls.length) return;
  framePos++;
  if (framePos >= frameOrder.length) { buildFrameOrder(); framePos = 0; }
  showFramePhoto(frameUrls[frameOrder[framePos]]);
}

function frameBase(layer) {
  layer.innerHTML = "";
  const base = document.createElementNS(SVG_NS, "circle");
  base.setAttribute("cx", "100");
  base.setAttribute("cy", "100");
  base.setAttribute("r", "99.5");
  base.setAttribute("fill", "#dde4e8");
  layer.appendChild(base);
}

function showFrameEmpty(layer) {
  ["Add photos in", "Edit Schedule"].forEach((line, i) => {
    const t = document.createElementNS(SVG_NS, "text");
    t.setAttribute("x", "100");
    t.setAttribute("y", String(60 + i * 11));
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("font-size", "8.5");
    t.setAttribute("font-weight", "600");
    t.setAttribute("fill", "#55606a");
    t.textContent = line;
    layer.appendChild(t);
  });
}

function startFrame() {
  const layer = document.getElementById("frame-layer");
  if (!layer) return;
  stopFrame();
  const gen = ++frameGeneration;
  readFrameSettings();
  requestWake();
  frameBase(layer);

  loadFramePhotos().then(items => {
    if (gen !== frameGeneration || displayStyle !== "frame") return;
    frameUrls = items.map(p => URL.createObjectURL(p.blob));
    if (!frameUrls.length) { showFrameEmpty(layer); return; }
    buildFrameOrder();
    nextFramePhoto();
    if (frameUrls.length > 1) {
      frameTimer = setInterval(nextFramePhoto, frameSettings.seconds * 1000);
    }
  }).catch(err => {
    console.error("Photo frame could not load photos:", err);
    if (gen === frameGeneration) showFrameEmpty(layer);
  });
}

function stopFrame() {
  frameGeneration++;
  if (frameTimer) clearInterval(frameTimer);
  frameTimer = null;
  frameUrls.forEach(u => URL.revokeObjectURL(u));
  frameUrls = [];
  const layer = document.getElementById("frame-layer");
  if (layer) layer.innerHTML = "";
  releaseWake();
}

// Ask the screen to stay on while the photo frame is showing
function requestWake() {
  try {
    if ("wakeLock" in navigator) {
      navigator.wakeLock.request("screen").then(l => { wakeLock = l; }).catch(() => {});
    }
  } catch (e) {}
}

function releaseWake() {
  try { if (wakeLock) wakeLock.release(); } catch (e) {}
  wakeLock = null;
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && displayStyle === "frame") requestWake();
});

function updateFrameClock() {
  const now = new Date();
  applyTheme(now.getHours());
  ["hour-hand", "minute-hand", "second-hand"].forEach(id => {
    document.getElementById(id).style.display = "";
  });
  moveHands(now);
  if (activityLabel) activityLabel.innerHTML = "";
}

// ---------- SWITCHING LOOKS ----------

function applyStyle(style) {
  if (STYLES.indexOf(style) === -1) style = "pictures";
  displayStyle = style;
  try { localStorage.setItem("routineClockStyle", style); } catch (e) {}

  STYLES.forEach(s => document.body.classList.toggle("style-" + s, s === style));
  document.querySelectorAll(".style-btn").forEach(b => {
    b.classList.toggle("mode-btn-active", b.dataset.style === style);
  });

  if (style === "frame") startFrame(); else stopFrame();

  drawNumbers();
  sectorsGroup.dataset.owner = "";     // makes the wedges redraw in the new look
  if (clockMode === "1hr" && focusSessionActive && style !== "frame") {
    drawFocusSectors(focusScheduleData.tasks, focusCurrentIdx);
  }
  updateClock();
}

// ---------- MAIN LOOP ----------

function updateClock() {
  if (displayStyle === "frame") {
    updateFrameClock();
  } else if (clockMode === "1hr") {
    updateFocusClock();
  } else {
    update12HourClock();
  }
}

setInterval(updateClock, 1000);
updateClock();

// ---------- MODE TOGGLE + FOCUS CONTROLS ----------

document.addEventListener("DOMContentLoaded", () => {
  const btn12 = document.getElementById("mode-12hr");
  const btn1hr = document.getElementById("mode-1hr");
  const focusControls = document.getElementById("focus-controls");
  const focusBtn = document.getElementById("focus-start-stop");
  const focusStatus = document.getElementById("focus-status");

  function switchToMode(mode) {
    clockMode = mode;

    if (mode === "12hr") {
      currentMode = "";
      currentActivityIndex = -1;

      document.getElementById("hour-hand").style.display = "";
      document.getElementById("minute-hand").style.display = "";
      document.getElementById("second-hand").style.display = "";

      focusSessionActive = false;
      focusCurrentIdx = -1;

      btn12.classList.add("mode-btn-active");
      btn1hr.classList.remove("mode-btn-active");

      if (focusControls) focusControls.style.display = "none";

      if (focusBtn) {
        focusBtn.textContent = "Start Session";
        focusBtn.className = "btn btn-start";
      }
    } else {
      btn1hr.classList.add("mode-btn-active");
      btn12.classList.remove("mode-btn-active");

      if (focusControls) focusControls.style.display = "block";

      focusCurrentIdx = -1;
      focusSessionActive = false;
      document.body.className = "day-mode";

      // Reload focus schedule in case it changed
      try {
        const rawFocus = localStorage.getItem("routineClockFocusSchedule");
        if (rawFocus) focusScheduleData = JSON.parse(rawFocus);
      } catch (e) {
        console.error("Error reloading focus schedule:", e);
      }

      if (focusStatus) {
        focusStatus.textContent = "Session: " + focusScheduleData.startTime + " for 1 hour. Tap Start when ready.";
      }
    }

    updateClock();
  }

  if (btn12) btn12.addEventListener("click", () => { switchToMode("12hr"); drawNumbers(); });
  if (btn1hr) btn1hr.addEventListener("click", () => { switchToMode("1hr"); drawNumbers(); });

  // Look picker: Pictures / Numbers / Words / Photo Frame
  document.querySelectorAll(".style-btn").forEach(b => {
    b.addEventListener("click", () => applyStyle(b.dataset.style));
  });
  applyStyle(displayStyle);

  if (focusBtn) {
    focusBtn.addEventListener("click", () => {
      if (!focusSessionActive) {
        focusSessionActive = true;
        focusCurrentIdx = -1;
        focusTransitionWarningShown = false;
        focusBtn.textContent = "Stop Session";
        focusBtn.className = "btn btn-stop";
        if (focusStatus) focusStatus.textContent = "Session in progress...";
      } else {
        focusSessionActive = false;
        focusCurrentIdx = -1;
        focusBtn.textContent = "Start Session";
        focusBtn.className = "btn btn-start";
        if (focusStatus) focusStatus.textContent = "Session stopped.";
      }
      updateClock();
    });
  }
});

