"use strict";

const historicalData = [
  { year: 2019, ssn: 3.6 },
  { year: 2020, ssn: 8.8 },
  { year: 2021, ssn: 29.6 },
  { year: 2022, ssn: 83.0 },
  { year: 2023, ssn: 125.8 },
  { year: 2024, ssn: 154.7 }
];

const slider = document.querySelector("#activity-slider");
const timeframe = document.querySelector("#timeframe-select");
const scoreOutput = document.querySelector("#forecast-score");
const levelOutput = document.querySelector("#forecast-level");
const contextOutput = document.querySelector("#context-reading");
const meter = document.querySelector(".meter");
const meterFill = document.querySelector("#meter-fill");
const meterMarker = document.querySelector("#meter-marker");

function estimateActivity(sunspotNumber, hours) {
  const baseline = historicalData[historicalData.length - 1].ssn;
  const normalized = Math.max(0, Math.min(1, sunspotNumber / 200));
  const baselineNormalized = baseline / 200;
  const horizonFactor = Math.sqrt(hours / 24);
  const score = Math.round(Math.min(100, (normalized * 72 + baselineNormalized * 18) * horizonFactor));
  return { score, normalized };
}

function updateForecast() {
  const sunspotNumber = Number(slider.value);
  const hours = Number(timeframe.value);
  const { score } = estimateActivity(sunspotNumber, hours);
  const level = score < 25 ? "Quiet" : score < 55 ? "Elevated" : score < 78 ? "High" : "Very high";
  const width = `${score}%`;
  scoreOutput.innerHTML = `${score}<span>/ 100</span>`;
  levelOutput.textContent = level;
  contextOutput.textContent = `${sunspotNumber} SSN · activity index`;
  document.querySelector("#activity-value").textContent = `${sunspotNumber} SSN`;
  document.querySelector("#forecast-window").textContent = `${timeframe.options[timeframe.selectedIndex].text} · indicative`;
  meterFill.style.width = width;
  meterMarker.style.left = width;
  meter.setAttribute("aria-valuenow", String(score));
  updateFlareClass(score);
}

function updateFlareClass(score) {
  const classes = [
    { letter: "C", name: "C-class · minor", description: "A small burst of X-ray radiation. C-class flares are common and usually have little effect on Earth." },
    { letter: "M", name: "M-class · moderate", description: "A medium-strength burst of radiation brightens the solar atmosphere. Stronger events can cause brief radio blackouts on the sunlit side of Earth." },
    { letter: "X", name: "X-class · strongest", description: "The most intense flare class. Major X-class flares can cause widespread radio blackouts and may accompany a coronal mass ejection." }
  ];
  const flare = score < 25 ? classes[0] : score < 75 ? classes[1] : classes[2];
  document.querySelector("#flare-class-letter").textContent = flare.letter;
  document.querySelector("#flare-class-name").textContent = flare.name;
  document.querySelector("#flare-description").textContent = flare.description;
  document.querySelectorAll(".class-tag").forEach((tag) => tag.classList.toggle("selected", tag.textContent === flare.letter));
}

slider.addEventListener("input", updateForecast);
timeframe.addEventListener("change", updateForecast);
updateForecast();

const chartCanvas = document.querySelector("#history-chart");
const chartTooltip = document.querySelector("#chart-tooltip");
const chartContext = chartCanvas.getContext("2d");
let chartPoints = [];

