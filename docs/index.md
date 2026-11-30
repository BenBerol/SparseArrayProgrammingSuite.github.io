---
title: Performance profile
---

<style>
.saps-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  border-bottom: 2px solid var(--theme-foreground-faintest, #d9d9e3);
  margin: 0.75rem 0 1rem;
}
.saps-tab {
  appearance: none;
  background: transparent;
  border: 0;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  padding: 0.55rem 0.95rem;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--theme-foreground-muted, #5f6b73);
  cursor: pointer;
  border-radius: 0.35rem 0.35rem 0 0;
  transition: color 0.12s ease, border-color 0.12s ease, background-color 0.12s ease;
}
.saps-tab:hover {
  color: #2f7d95;
  background: rgba(59, 156, 186, 0.08);
}
.saps-tab[aria-selected="true"] {
  color: #2f7d95;
  border-bottom-color: #3b9cba;
}
.saps-panel[hidden],
.saps-tag-menu-row[hidden] {
  display: none;
}
.saps-tag-menu-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.65rem;
}
.saps-tag-count {
  font-size: 0.68rem;
  color: var(--theme-foreground-muted, #5f6b73);
}
.saps-tag-menu {
  display: inline-block;
  min-width: 0;
  width: 9.7rem;
  max-width: 9.7rem;
  position: relative;
  vertical-align: top;
}
.saps-tag-menu summary {
  list-style: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
  width: 100%;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--theme-foreground-faintest, #d9d9e3);
  border-radius: 999px;
  font-size: 0.68rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-weight: 700;
  line-height: 1.2;
  box-sizing: border-box;
  transition: border-color 0.12s ease, color 0.12s ease;
}
.saps-tag-menu summary:hover,
.saps-tag-menu[open] summary {
  border-color: #3b9cba;
  color: #2f7d95;
}
.saps-tag-menu summary::-webkit-details-marker {
  display: none;
}
.saps-tag-menu summary::after {
  content: "▾";
  font-size: 0.72rem;
}
.saps-tag-menu[open] summary::after {
  content: "▴";
}
.saps-tag-menu__panel {
  margin-top: 0.25rem;
  padding: 0.35rem 0.5rem;
  border: 1px solid var(--theme-foreground-faintest, #d9d9e3);
  border-radius: 0.75rem;
  background: var(--theme-background, #fff);
  box-shadow: 0 0.5rem 1rem rgba(30, 30, 30, 0.06);
  position: absolute;
  left: 0;
  z-index: 20;
  box-sizing: border-box;
  width: 9.7rem;
  max-width: 9.7rem;
  min-width: 0;
  max-height: 15rem;
  overflow-y: auto;
  overflow-x: hidden;
}
.saps-tag-menu__section {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
.saps-tag-menu__section + .saps-tag-menu__section {
  margin-top: 0.25rem;
}
.saps-tag-menu__section-label {
  font-size: 0.52rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--theme-foreground-muted, #5f6b73);
  font-weight: 700;
  padding: 0.04rem 0;
}
.saps-tag-menu__panel label {
  display: flex;
  align-items: flex-start;
  gap: 0.25rem;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  font-size: 0.58rem;
  font-weight: 500;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
  line-height: 1.2;
}
.saps-tag-menu__panel input[type="checkbox"] {
  margin: 0 0.35rem 0 0;
  accent-color: #3b9cba;
}
@media (max-width: 42rem) {
  .saps-tag-menu { min-width: 100%; }
  .saps-tag-menu__panel { width: min(18rem, calc(100vw - 4rem)); }
}
/* Right-aligns the color legend above the chart (see the `className:
   "saps-plot"` option passed to Plot.plot below). */
.saps-plot-figure {
  justify-content: right;
  margin: 0.1rem 0.5rem;
}
.saps-controls-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.2rem 0 0.85rem;
}
.saps-pill-group {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.saps-pill {
  appearance: none;
  border: 1px solid var(--theme-foreground-faintest, #d9d9e3);
  background: var(--theme-background, #fff);
  color: inherit;
  border-radius: 999px;
  padding: 0.32rem 0.72rem;
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}
.saps-pill:hover {
  border-color: #3b9cba;
  color: #2f7d95;
}
.saps-pill[aria-pressed="true"] {
  background: #3b9cba;
  border-color: #3b9cba;
  color: #fff;
}
.saps-pill[aria-pressed="true"]:hover {
  background: #2f7d95;
  border-color: #2f7d95;
  color: #fff;
}
.saps-radar-wrap {
  position: relative;
  margin: 0.5rem 0 1.25rem;
}
.saps-radar-scroll {
  overflow-x: auto;
  padding-bottom: 0.5rem;
}
.saps-radar-grid {
  display: grid;
  column-gap: 1.25rem;
  row-gap: 0.15rem;
  align-items: center;
}
.saps-radar-legend-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
}
.saps-radar-panel-title {
  font-size: 0.85rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 0.15rem;
}
.saps-radar-legend-svg {
  width: 100%;
  max-width: 21rem;
  height: auto;
  overflow: visible;
  display: block;
}
.saps-radar-wrap--single .saps-radar-legend-svg {
  max-width: 25rem;
}
.saps-radar-pair-header {
  display: grid;
  grid-template-columns: 1fr 1fr;
  text-align: center;
  font-size: 0.74rem;
  font-weight: 600;
  color: #444;
  padding: 0.2rem 0 0.35rem;
}
.saps-radar-section-header {
  font-size: 0.82rem;
  font-weight: 700;
  padding: 0.55rem 0 0.25rem;
  border-bottom: 1px solid #bbb;
  margin-bottom: 0.2rem;
}
.saps-radar-fw-label {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.4rem;
  font-size: 0.8rem;
  font-weight: 600;
  padding-right: 0.35rem;
  white-space: nowrap;
}
.saps-radar-swatch {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  flex: 0 0 auto;
}
.saps-radar-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  justify-items: center;
  align-items: center;
  gap: 0.25rem;
  padding: 0.1rem 0;
}
.saps-radar-cell-svg {
  display: block;
  overflow: visible;
}
.saps-radar-tooltip {
  position: absolute;
  z-index: 40;
  pointer-events: none;
  background: rgba(24, 24, 30, 0.94);
  color: #fff;
  padding: 0.45rem 0.65rem;
  border-radius: 0.45rem;
  font-size: 0.72rem;
  line-height: 1.38;
  box-shadow: 0 0.4rem 1.2rem rgba(0, 0, 0, 0.22);
  max-width: 20rem;
}
.saps-radar-tooltip__title {
  font-weight: 700;
  margin-bottom: 0.15rem;
}
.saps-radar-tooltip__sub {
  color: #c8c8d8;
  margin-top: 0.1rem;
}
.saps-outcome-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 0.85rem;
  margin: 0.25rem 0 0.6rem;
  font-size: 0.72rem;
  line-height: 1.3;
}
.saps-outcome-legend__item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
.saps-outcome-legend__swatch {
  width: 0.72rem;
  height: 0.72rem;
  border-radius: 2px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  display: inline-block;
}
.saps-tags-details {
  margin: 0 0 0.85rem;
  padding: 0.1rem 0.7rem;
  border: 1px solid var(--theme-foreground-faintest, #d9d9e3);
  border-radius: 0.4rem;
}
.saps-tags-details > summary {
  padding: 0.35rem 0;
  cursor: pointer;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--theme-foreground-muted, #5f6b73);
}
.saps-tags-details__body {
  padding: 0.25rem 0 0.5rem;
}
</style>

```js
import {buildProfile} from "./components/profile.js";
const [results, benchmarks, run] = await Promise.all([
  FileAttachment("./data/results.csv").csv(),
  FileAttachment("./data/benchmarks.csv").csv(),
  FileAttachment("./data/run.json").json()
]);
const profile = buildProfile(results, benchmarks, run.frameworks);
```

```js
import {frameworkColors, orderFrameworks} from "./components/palette.js";
import {computeRadarPanels, renderRadarGrid} from "./components/radar.js";
import {renderOutcomeLegend, summarizeOutcomes} from "./components/outcomes.js";
const outcomes = await FileAttachment("./data/outcomes.csv").csv();
const orderedFrameworks = orderFrameworks(Object.keys(profile.series));
const fwColorMap = frameworkColors(orderedFrameworks);
const radarPanels = computeRadarPanels(results, benchmarks, orderedFrameworks, {
  failureTime: run.timeout ?? 180
});
```

Results from ${html`<a href=${run.resultsUrl} target="_blank" rel="noopener">${run.run}</a>`}. Each benchmark has equal weight, divided among its selected datasets.

```js
const TABS = [
  ["performance", "Performance profile"],
  ["radar", "Radar profiles"],
  ["outcomes", "Outcomes analysis"]
];
const validTabIds = new Set(TABS.map(([id]) => id));
const initialHash = typeof location !== "undefined" ? location.hash.replace(/^#/, "") : "";
let currentTab = validTabIds.has(initialHash) ? initialHash : "performance";

const tabBar = document.createElement("div");
tabBar.className = "saps-tabs";
tabBar.setAttribute("role", "tablist");

const tabButtons = TABS.map(([id, label]) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "saps-tab";
  btn.setAttribute("role", "tab");
  btn.setAttribute("aria-selected", String(id === currentTab));
  btn.textContent = label;
  btn.dataset.tab = id;
  btn.addEventListener("click", () => {
    currentTab = id;
    for (const b of tabButtons) b.setAttribute("aria-selected", String(b.dataset.tab === currentTab));
    if (typeof history !== "undefined") history.replaceState(null, "", `#${currentTab}`);
    tabBar.dispatchEvent(new Event("input", {bubbles: true}));
  });
  tabBar.append(btn);
  return btn;
});

