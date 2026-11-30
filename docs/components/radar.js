// Per-framework radar plots mirroring results/radar_profile.py from the SAPS paper.
import {deviceClasses, frameworkColors, orderFrameworks} from "./palette.js";

export const MAX_SLOWDOWN = 1000;
const DECADES = Math.log10(MAX_SLOWDOWN);
const RINGS = [1, 2 / 3, 1 / 3, 0]; // 1x/100%, 10x/67%, 100x/33%, 1000x/0%
const POLAR_MIN = -0.2;
const POLAR_MAX = 1.0;

export const APPLICATION_GROUPS = [
  ["suite-graphs", "Iterative Graph\nAlgorithms"],
  ["suite-counting", "Counting\nand Search"],
  ["suite-solvers", "Solvers"],
  ["suite-timestepping", "Timestepping"],
  ["suite-data-analytics", "Data\nAnalytics"],
  ["suite-image-processing", "Image\nProcessing"],
  ["suite-machine-learning", "Machine\nLearning"],
  ["suite-quantum", "Quantum"],
  ["suite-microkernel", "Microkernels"]
];

export const CHARACTER_GROUPS = [
  ["suite-iterative-fixed", "Iterative,\nFixed Sparsity"],
  ["suite-iterative-dynamic", "Iterative,\nDynamic\nSparsity"],
  ["suite-semiring-fixpoints", "Semiring\nFixpoints"],
  ["suite-boolean-tensor-networks", "Boolean Tensor\nNetworks"],
  ["suite-numeric-tensor-networks", "Numeric\nTensor\nNetworks"],
  ["suite-feed-forward", "Feed-Forward\nPipelines"]
];

export const FEATURE_GROUPS = [
  ["feature-dense", "Dense"],
  ["feature-hypersparse", "Hypersparse"],
  ["feature-dynamic-sparsity", "Dynamic Sparsity"],
  ["feature-nonzero-fill", "Nonzero Fill"],
  ["feature-large-query", "Large Query"],
  ["feature-high-dimensional", "High-Dimensional"],
  ["feature-tensor", "Tensor"],
  ["feature-linalg-ops", "Linalg Ops"],
  ["feature-index-ops", "Index Ops"],
  ["feature-shape-ops", "Shape Ops"],
  ["feature-fancy-ops", "Fancy Ops"],
  ["feature-transcendental-ops", "Transcendental Ops"]
];

export const PANEL_SPECS = [
  {id: "application", title: "By application", groups: APPLICATION_GROUPS, multi: false},
  {id: "character", title: "By computational character", groups: CHARACTER_GROUPS, multi: false},
  {id: "feature", title: "By trace feature", groups: FEATURE_GROUPS, multi: true}
];

function keyOf(row) {
  return JSON.stringify([row.benchmark, row.generator, row.dataset]);
}

function problemGroups(tagSet, groups, multi) {
  if (multi) {
    return groups.filter(([tag]) => tagSet.has(tag)).map(([, label]) => label);
  }
  const match = groups.find(([tag]) => tagSet.has(tag));
  return match ? [match[1]] : [];
}

/**
 * Compute per-framework penalized speed and relative completion scores for each
 * radar panel (application, computational character, trace feature).
 */