function drawHistoryChart() {
  const rect = chartCanvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  chartCanvas.width = Math.max(1, Math.round(rect.width * ratio));
  chartCanvas.height = Math.max(1, Math.round(rect.height * ratio));
  chartContext.setTransform(ratio, 0, 0, ratio, 0, 0);

  const width = rect.width;
  const height = rect.height;
  const pad = { top: 10, right: 13, bottom: 25, left: 31 };
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  chartContext.clearRect(0, 0, width, height);
  chartContext.font = "9px ui-monospace, monospace";
  chartContext.textBaseline = "middle";

  [0, 50, 100, 150, 200].forEach((tick) => {
    const y = pad.top + plotHeight - (tick / 200) * plotHeight;
    chartContext.beginPath();
    chartContext.strokeStyle = "rgba(151, 158, 177, 0.14)";
    chartContext.lineWidth = 1;
    chartContext.moveTo(pad.left, y);
    chartContext.lineTo(width - pad.right, y);
    chartContext.stroke();
    chartContext.fillStyle = "#737a8d";
    chartContext.textAlign = "right";
    chartContext.fillText(String(tick), pad.left - 7, y);
  });

  chartPoints = historicalData.map((point, index) => ({
    ...point,
    x: pad.left + (index / (historicalData.length - 1)) * plotWidth,
    y: pad.top + plotHeight - (point.ssn / 200) * plotHeight
  }));

  const gradient = chartContext.createLinearGradient(0, pad.top, 0, pad.top + plotHeight);
  gradient.addColorStop(0, "rgba(255, 133, 77, 0.27)");
  gradient.addColorStop(1, "rgba(255, 133, 77, 0)");
  chartContext.beginPath();
  chartContext.moveTo(chartPoints[0].x, pad.top + plotHeight);
  chartPoints.forEach(({ x, y }) => chartContext.lineTo(x, y));
  chartContext.lineTo(chartPoints[chartPoints.length - 1].x, pad.top + plotHeight);
  chartContext.closePath();
  chartContext.fillStyle = gradient;
  chartContext.fill();

  chartContext.beginPath();
  chartContext.strokeStyle = "#ff9460";
  chartContext.lineWidth = 2;
  chartPoints.forEach(({ x, y }, index) => {
    if (index === 0) chartContext.moveTo(x, y);
    else chartContext.lineTo(x, y);
  });
  chartContext.stroke();

  chartPoints.forEach(({ x, y, year, ssn }) => {
    chartContext.beginPath();
    chartContext.fillStyle = "#ffb36b";
    chartContext.arc(x, y, 3.5, 0, Math.PI * 2);
    chartContext.fill();
    chartContext.beginPath();
    chartContext.strokeStyle = "#1a1b24";
    chartContext.lineWidth = 1.5;
    chartContext.arc(x, y, 5, 0, Math.PI * 2);
    chartContext.stroke();
    chartContext.fillStyle = "#878da0";
    chartContext.textAlign = "center";
    chartContext.fillText(String(year).slice(2), x, height - 11);
    chartContext.fillStyle = "#bec3d0";
    chartContext.font = "8px ui-monospace, monospace";
    chartContext.fillText(ssn.toFixed(0), x, y - 11);
    chartContext.font = "9px ui-monospace, monospace";
  });
}

chartCanvas.addEventListener("pointermove", (event) => {
  if (!chartPoints.length) return;
  const rect = chartCanvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const nearest = chartPoints.reduce((best, point) => Math.abs(point.x - x) < Math.abs(best.x - x) ? point : best);
  chartTooltip.style.display = "block";
  chartTooltip.style.left = `${nearest.x}px`;
  chartTooltip.style.top = `${nearest.y}px`;
  chartTooltip.textContent = `${nearest.year} · ${nearest.ssn} SSN`;
});
chartCanvas.addEventListener("pointerleave", () => { chartTooltip.style.display = "none"; });
new ResizeObserver(drawHistoryChart).observe(chartCanvas);

const flareCanvas = document.querySelector("#flare-canvas");
const flareContext = flareCanvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let animationFrame = 0;
let animationPaused = reducedMotion.matches;
let lastFrame = 0;