Object.defineProperty(tabBar, "value", {
  get: () => currentTab,
  set: (v) => {
    if (!validTabIds.has(v)) return;
    currentTab = v;
    for (const b of tabButtons) b.setAttribute("aria-selected", String(b.dataset.tab === currentTab));
  }
});

display(tabBar);
const activeTab = Generators.input(tabBar);
```

```js
import {tagMenu} from "./components/tagMenu.js";

const hiddenTags = new Set(["standard", "test", "trace", "suite-standard", "suite-test", "suite-trace"]);
const workloadTags = new Set([
  "high-dimensional",
  "tensor",
  "large-query",
  "elementary-ops",
  "transcendental-ops",
  "shape-ops",
  "linalg-ops",
  "fancy-ops",
  "index-ops",
  "nonzero-fill",
  "iterative",
  "dense",
  "hypersparse",
  "dynamic-sparsity"
]);
const groupOf = (tag) => {
  if (tag.startsWith("feature-") || workloadTags.has(tag)) return "workload";
  if (tag.startsWith("suite-")) return "suites";
  return "concepts";
};

const allTags = [...new Set(profile.problems.flatMap((p) => p.tags))]
  .filter((tag) => !hiddenTags.has(tag))
  .sort();

const keepMenu = tagMenu(allTags, {label: "Include tags", groupOf, groupOrder: ["workload", "suites", "concepts"]});
const dropMenu = tagMenu(allTags, {label: "Exclude tags", groupOf, groupOrder: ["workload", "suites", "concepts"]});