export function computeRadarPanels(
  results,
  benchmarks,
  frameworkNames,
  {failureTime = 180, maxSlowdown = MAX_SLOWDOWN} = {}
) {
  const frameworks = orderFrameworks(frameworkNames ?? results.map((row) => row.framework));
  const problems = benchmarks.map((row) => ({
    key: keyOf(row),
    tags: new Set(
      Object.keys(row).filter(
        (col) => !["benchmark", "generator", "dataset"].includes(col) && (row[col] === true || row[col] === "true")
      )
    )
  }));
  const indices = new Map(problems.map((problem, i) => [problem.key, i]));

  // Best (minimum) valid positive runtime per (problem, framework), matching radar_profile.py.
  const timesByProblem = problems.map(() => new Map());
  for (const row of results) {
    if (row.metric !== "time") continue;
    const i = indices.get(keyOf(row));
    if (i === undefined) continue;
    const value = typeof row.value === "number" || typeof row.value === "string" ? Number(row.value) : NaN;
    if (!Number.isFinite(value) || value <= 0) continue;
    const map = timesByProblem[i];
    const prev = map.get(row.framework);
    map.set(row.framework, prev === undefined ? value : Math.min(prev, value));
  }

  return PANEL_SPECS.map((spec) => {
    const nProblems = new Map();
    const nScored = new Map();
    const solved = new Map();
    const penalizedLogSum = new Map();
    const speedLogSum = new Map();

    const ensureGroup = (label) => {
      if (!nProblems.has(label)) {
        nProblems.set(label, 0);
        nScored.set(label, 0);
        solved.set(label, Object.fromEntries(frameworks.map((fw) => [fw, 0])));
        penalizedLogSum.set(label, Object.fromEntries(frameworks.map((fw) => [fw, 0])));
        speedLogSum.set(label, Object.fromEntries(frameworks.map((fw) => [fw, 0])));
      }
    };

    problems.forEach((problem, i) => {
      const labels = problemGroups(problem.tags, spec.groups, spec.multi);
      if (labels.length === 0) return;
      const times = timesByProblem[i];
      const best = times.size > 0 ? Math.min(...times.values()) : null;

      for (const label of labels) {
        ensureGroup(label);
        nProblems.set(label, nProblems.get(label) + 1);
        if (best === null) continue;
        nScored.set(label, nScored.get(label) + 1);
        const solvedMap = solved.get(label);
        const penMap = penalizedLogSum.get(label);
        const spdMap = speedLogSum.get(label);
        for (const [fw, value] of times) {
          if (solvedMap[fw] === undefined) continue;
          solvedMap[fw] += 1;
          spdMap[fw] += Math.log(value / best);
        }
        for (const fw of frameworks) {
          const t = times.get(fw) ?? failureTime;
          const slowdown = Math.min(t / best, maxSlowdown);
          penMap[fw] += Math.log(slowdown);
        }
      }
    });

    const axes = spec.groups
      .map(([, label]) => label)
      .filter((label) => (nProblems.get(label) ?? 0) > 0)
      .map((label) => ({
        label,
        shortLabel: label.replaceAll("\n", " "),
        n: nProblems.get(label),
        nScored: nScored.get(label)
      }));

    const scores = Object.fromEntries(frameworks.map((fw) => [fw, {}]));
    for (const axis of axes) {
      const label = axis.label;
      const total = axis.n;
      const scored = axis.nScored;
      let bestCompletion = 0;
      for (const fw of frameworks) {
        const rawComp = total > 0 ? solved.get(label)[fw] / total : 0;
        if (rawComp > bestCompletion) bestCompletion = rawComp;
      }
      for (const fw of frameworks) {
        const count = solved.get(label)[fw];
        const rawCompletion = total > 0 ? count / total : 0;
        const completion = bestCompletion > 0 ? rawCompletion / bestCompletion : 0;
        const penalizedSlowdown =
          scored > 0 ? Math.exp(penalizedLogSum.get(label)[fw] / scored) : maxSlowdown;
        const penalizedSpeed = 1 / penalizedSlowdown;
        const unpenalizedSlowdown =
          count > 0 ? Math.exp(speedLogSum.get(label)[fw] / count) : null;
        scores[fw][label] = {
          solved: count,
          total,
          rawCompletion,
          completion,
          penalizedSlowdown,
          penalizedSpeed,
          unpenalizedSlowdown
        };
      }
    }

    return {
      id: spec.id,
      title: spec.title,
      axes,
      frameworks,
      scores
    };
  }).filter((panel) => panel.axes.length >= 3);
}

export function radialScale(value, maxRadius) {
  const clamped = Math.max(POLAR_MIN, Math.min(POLAR_MAX, value));
  return ((clamped - POLAR_MIN) / (POLAR_MAX - POLAR_MIN)) * maxRadius;
}

export function penalizedRadiusValue(penalizedSpeed, maxSlowdown = MAX_SLOWDOWN) {
  const decades = Math.log10(maxSlowdown);
  return 1 + Math.log10(Math.max(penalizedSpeed, 1 / maxSlowdown)) / decades;
}

function svgEl(tag, attrs = {}, textContent = null) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  if (textContent !== null) el.textContent = textContent;
  return el;
}

function axisAngles(n) {
  return Array.from({length: n}, (_, i) => (2 * Math.PI * i) / n);
}