function drawFlare(timestamp = 0) {
  if (timestamp - lastFrame < 40) {
    animationFrame = requestAnimationFrame(drawFlare);
    return;
  }
  lastFrame = timestamp;
  const rect = flareCanvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const pixelWidth = Math.max(1, Math.round(rect.width * ratio));
  const pixelHeight = Math.max(1, Math.round(rect.height * ratio));
  if (flareCanvas.width !== pixelWidth || flareCanvas.height !== pixelHeight) {
    flareCanvas.width = pixelWidth;
    flareCanvas.height = pixelHeight;
  }
  flareContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  const width = rect.width;
  const height = rect.height;
  const centerX = width * 0.5;
  const sunRadius = Math.min(width * 0.2, height * 0.45);
  const sunY = height + sunRadius * 0.55;
  const time = timestamp * 0.001;

  flareContext.clearRect(0, 0, width, height);
  const corona = flareContext.createRadialGradient(centerX, sunY, sunRadius * 0.65, centerX, sunY, sunRadius * 2.45);
  corona.addColorStop(0, "rgba(255, 191, 96, 0.27)");
  corona.addColorStop(0.55, "rgba(239, 100, 67, 0.11)");
  corona.addColorStop(1, "rgba(239, 100, 67, 0)");
  flareContext.fillStyle = corona;
  flareContext.fillRect(0, 0, width, height);

  const flarePulse = 0.78 + (Math.sin(time * 2.2) + 1) * 0.12;
  const flareGradient = flareContext.createLinearGradient(centerX, sunY - sunRadius * 1.9, centerX, sunY);
  flareGradient.addColorStop(0, "rgba(255, 202, 105, 0)");
  flareGradient.addColorStop(0.3, `rgba(255, 142, 70, ${0.19 * flarePulse})`);
  flareGradient.addColorStop(0.7, `rgba(255, 103, 63, ${0.38 * flarePulse})`);
  flareGradient.addColorStop(1, "rgba(255, 192, 91, 0.88)");
  flareContext.beginPath();
  flareContext.moveTo(centerX - sunRadius * 0.1, sunY - sunRadius * 0.9);
  flareContext.bezierCurveTo(centerX - sunRadius * 1.2, sunY - sunRadius * 1.28, centerX - sunRadius * 0.38, sunY - sunRadius * 1.86, centerX, sunY - sunRadius * 1.78);
  flareContext.bezierCurveTo(centerX + sunRadius * 0.62, sunY - sunRadius * 1.68, centerX + sunRadius * 0.93, sunY - sunRadius * 1.18, centerX + sunRadius * 0.16, sunY - sunRadius * 0.86);
  flareContext.closePath();
  flareContext.fillStyle = flareGradient;
  flareContext.fill();

  flareContext.beginPath();
  flareContext.strokeStyle = "rgba(255, 219, 144, 0.65)";
  flareContext.lineWidth = 2;
  flareContext.moveTo(centerX, sunY - sunRadius * 0.95);
  flareContext.bezierCurveTo(centerX - sunRadius * 0.75, sunY - sunRadius * 1.5, centerX - sunRadius * 0.22, sunY - sunRadius * 1.89, centerX + Math.sin(time) * 4, sunY - sunRadius * 1.77);
  flareContext.stroke();

  const sunGradient = flareContext.createRadialGradient(centerX - sunRadius * 0.32, sunY - sunRadius * 0.4, sunRadius * 0.12, centerX, sunY, sunRadius * 1.25);
  sunGradient.addColorStop(0, "#ffe4a0");
  sunGradient.addColorStop(0.34, "#ffb45c");
  sunGradient.addColorStop(0.75, "#f36a47");
  sunGradient.addColorStop(1, "#9d3545");
  flareContext.beginPath();
  flareContext.arc(centerX, sunY, sunRadius, Math.PI, 0);
  flareContext.fillStyle = sunGradient;
  flareContext.fill();

  flareContext.beginPath();
  flareContext.strokeStyle = "rgba(255, 198, 102, 0.42)";
  flareContext.lineWidth = 1;
  flareContext.arc(centerX, sunY, sunRadius + 5, Math.PI + 0.14, -0.14);
  flareContext.stroke();
  if (!animationPaused) animationFrame = requestAnimationFrame(drawFlare);
}