const countEl = document.createElement("span");
countEl.className = "saps-tag-count";

const row = document.createElement("div");
row.className = "saps-tag-menu-row";
row.append(keepMenu, dropMenu, countEl);
display(row);

const keep = Generators.input(keepMenu);
const drop = Generators.input(dropMenu);
```

```js
const keepSet = new Set(keep);
const dropSet = new Set(drop);
const ok = profile.problems.map((p) =>
  (keepSet.size === 0 || p.tags.some((t) => keepSet.has(t))) &&
  !p.tags.some((t) => dropSet.has(t))
);
countEl.textContent = `${ok.filter(Boolean).length} problems`;

const nKept = new Map();
profile.problems.forEach((p, i) => {
  if (ok[i]) nKept.set(p.benchmark, (nKept.get(p.benchmark) ?? 0) + 1);
});
const total = nKept.size;

const curves = total === 0 ? [] : Object.entries(profile.series).flatMap(([framework, points]) => {
  let cum = 0;
  const pts = points
    .filter(([i]) => ok[i])
    .map(([i, ratio]) => ({
      framework,
      ratio,
      pct: (100 * (cum += 1 / nKept.get(profile.problems[i].benchmark))) / total
    }));
  pts.unshift({framework, ratio: 1, pct: 0});
  pts.push({framework, ratio: profile.xMax, pct: pts.at(-1)?.pct ?? 0});
  return pts;
});
```

```js
function pillGroup(options, initialValue) {
  const container = document.createElement("div");
  container.className = "saps-pill-group";
  let current = initialValue;
  const buttons = options.map(([value, label]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "saps-pill";
    btn.textContent = label;
    btn.setAttribute("aria-pressed", String(value === current));
    btn.addEventListener("click", () => {
      current = value;
      for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.value === current));
      container.dispatchEvent(new Event("input", {bubbles: true}));
    });
    btn.dataset.value = value;
    container.append(btn);
    return btn;
  });
  Object.defineProperty(container, "value", {
    get: () => current,
    set: (v) => {
      current = v;
      for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.value === current));
    }
  });
  return container;
}
```

```js
// Toggle which tab panel (and whether the tag filter row) is visible.
row.hidden = activeTab === "radar";
for (const [id] of TABS) {
  const panel = document.getElementById(`saps-panel-${id}`);
  if (panel) panel.hidden = activeTab !== id;
}
```

<details class="saps-tags-details">
<summary>Workload tags</summary>
<div class="saps-tags-details__body">

Each benchmark/dataset is tagged with workload descriptors, discovered programmatically through tracing. The table below lists each tag and a short description.

| Tag | Description |
| --- | --- |
| `high-dimensional` | 5 or more dimensions in a tensor. |
| `tensor` | 3 or more dimensions in a tensor. |
| `large-query` | 5 or more operands on one line. |
| `elementary-ops` | PEMDAS-only. |
| `transcendental-ops` | Contains sin, cos, pow, exp, or related operations. |
| `shape-ops` | Reshape, concat, transpose, squeeze, or similar operations. |
| `linalg-ops` | Contains `xp.linalg` or solver-like operations; `dot` is okay. |
| `fancy-ops` | min, max, and, or, shift, or similar operations. |
| `index-ops` | Contains indexing. |
| `nonzero-fill` | Uses a fill value other than zero. |
| `iterative` | Loops over a matrix or repeats until convergence. |
| `dense` | Exclusively dense problems. |
| `hypersparse` | Contains hypersparsity, such as `nnz << n` for a dimension. |
| `dynamic-sparsity` | Sparse-sparse interactions may change the sparsity pattern. |

</div>
</details>

<div id="saps-panel-performance" class="saps-panel" role="tabpanel">

```js
total === 0 ? html`<p role="status">No problems match these tags.</p>` : Plot.plot({
  className: "saps-plot",
  width,
  x: {type: "log", domain: [1, profile.xMax], label: "Ratio (runtime / best runtime)"},
  y: {domain: [0, 100], grid: true, label: "% of suite completed"},
  color: {
    legend: true,
    domain: orderedFrameworks,
    range: orderedFrameworks.map((fw) => fwColorMap[fw])
  },
  marks: [
    Plot.line(curves, {
      x: "ratio",
      y: "pct",
      stroke: "framework",
      curve: "step-after",
      strokeWidth: 3,
      tip: true
    })
  ]
})
```

At 1×, a framework matches the fastest runtime for a problem. At 2×, it takes at most twice as long. Failed measurements remain in the suite but do not contribute successes. Include tags match any selection; exclude tags take precedence.

</div>

<div id="saps-panel-radar" class="saps-panel" role="tabpanel" hidden>

```js
const radarControl = pillGroup(
  [["all", "All panels"], ...radarPanels.map((p) => [p.id, p.title])],
  "all"
);
const radarControlsRow = document.createElement("div");
radarControlsRow.className = "saps-controls-row";
radarControlsRow.append(radarControl);
display(radarControlsRow);
const selectedRadarPanel = Generators.input(radarControl);
```

```js
radarPanels.length === 0
  ? html`<p role="status">No radar groups available for this run.</p>`
  : renderRadarGrid(radarPanels, {selectedPanel: selectedRadarPanel})