function polarToXY(cx, cy, radius, angle) {
  // angle = 0 at top (12 o'clock), growing clockwise.
  return [cx + radius * Math.sin(angle), cy - radius * Math.cos(angle)];
}

function formatSlowdown(x) {
  if (!Number.isFinite(x)) return "—";
  if (x >= 100) return `${Math.round(x)}×`;
  if (x >= 10) return `${x.toFixed(1)}×`;
  return `${x.toFixed(2)}×`;
}

function formatPct(x) {
  return `${(100 * x).toFixed(1)}%`;
}

function createLegendRadar(panel, {size, padX, padTop, padBottom}) {
  const width = size + padX * 2;
  const height = size + padTop + padBottom;
  const cx = width / 2;
  const cy = padTop + size / 2;
  const R = size / 2;
  const svg = svgEl("svg", {
    viewBox: `0 0 ${width} ${height}`,
    class: "saps-radar-legend-svg",
    role: "img",
    "aria-label": `${panel.title} radar legend`
  });

  const angles = axisAngles(panel.axes.length);

  // Spokes
  for (const angle of angles) {
    const [x2, y2] = polarToXY(cx, cy, R, angle);
    svg.append(svgEl("line", {x1: cx, y1: cy, x2, y2, stroke: "#c9c9d4", "stroke-width": 0.75}));
  }

  // Concentric rings
  RINGS.forEach((ring, k) => {
    const r = radialScale(ring, R);
    svg.append(
      svgEl("circle", {
        cx,
        cy,
        r,
        fill: "none",
        stroke: k === 0 ? "#777" : "#c9c9d4",
        "stroke-width": k === 0 ? 1 : 0.75
      })
    );
    const y = cy - r - 2;
    const slowdownLabel = `${10 ** k}×`;
    const pctLabel = `${Math.round(ring * 100)}%`;
    svg.append(
      svgEl(
        "text",
        {
          x: cx - 3,
          y,
          "text-anchor": "end",
          "font-size": 9,
          fill: "#555"
        },
        slowdownLabel
      )
    );
    svg.append(
      svgEl(
        "text",
        {
          x: cx + 3,
          y,
          "text-anchor": "start",
          "font-size": 9,
          fill: "#555"
        },
        pctLabel
      )
    );
  });

  // Axis labels with multi-line support and radial anchor placement
  const labelRadius = R + 8;
  const fontSize = panel.axes.length <= 8 ? 10 : 9;
  const lineHeight = fontSize * 1.15;

  panel.axes.forEach((axis, i) => {
    const angle = angles[i];
    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);
    // Give the 12-o'clock spoke extra vertical clearance above the outer 1× / 100% ring labels.
    const rLabel = i === 0 ? labelRadius + 13 : labelRadius;
    const [lx, ly] = polarToXY(cx, cy, rLabel, angle);
    const anchor = sinA > 0.12 ? "start" : sinA < -0.12 ? "end" : "middle";
    const lines = [...axis.label.split("\n"), `(n=${axis.n})`];
    const blockHeight = (lines.length - 1) * lineHeight;
    let startY = ly;
    if (cosA > 0.12) {
      // Top half: align bottom of text block above point
      startY = ly - blockHeight;
    } else if (cosA < -0.12) {
      // Bottom half: align top of text block below point
      startY = ly + fontSize * 0.85;
    } else {
      // Sides: vertically center
      startY = ly - blockHeight / 2 + fontSize * 0.3;
    }
    const text = svgEl("text", {
      x: lx,
      y: startY,
      "text-anchor": anchor,
      "font-size": fontSize,
      fill: "#222"
    });
    lines.forEach((line, li) => {
      const tspan = svgEl(
        "tspan",
        {
          x: lx,
          dy: li === 0 ? 0 : lineHeight,
          fill: li === lines.length - 1 ? "#666" : "#222"
        },
        line
      );
      text.append(tspan);
    });
    svg.append(text);
  });

  return svg;
}