function resizeFlare() {
  cancelAnimationFrame(animationFrame);
  animationFrame = requestAnimationFrame(drawFlare);
}

window.addEventListener("resize", resizeFlare);
document.querySelector("#flare-toggle").addEventListener("click", (event) => {
  animationPaused = !animationPaused;
  const button = event.currentTarget;
  button.setAttribute("aria-pressed", String(!animationPaused));
  button.querySelector(".play-icon").textContent = animationPaused ? "▶" : "Ⅱ";
  button.querySelector("span:last-child").textContent = animationPaused ? "Play animation" : "Pause animation";
  if (!animationPaused) resizeFlare();
  else cancelAnimationFrame(animationFrame);
});
animationFrame = requestAnimationFrame(drawFlare);

const responses = [
  {
    match: /what.*flare|solar flare|define.*flare/i,
    answer: "A solar flare is a sudden burst of electromagnetic radiation from the Sun, released when magnetic energy above an active region is rearranged. Its light reaches Earth in about 8 minutes. It is different from a coronal mass ejection, which carries solar material into space."
  },
  {
    match: /class|x.?ray|m.?class|x.?class/i,
    answer: "Solar flares are grouped by peak X-ray brightness: A, B, C, M, then X, with each letter about 10 times stronger than the previous one. M- and X-class flares can affect high-frequency radio on Earth's dayside; the number after the letter distinguishes events within that class."
  },
  {
    match: /forecast|predict|model|outlook|score/i,
    answer: "This page scales a simple activity score using the annual sunspot-number history shown in the chart, your selected activity index, and the chosen time window. It is an educational illustration—not a probability, live forecast, or model trained on flare events. Real flare prediction needs up-to-date active-region observations and remains uncertain."
  },
  {
    match: /hurt|danger|safe|earth|people|human/i,
    answer: "Earth's atmosphere and magnetic field protect people at the surface from most flare radiation. Strong flares can disrupt radio communications and affect satellites; radiation exposure is a greater concern for astronauts and high-altitude polar flights. For real-time risks, check NOAA's Space Weather Prediction Center."
  },
  {
    match: /cycle|sunspot|solar maximum|solar minimum/i,
    answer: "The Sun's magnetic activity rises and falls in a cycle averaging about 11 years. Sunspots are visible markers of magnetic activity, and more sunspots generally mean more opportunities for flares—but they cannot tell us exactly when a flare will happen. The chart shows annual averages during Solar Cycle 25."
  },
  {
    match: /cme|coronal mass|aurora/i,
    answer: "A coronal mass ejection (CME) is a cloud of magnetized solar plasma, unlike a flare's burst of radiation. A CME aimed at Earth can take hours to days to arrive and may trigger geomagnetic storms and auroras. Flares and CMEs sometimes happen together, but one does not guarantee the other."
  }
];

function answerQuestion(question) {
  const match = responses.find((entry) => entry.match.test(question));
  return match ? match.answer : "I can help with flare basics, X-ray classes, solar cycles and sunspots, effects on Earth, CMEs, or how this page's educational outlook works. Try asking about one of those topics.";
}

function addMessage(text, kind) {
  const message = document.createElement("div");
  message.className = `message ${kind}-message`;
  if (kind === "assistant") {
    const avatar = document.createElement("span");
    avatar.className = "message-avatar";
    avatar.textContent = "S";
    message.append(avatar);
  }
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  message.append(paragraph);
  document.querySelector("#chat-messages").append(message);
  message.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "auto" : "smooth" });
}

function submitQuestion(question) {
  const normalized = question.trim();
  if (!normalized) return;
  addMessage(normalized, "user");
  addMessage(answerQuestion(normalized), "assistant");
}

document.querySelector("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#chat-input");
  submitQuestion(input.value);
  input.value = "";
});
document.querySelectorAll(".quick-questions button").forEach((button) => {
  button.addEventListener("click", () => submitQuestion(button.dataset.question));
});

drawHistoryChart();