```

Analysis by framework evaluated across application groups, computational character, and trace-derived features. Penalized speed is the geometric mean slowdown relative to the fastest framework over every problem at least one framework solved, charging failures the ${run.timeout ?? 180} s measurement timeout and capping slowdowns at 1000×. Completion is the share of problems solved relative to the framework that solved the most in that group. Larger shapes are better.

</div>

<div id="saps-panel-outcomes" class="saps-panel" role="tabpanel" hidden>

```js
const outcomeModeControl = pillGroup(
  [["all", "All outcomes"], ["failures", "Failures only"]],
  "all"
);
const outcomeScopeNote = document.createElement("span");
outcomeScopeNote.className = "saps-tag-count";
const outcomeControlsRow = document.createElement("div");
outcomeControlsRow.className = "saps-controls-row";
outcomeControlsRow.append(outcomeModeControl, outcomeScopeNote);
display(outcomeControlsRow);
const outcomeMode = Generators.input(outcomeModeControl);
```

```js
const includeSuccess = outcomeMode === "all";
const outcomeSummary = summarizeOutcomes(outcomes, orderedFrameworks, ok, {includeSuccess});
const keptCount = ok.filter(Boolean).length;
outcomeScopeNote.textContent =
  keptCount === profile.problems.length
    ? `All ${keptCount.toLocaleString()} problems`
    : `Filtered to ${keptCount.toLocaleString()} of ${profile.problems.length.toLocaleString()} problems`;