function createSmallRadar(panel, framework, metric, color, {size, onHover, onLeave}) {
  const pad = 4;
  const total = size + pad * 2;
  const cx = total / 2;
  const cy = total / 2;
  const R = size / 2;
  const angles = axisAngles(panel.axes.length);
  const svg = svgEl("svg", {
    viewBox: `0 0 ${total} ${total}`,
    width: total,
    height: total,
    class: "saps-radar-cell-svg",
    role: "img",
    "aria-label": `${framework} ${metric === "penalized_speed" ? "penalized speed" : "completion"} (${panel.title})`
  });

  // Spokes
  for (const angle of angles) {
    const [x2, y2] = polarToXY(cx, cy, R, angle);
    svg.append(svgEl("line", {x1: cx, y1: cy, x2, y2, stroke: "#d4d4de", "stroke-width": 0.65}));
  }

  // Rings
  RINGS.forEach((ring, k) => {
    svg.append(
      svgEl("circle", {
        cx,
        cy,
        r: radialScale(ring, R),
        fill: "none",
        stroke: k === 0 ? "#888" : "#d4d4de",
        "stroke-width": k === 0 ? 0.85 : 0.65
      })
    );
  });

  // Data polygon
  const pts = panel.axes.map((axis, i) => {
    const stat = panel.scores[framework][axis.label];
    const radial =
      metric === "penalized_speed"
        ? penalizedRadiusValue(stat.penalizedSpeed)
        : stat.completion;
    const r = radialScale(radial, R);
    return polarToXY(cx, cy, r, angles[i]);
  });

  const pointsAttr = pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  svg.append(
    svgEl("polygon", {
      points: pointsAttr,
      fill: color,
      "fill-opacity": 0.3,
      stroke: color,
      "stroke-width": 1.4,
      "stroke-linejoin": "round"
    })
  );

  // Interactive hover sectors (one invisible wedge per spoke + highlight dot)
  const dot = svgEl("circle", {
    cx: 0,
    cy: 0,
    r: 3,
    fill: color,
    stroke: "#fff",
    "stroke-width": 1.2,
    visibility: "hidden"
  });

  const step = (2 * Math.PI) / panel.axes.length;
  panel.axes.forEach((axis, i) => {
    const a0 = angles[i] - step / 2;
    const a1 = angles[i] + step / 2;
    const [x1, y1] = polarToXY(cx, cy, R + pad, a0);
    const [x2, y2] = polarToXY(cx, cy, R + pad, a1);
    const largeArc = step > Math.PI ? 1 : 0;
    const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R + pad} ${R + pad} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
    const wedge = svgEl("path", {d, fill: "transparent", style: "cursor: pointer"});
    const [px, py] = pts[i];
    wedge.addEventListener("pointerenter", (event) => {
      dot.setAttribute("cx", px.toFixed(2));
      dot.setAttribute("cy", py.toFixed(2));
      dot.setAttribute("visibility", "visible");
      onHover(event, {panel, framework, metric, axis, stat: panel.scores[framework][axis.label]});
    });
    wedge.addEventListener("pointermove", (event) => {
      onHover(event, {panel, framework, metric, axis, stat: panel.scores[framework][axis.label]});
    });
    wedge.addEventListener("pointerleave", () => {
      dot.setAttribute("visibility", "hidden");
      onLeave();
    });
    svg.append(wedge);
  });
  svg.append(dot);

  return svg;
}

/**
 * Render the combined multi-panel radar figure (matching radar/combined.pdf)
 * with interactive hover tooltips and optional single-panel zoom.
 */
export function renderRadarGrid(panels, {selectedPanel = "all"} = {}) {
  const visiblePanels =
    selectedPanel === "all" ? panels : panels.filter((panel) => panel.id === selectedPanel);
  const single = visiblePanels.length === 1;
  const frameworks = visiblePanels[0]?.frameworks ?? [];
  const colors = frameworkColors(frameworks);
  const sections = deviceClasses(frameworks);

  const root = document.createElement("div");
  root.className = `saps-radar-wrap${single ? " saps-radar-wrap--single" : ""}`;

  // Floating tooltip
  const tooltip = document.createElement("div");
  tooltip.className = "saps-radar-tooltip";
  tooltip.hidden = true;
  root.append(tooltip);

  const showTooltip = (event, {panel, framework, axis, stat}) => {
    const rect = root.getBoundingClientRect();
    tooltip.innerHTML = "";
    const title = document.createElement("div");
    title.className = "saps-radar-tooltip__title";
    title.textContent = `${framework} · ${axis.shortLabel} (n=${axis.n})`;
    const line1 = document.createElement("div");
    line1.textContent = `Penalized speed: ${formatSlowdown(stat.penalizedSlowdown)} vs best`;
    const line2 = document.createElement("div");
    line2.textContent = `Relative completion: ${formatPct(stat.completion)} (${stat.solved.toLocaleString()} / ${stat.total.toLocaleString()} = ${formatPct(stat.rawCompletion)})`;
    const line3 = document.createElement("div");
    line3.className = "saps-radar-tooltip__sub";
    line3.textContent =
      stat.unpenalizedSlowdown !== null
        ? `Solved-only geomean slowdown: ${formatSlowdown(stat.unpenalizedSlowdown)}`
        : "No problems solved in this group";
    tooltip.append(title, line1, line2, line3);
    tooltip.hidden = false;

    const x = event.clientX - rect.left + 12;
    const y = event.clientY - rect.top - 10;
    const maxLeft = Math.max(8, rect.width - tooltip.offsetWidth - 8);
    tooltip.style.left = `${Math.max(8, Math.min(x, maxLeft))}px`;
    tooltip.style.top = `${Math.max(8, y - tooltip.offsetHeight)}px`;
  };

  const hideTooltip = () => {
    tooltip.hidden = true;
  };

  const scroller = document.createElement("div");
  scroller.className = "saps-radar-scroll";

  const grid = document.createElement("div");
  grid.className = "saps-radar-grid";
  grid.style.setProperty("--panel-count", String(visiblePanels.length));
  grid.style.gridTemplateColumns = `7.5rem repeat(${visiblePanels.length}, minmax(${single ? "22rem" : "18.5rem"}, 1fr))`;

  // Row 1: Legends
  const spacer = document.createElement("div");
  grid.append(spacer);
  const legendSize = single ? 148 : 112;
  const legendPadX = single ? 105 : 88;
  const legendPadTop = single ? 66 : 60;
  const legendPadBottom = single ? 52 : 46;
  for (const panel of visiblePanels) {
    const cell = document.createElement("div");
    cell.className = "saps-radar-legend-cell";
    const heading = document.createElement("div");
    heading.className = "saps-radar-panel-title";
    heading.textContent = panel.title;
    cell.append(
      heading,
      createLegendRadar(panel, {
        size: legendSize,
        padX: legendPadX,
        padTop: legendPadTop,
        padBottom: legendPadBottom
      })
    );
    grid.append(cell);
  }

  // Row 2: Metric column headers
  grid.append(document.createElement("div"));
  for (let p = 0; p < visiblePanels.length; p++) {
    const pair = document.createElement("div");
    pair.className = "saps-radar-pair-header";
    const h1 = document.createElement("span");
    h1.textContent = "Penalized speed";
    const h2 = document.createElement("span");
    h2.textContent = "Completion";
    pair.append(h1, h2);
    grid.append(pair);
  }

  // CPU / GPU sections + framework rows
  const cellSize = single ? 112 : 82;
  for (const section of sections) {
    const sectionHeader = document.createElement("div");
    sectionHeader.className = "saps-radar-section-header";
    sectionHeader.style.gridColumn = `1 / span ${visiblePanels.length + 1}`;
    sectionHeader.textContent = section.device;
    grid.append(sectionHeader);

    for (const fw of section.frameworks) {
      const label = document.createElement("div");
      label.className = "saps-radar-fw-label";
      const swatch = document.createElement("span");
      swatch.className = "saps-radar-swatch";
      swatch.style.backgroundColor = colors[fw];
      label.append(swatch, document.createTextNode(fw));
      grid.append(label);

      for (const panel of visiblePanels) {
        const pair = document.createElement("div");
        pair.className = "saps-radar-pair";
        pair.append(
          createSmallRadar(panel, fw, "penalized_speed", colors[fw], {
            size: cellSize,
            onHover: showTooltip,
            onLeave: hideTooltip
          }),
          createSmallRadar(panel, fw, "completion", colors[fw], {
            size: cellSize,
            onHover: showTooltip,
            onLeave: hideTooltip
          })
        );
        grid.append(pair);
      }
    }
  }

  scroller.append(grid);
  root.append(scroller);
  return root;
}