const outcomeEl = document.createElement("div");
if (outcomeSummary.totalMeasurements === 0) {
  const msg = document.createElement("p");
  msg.setAttribute("role", "status");
  msg.textContent = "No measurements match these tags.";
  outcomeEl.append(msg);
} else {
  outcomeEl.append(renderOutcomeLegend(outcomeSummary.outcomes));
  outcomeEl.append(
    Plot.plot({
      width,
      height: 360,
      marginBottom: 62,
      marginLeft: 54,
      x: {
        domain: outcomeSummary.frameworks,
        label: "Framework",
        tickRotate: -30
      },
      y: {
        domain: [0, 1],
        grid: true,
        label: "Fraction of results",
        tickFormat: (d) => `${Math.round(d * 100)}%`
      },
      marks: [
        Plot.barY(outcomeSummary.segments, {
          x: "framework",
          y1: "y0",
          y2: "y1",
          fill: "color",
          fillOpacity: "opacity",
          stroke: "#ffffff",
          strokeWidth: 0.75,
          title: (d) =>
            `${d.framework}\n${d.label}: ${d.pct.toFixed(1)}% (${d.count.toLocaleString()} / ${d.total.toLocaleString()})`
        }),
        Plot.tip(
          outcomeSummary.segments,
          Plot.pointer({
            x: "framework",
            y: (d) => (d.y0 + d.y1) / 2,
            title: (d) =>
              `${d.framework}\n${d.label}: ${d.pct.toFixed(1)}%\n${d.count.toLocaleString()} of ${d.total.toLocaleString()} runs`
          })
        ),
        Plot.ruleY([0])
      ]
    })
  );
}
display(outcomeEl);
```

Each failed run is assigned one category determined from its status and diagnostic log. Runs that go beyond the ${run.timeout ?? 180} s budget count as timeout. Other failures match the error class if possible (oom, not implemented, type error, attribute error, value error, runtime error, assertion, import error).

</div>
