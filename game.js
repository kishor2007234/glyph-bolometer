(function () {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const core = window.BolometerCore;

  const state = {
    screen: "menu",
    progress: core.loadProgress(),
    settings: core.loadSettings(),
    level: 1,
    keys: {},
    pointer: { x: 640, y: 360, down: false },
    hover: null,
    toast: "",
    toastTime: 0,
    player: { x: 640, y: 560, radius: 18, facing: 1, walking: false },
    network: { nodes: [], rails: [], selectedNode: null },
    sensor: { angle: -Math.PI / 2, range: 420, active: 0, lock: 0 },
    runtime: null,
    wind: { direction: 1, intensity: 0, time: 0 },
    lastTime: performance.now()
  };

  const buttons = [];
  const LEVELS = {
    1: {
      name: "Sandswept Court",
      wind: 0,
      time: 240,
      sources: [{ x: 960, y: 300, detected: false }],
      obelisks: [{ x: 330, y: 560, active: true }],
      nodes: [
        { x: 430, y: 585, charge: "", target: "+", railId: "r1", rail: null, valid: false, selected: false },
        { x: 520, y: 585, charge: "", target: "-", railId: "r2", rail: null, valid: false, selected: false }
      ],
      rails: [
        { id: "r1", x1: 390, y1: 510, x2: 390, y2: 610, occupied: false },
        { id: "r2", x1: 560, y1: 510, x2: 560, y2: 610, occupied: false }
      ]
    },
    2: {
      name: "Twin-Chamber Gallery",
      wind: 1,
      time: 220,
      sources: [{ x: 900, y: 280, detected: false }, { x: 1080, y: 390, detected: false }],
      obelisks: [{ x: 280, y: 560, active: true }, { x: 650, y: 560, active: true }],
      nodes: [
        { x: 380, y: 585, charge: "", target: "+", railId: "r1", rail: null, valid: false, selected: false },
        { x: 470, y: 585, charge: "", target: "-", railId: "r2", rail: null, valid: false, selected: false },
        { x: 560, y: 585, charge: "", target: "+", railId: "r3", rail: null, valid: false, selected: false }
      ],
      rails: [
        { id: "r1", x1: 360, y1: 500, x2: 360, y2: 610, occupied: false },
        { id: "r2", x1: 470, y1: 500, x2: 470, y2: 610, occupied: false },
        { id: "r3", x1: 580, y1: 500, x2: 580, y2: 610, occupied: false }
      ]
    },
    3: {
      name: "Deep Chamber Vault",
      wind: 1,
      time: 200,
      sources: [{ x: 860, y: 250, detected: false }, { x: 1020, y: 340, detected: false }, { x: 1120, y: 480, detected: false }],
      obelisks: [{ x: 220, y: 560, active: true }, { x: 470, y: 560, active: true }, { x: 720, y: 560, active: true }],
      nodes: [
        { x: 320, y: 585, charge: "", target: "+", railId: "r1", rail: null, valid: false, selected: false },
        { x: 410, y: 585, charge: "", target: "-", railId: "r2", rail: null, valid: false, selected: false },
        { x: 500, y: 585, charge: "", target: "+", railId: "r3", rail: null, valid: false, selected: false },
        { x: 590, y: 585, charge: "", target: "-", railId: "r4", rail: null, valid: false, selected: false }
      ],
      rails: [
        { id: "r1", x1: 300, y1: 500, x2: 300, y2: 610, occupied: false },
        { id: "r2", x1: 390, y1: 500, x2: 390, y2: 610, occupied: false },
        { id: "r3", x1: 480, y1: 500, x2: 480, y2: 610, occupied: false },
        { id: "r4", x1: 570, y1: 500, x2: 570, y2: 610, occupied: false }
      ]
    },
    4: {
      name: "Tempest Monolith Court",
      wind: 3,
      time: 180,
      sources: [{ x: 820, y: 260, detected: false }, { x: 940, y: 330, detected: false }, { x: 1080, y: 420, detected: false }, { x: 1150, y: 520, detected: false }],
      obelisks: [{ x: 180, y: 560, active: true }, { x: 430, y: 560, active: true }, { x: 680, y: 560, active: true }],
      nodes: [
        { x: 300, y: 585, charge: "", target: "+", railId: "r1", rail: null, valid: false, selected: false },
        { x: 390, y: 585, charge: "", target: "-", railId: "r2", rail: null, valid: false, selected: false },
        { x: 480, y: 585, charge: "", target: "+", railId: "r3", rail: null, valid: false, selected: false },
        { x: 570, y: 585, charge: "", target: "-", railId: "r4", rail: null, valid: false, selected: false }
      ],
      rails: [
        { id: "r1", x1: 280, y1: 500, x2: 280, y2: 610, occupied: false },
        { id: "r2", x1: 370, y1: 500, x2: 370, y2: 610, occupied: false },
        { id: "r3", x1: 460, y1: 500, x2: 460, y2: 610, occupied: false },
        { id: "r4", x1: 550, y1: 500, x2: 550, y2: 610, occupied: false }
      ]
    },
    5: {
      name: "The Obelisk Crown",
      wind: 4,
      time: 160,
      sources: [{ x: 800, y: 230, detected: false }, { x: 920, y: 300, detected: false }, { x: 1040, y: 390, detected: false }, { x: 1140, y: 500, detected: false }, { x: 1180, y: 290, detected: false }],
      obelisks: [{ x: 160, y: 560, active: true }, { x: 380, y: 560, active: true }, { x: 600, y: 560, active: true }, { x: 820, y: 560, active: true }],
      nodes: [
        { x: 250, y: 585, charge: "", target: "+", railId: "r1", rail: null, valid: false, selected: false },
        { x: 340, y: 585, charge: "", target: "-", railId: "r2", rail: null, valid: false, selected: false },
        { x: 430, y: 585, charge: "", target: "+", railId: "r3", rail: null, valid: false, selected: false },
        { x: 520, y: 585, charge: "", target: "-", railId: "r4", rail: null, valid: false, selected: false },
        { x: 610, y: 585, charge: "", target: "+", railId: "r5", rail: null, valid: false, selected: false }
      ],
      rails: [
        { id: "r1", x1: 230, y1: 500, x2: 230, y2: 610, occupied: false },
        { id: "r2", x1: 320, y1: 500, x2: 320, y2: 610, occupied: false },
        { id: "r3", x1: 410, y1: 500, x2: 410, y2: 610, occupied: false },
        { id: "r4", x1: 500, y1: 500, x2: 500, y2: 610, occupied: false },
        { id: "r5", x1: 590, y1: 500, x2: 590, y2: 610, occupied: false }
      ]
    }
  };
  const environment = {
    clouds: [
      { x: 120, y: 105, speed: 5 },
      { x: 650, y: 155, speed: 7 },
      { x: 1050, y: 85, speed: 4 }
    ],
    sand: Array.from({ length: 42 }, (_, i) => ({
      x: (i * 137) % 1280,
      y: 380 + (i * 53) % 300,
      size: 1 + (i % 3),
      speed: 18 + (i % 9) * 3
    }))
  };

  function setScreen(screen) {
    state.screen = screen;
  }

  function addButton(label, x, y, w, h, action) {
    const rect = { label, x, y, w, h, action };
    buttons.push(rect);
  }

  let audioContext = null;
  function playTone(frequency, duration, type) {
    if (!state.settings.sound) return;
    try {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.frequency.value = frequency;
      oscillator.type = type || "sine";
      gain.gain.setValueAtTime(0.08, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration);
    } catch (_) {}
  }

  function drawText(text, x, y, size, align, color, font) {
    ctx.save();
    ctx.fillStyle = color || "#f7e0a5";
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.font = (font || "Georgia") && `${size}px ${font || "Georgia"}`;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawButton(button) {
    const hover = state.hover === button;
    ctx.fillStyle = hover ? "rgba(255,182,72,.28)" : "rgba(15,18,24,.86)";
    ctx.strokeStyle = hover ? "#ffd36a" : "#a87844";
    ctx.lineWidth = 2;
    ctx.fillRect(button.x, button.y, button.w, button.h);
    ctx.strokeRect(button.x, button.y, button.w, button.h);
    drawText(button.label, button.x + button.w / 2, button.y + button.h / 2, 24, "center", "#fff1bd");
  }

  function drawEnvironment() {
    ctx.fillStyle = "#c7a269";
    ctx.fillRect(0, 500, 1280, 220);

    ctx.fillStyle = "#6f5540";
    ctx.fillRect(0, 630, 1280, 90);
    ctx.fillStyle = "#a27c50";
    ctx.fillRect(90, 370, 210, 260);
    ctx.fillRect(980, 330, 220, 300);

    ctx.fillStyle = "#d2b17b";
    ctx.beginPath();
    ctx.moveTo(90, 370);
    ctx.lineTo(195, 300);
    ctx.lineTo(300, 370);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(980, 330);
    ctx.lineTo(1090, 260);
    ctx.lineTo(1200, 330);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#7d6348";
    ctx.lineWidth = 4;
    for (let x = 105; x <= 285; x += 45) {
      ctx.beginPath();
      ctx.moveTo(x, 410);
      ctx.lineTo(x, 620);
      ctx.stroke();
    }

    ctx.fillStyle = "#15171b";
    ctx.fillRect(170, 470, 60, 160);
    ctx.fillRect(1050, 430, 70, 200);
  }

  function drawHeatSource(source) {
    ctx.save();
    ctx.globalAlpha = source.detected ? 0.9 : 0.18;
    ctx.fillStyle = source.detected ? "#ff9b45" : "#ff6a2d";
    ctx.beginPath();
    ctx.arc(source.x, source.y, source.detected ? 12 : 8, 0, Math.PI * 2);
    ctx.fill();
    if (source.detected) {
      ctx.strokeStyle = "rgba(255,180,72,.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(source.x, source.y, 20 + Math.sin(state.lastTime / 100) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawObelisk(obelisk) {
    ctx.save();
    ctx.translate(obelisk.x, obelisk.y);
    ctx.fillStyle = "#86694c";
    ctx.beginPath();
    ctx.moveTo(-22, 48);
    ctx.lineTo(-22, -42);
    ctx.lineTo(0, -74);
    ctx.lineTo(22, -42);
    ctx.lineTo(22, 48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#b18c5e";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#c6a778";
    ctx.fillRect(-14, -34, 28, 12);
    ctx.fillStyle = obelisk.active ? "#8ff2dd" : "#5b6c70";
    ctx.beginPath();
    ctx.arc(0, -40, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSensorAim(origin) {
    if (!origin) return;
    const endX = origin.x + Math.cos(state.sensor.angle) * state.sensor.range;
    const endY = origin.y + Math.sin(state.sensor.angle) * state.sensor.range;
    const gradient = ctx.createLinearGradient(origin.x, origin.y, endX, endY);
    gradient.addColorStop(0, "rgba(137,242,220,.65)");
    gradient.addColorStop(1, "rgba(137,242,220,0)");
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y - 35);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawNetwork() {
    for (const rail of state.network.rails) {
      ctx.strokeStyle = rail.occupied ? "#ffcf67" : "#5c6470";
      ctx.lineWidth = rail.occupied ? 8 : 5;
      ctx.beginPath();
      ctx.moveTo(rail.x1, rail.y1);
      ctx.lineTo(rail.x2, rail.y2);
      ctx.stroke();
    }
    for (const node of state.network.nodes) {
      ctx.fillStyle = node.charge === "+" ? "#ff725e" : node.charge === "-" ? "#67aaff" : "#b9bec6";
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.selected ? 15 : 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff1bd";
      ctx.lineWidth = node.selected ? 3 : 1;
      ctx.stroke();
      drawText(node.charge || "0", node.x, node.y, 13, "center", "#10131a", "sans-serif");
      if (node.rail) {
        ctx.strokeStyle = node.valid ? "#79f0b5" : "#ff7777";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(node.rail.x1, node.rail.y1);
        ctx.stroke();
      }
    }
  }

  function checkPuzzleVictory() {
    if (!state.runtime) return false;
    const heatComplete = heatMapPercent() === 100;
    const networkComplete = validateNetwork();
    return heatComplete && networkComplete;
  }

  function heatMapPercent() {
    if (!state.runtime || state.runtime.sources.length === 0) return 0;
    const detected = state.runtime.sources.filter((source) => source.detected).length;
    return Math.round(detected / state.runtime.sources.length * 100);
  }

  function startLevel(level) {
    if (level > state.progress.highestUnlocked) {
      state.toast = "Complete the previous level first.";
      state.toastTime = 2;
      return;
    }
    const config = LEVELS[level];
    if (!config) return;
    state.level = level;
    state.screen = "game";
    state.player.x = 640;
    state.player.y = 560;
    state.runtime = {
      time: config.time,
      completed: false,
      sources: config.sources.map((s) => ({ ...s })),
      obelisks: config.obelisks.map((o) => ({ ...o }))
    };
    state.network.nodes = config.nodes.map((n) => ({ ...n }));
    state.network.rails = config.rails.map((r) => ({ ...r }));
    state.network.selectedNode = null;
    state.sensor.angle = -Math.PI / 2;
    state.sensor.active = 0;
    state.sensor.lock = 0;
    state.wind.intensity = config.wind;
  }

  function drawGame() {
    ctx.fillStyle = "#9e7c56";
    ctx.fillRect(0, 72, 1280, 648);
    ctx.fillStyle = "#c1a16f";
    ctx.fillRect(0, 620, 1280, 100);
    ctx.fillStyle = "#17191d";
    ctx.fillRect(780, 330, 300, 290);
    for (const obelisk of state.runtime.obelisks) drawObelisk(obelisk);
    for (const source of state.runtime.sources) drawHeatSource(source);
    drawNetwork();
    drawPlayer();
    drawSensorAim(state.runtime.obelisks[state.sensor.active]);
    drawWind();
    drawHUD();
    drawHeatMap();
    drawChargeLegend();
    const instruction = state.level === 1
      ? "Aim at the glowing chamber. E near each node to set charges."
      : state.level === 3
        ? "Coordinate Tab-switched sensors; every heat source and rail must be correct."
        : state.level === 4
          ? "Counter the moving wind while mapping four heat sources."
          : state.level === 5
            ? "Final challenge: map five chambers, counter strong wind, and complete the Crown network."
            : "Tab to switch sensors. Map every chamber and balance all node charges.";
    drawText(instruction, 640, 680, 18, "center", "#fff1bd");
  }

  function drawHUD() {
    if (!state.runtime) return;
    ctx.fillStyle = "rgba(11,15,20,.92)";
    ctx.fillRect(0, 0, 1280, 72);
    ctx.strokeStyle = "#806b50";
    ctx.beginPath();
    ctx.moveTo(0, 72);
    ctx.lineTo(1280, 72);
    ctx.stroke();
    drawText(`LEVEL ${state.level}`, 28, 36, 24, "left", "#ffcf67");
    drawText(`MAP ${heatMapPercent()}%`, 230, 36, 20, "left", "#fff1bd");
    drawText(`HEAT ${state.runtime.sources.filter((s) => s.detected).length}/${state.runtime.sources.length}`, 430, 36, 20, "left", "#ff9b45");
    drawText(`LINKS ${state.network.nodes.filter((n) => n.valid).length}/${state.network.nodes.length}`, 650, 36, 20, "left", "#79f0b5");
    drawText(`WIND ${state.wind.intensity}`, 865, 36, 20, "left", "#d8c59c");
    drawText(`SENSOR ${state.sensor.active + 1}/${state.runtime.obelisks.length}`, 950, 36, 18, "left", "#8ff2dd");
    drawText(`TIME ${Math.max(0, Math.ceil(state.runtime.time))}`, 1040, 36, 20, "left", "#fff1bd");
  }

  function drawChargeLegend() {
    ctx.fillStyle = "rgba(18,24,30,.88)";
    ctx.fillRect(1030, 90, 230, 132);
    ctx.strokeStyle = "#806b50";
    ctx.strokeRect(1030, 90, 230, 132);
    drawText("NODE CHARGES", 1052, 118, 16, "left", "#d6bd86");
    ctx.fillStyle = "#ff725e";
    ctx.beginPath();
    ctx.arc(1060, 155, 10, 0, Math.PI * 2);
    ctx.fill();
    drawText("Positive (+)", 1080, 155, 17, "left", "#fff1bd");
    ctx.fillStyle = "#67aaff";
    ctx.beginPath();
    ctx.arc(1060, 190, 10, 0, Math.PI * 2);
    ctx.fill();
    drawText("Negative (-)", 1080, 190, 17, "left", "#fff1bd");
  }

  function drawHeatMap() {
    if (!state.runtime) return;
    const percent = heatMapPercent();
    ctx.fillStyle = "rgba(18,24,30,.88)";
    ctx.fillRect(20, 90, 230, 132);
    ctx.strokeStyle = "#806b50";
    ctx.strokeRect(20, 90, 230, 132);
    drawText("HEAT MAP", 42, 118, 16, "left", "#d6bd86");
    ctx.fillStyle = "#3a4047";
    ctx.fillRect(42, 145, 186, 16);
    ctx.fillStyle = "#ff9b45";
    ctx.fillRect(42, 145, 186 * percent / 100, 16);
    drawText(`${percent}% MAPPED`, 42, 185, 20, "left", "#fff1bd");
  }

  function drawPlayer() {
    const player = state.player;
    const bob = player.walking ? Math.sin(state.lastTime / 90) * 3 : 0;
    ctx.save();
    ctx.translate(player.x, player.y + bob);
    ctx.scale(player.facing, 1);
    ctx.fillStyle = "#2d4552";
    ctx.beginPath();
    ctx.arc(0, -20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#b98048";
    ctx.fillRect(-10, -8, 20, 28);
    ctx.fillStyle = "#e0c18a";
    ctx.fillRect(-16, 20, 10, 22);
    ctx.fillRect(6, 20, 10, 22);
    ctx.fillStyle = "#d4a04a";
    ctx.fillRect(-13, -31, 26, 8);
    ctx.restore();
  }

  function playerHitsSolid(x, y) {
    if (x < 35 || x > 1245 || y < 300 || y > 650) return true;
    return false;
  }

  function updateWind(dt) {
    state.wind.time += dt;
    state.wind.direction = Math.sin(state.wind.time * 0.7) >= 0 ? 1 : -1;
  }

  function drawWind() {
    if (state.wind.intensity <= 0) return;
    ctx.save();
    ctx.strokeStyle = "rgba(238,210,160,.5)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const y = 270 + i * 28;
      const x = ((state.wind.time * (45 + state.wind.intensity * 18) + i * 110) % 1400) - 80;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + state.wind.direction * (40 + state.wind.intensity * 9), y + 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function detectHeat(dt) {
    if (state.screen !== "game" || !state.runtime) return;
    const origin = state.runtime.obelisks[state.sensor.active];
    if (!origin) return;
    let found = false;
    for (const source of state.runtime.sources) {
      const dx = source.x - origin.x;
      const dy = source.y - (origin.y - 35);
      const distance = Math.sqrt(dx * dx + dy * dy);
      const angleTo = Math.atan2(dy, dx);
      const windDrift = state.wind.intensity * state.wind.direction * 0.012 * Math.sin(state.wind.time * 2);
      let difference = Math.abs(angleTo - (state.sensor.angle + windDrift));
      if (difference > Math.PI) difference = Math.PI * 2 - difference;
      if (distance <= state.sensor.range && difference < 0.12) {
        found = true;
        state.sensor.lock = Math.min(1, state.sensor.lock + dt * 0.8);
        if (state.sensor.lock >= 1) source.detected = true;
      }
    }
    if (!found) state.sensor.lock = Math.max(0, state.sensor.lock - dt * 0.6);
  }

  function validateNetwork() {
    let validCount = 0;
    for (const node of state.network.nodes) {
      node.valid = !!node.rail && node.charge === node.target;
      if (node.valid) validCount++;
    }
    for (const rail of state.network.rails) {
      const onRail = state.network.nodes.filter((node) => node.rail === rail && node.charge);
      const charges = new Set(onRail.map((node) => node.charge));
      if (charges.size > 1) {
        onRail.forEach((node) => { node.valid = false; });
      }
      rail.occupied = onRail.length > 0;
    }
    return validCount === state.network.nodes.length && state.network.nodes.length > 0;
  }

  function linkNearestNode() {
    if (state.screen !== "game") return;
    let nearestNode = null;
    let nearestDistance = 58;
    for (const node of state.network.nodes) {
      const distance = Math.hypot(node.x - state.player.x, node.y - state.player.y);
      if (distance < nearestDistance) {
        nearestNode = node;
        nearestDistance = distance;
      }
    }
    if (!nearestNode) {
      state.toast = "Move closer to a bolometer node.";
      state.toastTime = 2;
      return;
    }
    nearestNode.charge = nearestNode.charge === "+" ? "-" : nearestNode.charge === "-" ? "" : "+";
    nearestNode.selected = true;
    state.network.nodes.forEach((node) => {
      if (node !== nearestNode) node.selected = false;
    });
    nearestNode.rail = state.network.rails.find((rail) => rail.id === nearestNode.railId) || null;
    const valid = validateNetwork();
    playTone(nearestNode.valid ? 620 : 180, 0.12, "triangle");
    state.toast = valid ? "All rail links valid." : (nearestNode.valid ? "Node linked correctly." : "Invalid: charge or rail mismatch.");
    state.toastTime = 2.2;
  }

  function updateToast(dt) {
    if (state.toastTime > 0) {
      state.toastTime -= dt;
      ctx.fillStyle = "rgba(12,16,21,.9)";
      ctx.fillRect(390, 720 - 62, 500, 44);
      ctx.strokeStyle = "#c49a61";
      ctx.strokeRect(390, 720 - 62, 500, 44);
      drawText(state.toast, 640, 720 - 40, 18, "center", "#fff1bd");
    }
  }

  function updateRuntime(dt) {
    if (state.screen !== "game" || !state.runtime) return;
    state.runtime.time -= dt;
    if (state.runtime.time <= 0) {
      state.screen = "failed";
      state.runtime.time = 0;
      playTone(110, 0.45, "sawtooth");
    }
    if (checkPuzzleVictory() && !state.runtime.completed) {
      state.screen = "completed";
      state.runtime.completed = true;
      core.completeLevel(state.progress, state.level);
      playTone(880, 0.35, "sine");
    }
  }

  function updatePlayer(dt) {
    if (state.screen !== "game") return;
    const speed = 190 * dt;
    let dx = 0;
    let dy = 0;
    if (state.keys.a || state.keys.arrowleft) dx -= speed;
    if (state.keys.d || state.keys.arrowright) dx += speed;
    if (state.keys.w || state.keys.arrowup) dy -= speed;
    if (state.keys.s || state.keys.arrowdown) dy += speed;
    const nextX = state.player.x + dx;
    const nextY = state.player.y + dy;
    if (!playerHitsSolid(nextX, state.player.y)) state.player.x = nextX;
    if (!playerHitsSolid(state.player.x, nextY)) state.player.y = nextY;
    state.player.walking = dx !== 0 || dy !== 0;
    if (dx < 0) state.player.facing = -1;
    if (dx > 0) state.player.facing = 1;
  }

  function updateAndDrawAnimation(dt) {
    for (const cloud of environment.clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x > 1340) cloud.x = -160;
      ctx.fillStyle = "rgba(232,220,190,.16)";
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, 38, 0, Math.PI * 2);
      ctx.arc(cloud.x + 42, cloud.y - 8, 48, 0, Math.PI * 2);
      ctx.arc(cloud.x + 90, cloud.y, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,214,145,.58)";
    for (const grain of environment.sand) {
      grain.x += grain.speed * dt;
      grain.y += Math.sin(state.lastTime / 800 + grain.x) * 0.08;
      if (grain.x > 1280) grain.x = -10;
      ctx.fillRect(grain.x, grain.y, grain.size, grain.size);
    }
  }

  function drawMenu() {
    buttons.length = 0;
    const gradient = ctx.createLinearGradient(0, 0, 0, 720);
    gradient.addColorStop(0, "#4d5d75");
    gradient.addColorStop(0.58, "#b27846");
    gradient.addColorStop(1, "#d9b16f");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);
    drawEnvironment();

    ctx.fillStyle = "rgba(25,20,19,.28)";
    ctx.beginPath();
    ctx.arc(1070, 170, 95, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1d252c";
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.lineTo(230, 390);
    ctx.lineTo(410, 520);
    ctx.lineTo(650, 350);
    ctx.lineTo(860, 520);
    ctx.lineTo(1070, 390);
    ctx.lineTo(1280, 520);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.fill();

    drawText("OBELISK-ETCHING", 640, 205, 58, "center", "#fff1bd");
    drawText("BOLOMETER", 640, 265, 72, "center", "#ffbc55");
    drawText("Radiant Desert Research Network", 640, 320, 21, "center", "#ead3a1");

    addButton("PLAY", 490, 390, 300, 64, () => setScreen("levels"));
    addButton("LEVEL SELECTION", 490, 468, 300, 58, () => setScreen("levels"));
    addButton("INSTRUCTIONS", 490, 538, 300, 58, () => setScreen("instructions"));
    addButton("SETTINGS", 490, 608, 300, 58, () => setScreen("settings"));
    buttons.forEach(drawButton);
  }

  function drawLevelSelection() {
    ctx.fillStyle = "#151922";
    ctx.fillRect(0, 0, 1280, 720);
    drawText("LEVEL SELECTION", 640, 70, 46, "center");
    for (let level = 1; level <= 5; level++) {
      const x = 85 + (level - 1) * 224;
      const y = 230;
      const unlocked = level <= state.progress.highestUnlocked;
      const complete = state.progress.completed.includes(level);
      ctx.fillStyle = unlocked ? "rgba(36,43,52,.96)" : "rgba(20,22,27,.96)";
      ctx.strokeStyle = complete ? "#79f0b5" : unlocked ? "#c49a61" : "#555";
      ctx.lineWidth = complete ? 4 : 2;
      ctx.fillRect(x, y, 180, 260);
      ctx.strokeRect(x, y, 180, 260);
      drawText(`LEVEL ${level}`, x + 90, y + 56, 23, "center", unlocked ? "#fff1bd" : "#777");
      drawText(unlocked ? (complete ? "COMPLETE" : "AVAILABLE") : "LOCKED", x + 90, y + 110, 18, "center", complete ? "#79f0b5" : unlocked ? "#d8c59c" : "#777");
      if (!unlocked) drawText("X", x + 90, y + 190, 40, "center", "#777");
      if (unlocked) addButton("ENTER", x + 25, y + 200, 130, 42, () => startLevel(level));
    }
    addButton("BACK", 540, 610, 200, 58, () => setScreen("menu"));
  }

  function drawCompletionScreen() {
    ctx.fillStyle = "#18201e";
    ctx.fillRect(0, 0, 1280, 720);
    drawText(`LEVEL ${state.level} COMPLETED`, 640, 260, 58, "center", "#79f0b5");
    drawText("The monolith network has been mapped.", 640, 330, 24, "center", "#fff1bd");
    if (state.level < 5) {
      addButton(`CONTINUE TO LEVEL ${state.level + 1}`, 470, 410, 340, 64, () => startLevel(state.level + 1));
    } else {
      addButton("VIEW FINAL VICTORY", 470, 410, 340, 64, () => setScreen("victory"));
    }
    addButton("LEVEL SELECTION", 470, 490, 340, 58, () => setScreen("levels"));
  }

  function drawFailureScreen() {
    ctx.fillStyle = "#25191a";
    ctx.fillRect(0, 0, 1280, 720);
    drawText("LEVEL FAILED", 640, 250, 58, "center", "#ff7777");
    drawText("The desert heat window has closed.", 640, 320, 24, "center", "#fff1bd");
    addButton("RETRY", 470, 400, 340, 58, () => startLevel(state.level));
    addButton("RESTART LEVEL 1", 470, 470, 340, 58, () => startLevel(1));
    addButton("MAIN MENU", 470, 540, 340, 58, () => setScreen("menu"));
  }

  function drawPauseScreen() {
    ctx.fillStyle = "rgba(10,13,18,.86)";
    ctx.fillRect(0, 0, 1280, 720);
    drawText("PAUSED", 640, 250, 58, "center", "#ffcf67");
    addButton("RESUME", 470, 350, 340, 58, () => setScreen("game"));
    addButton("RESTART", 470, 420, 340, 58, () => startLevel(state.level));
    addButton("MAIN MENU", 470, 490, 340, 58, () => setScreen("menu"));
  }

  function drawVictoryScreen() {
    ctx.fillStyle = "#18231f";
    ctx.fillRect(0, 0, 1280, 720);
    drawText("FINAL VICTORY", 640, 260, 62, "center", "#79f0b5");
    drawText("The Crown of Obelisks burns bright once more.", 640, 330, 24, "center", "#fff1bd");
    addButton("PLAY AGAIN", 470, 410, 340, 58, () => startLevel(1));
    addButton("MAIN MENU", 470, 480, 340, 58, () => setScreen("menu"));
  }

  function drawPlaceholder(title, subtitle) {
    ctx.fillStyle = "#151922";
    ctx.fillRect(0, 0, 1280, 720);
    drawText(title, 640, 300, 52, "center");
    drawText(subtitle, 640, 365, 24, "center", "#d8c59c");
    addButton("BACK", 540, 430, 200, 58, () => setScreen("menu"));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    buttons.length = 0;
    if (state.screen === "menu") drawMenu();
    else if (state.screen === "game" && state.runtime) drawGame();
    else if (state.screen === "completed") {
      buttons.length = 0;
      drawCompletionScreen();
    }
    else if (state.screen === "failed") {
      buttons.length = 0;
      drawFailureScreen();
    }
    else if (state.screen === "pause") {
      buttons.length = 0;
      drawPauseScreen();
    }
    else if (state.screen === "victory") {
      buttons.length = 0;
      drawVictoryScreen();
    }
    else if (state.screen === "levels") {
      buttons.length = 0;
      drawLevelSelection();
    } else if (state.screen === "instructions") {
      buttons.length = 0;
      drawPlaceholder("INSTRUCTIONS", "A / D / W / S to move, E to interact, mouse to aim");
    } else if (state.screen === "settings") {
      buttons.length = 0;
      ctx.fillStyle = "#151922";
      ctx.fillRect(0, 0, 1280, 720);
      drawText("SETTINGS", 640, 220, 52, "center");
      addButton(state.settings.sound ? "SOUND: ON" : "SOUND: OFF", 490, 300, 300, 58, () => {
        state.settings.sound = !state.settings.sound;
        core.saveSettings(state.settings);
      });
      addButton(state.settings.music ? "MUSIC: ON" : "MUSIC: OFF", 490, 370, 300, 58, () => {
        state.settings.music = !state.settings.music;
        core.saveSettings(state.settings);
      });
      addButton("BACK", 540, 450, 200, 58, () => setScreen("menu"));
    }
    if (state.screen !== "menu") buttons.forEach(drawButton);
  }

  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    state.pointer.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    state.pointer.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    state.hover = buttons.find((button) =>
      state.pointer.x >= button.x && state.pointer.x <= button.x + button.w &&
      state.pointer.y >= button.y && state.pointer.y <= button.y + button.h
    ) || null;
    if (state.screen === "game" && state.runtime) {
      const origin = state.runtime.obelisks[state.sensor.active];
      if (origin) state.sensor.angle = Math.atan2(state.pointer.y - (origin.y - 35), state.pointer.x - origin.x);
    }
  });

  canvas.addEventListener("click", () => {
    if (state.hover && state.hover.action) {
      playTone(420, 0.08, "sine");
      state.hover.action();
    }
  });

  window.addEventListener("keydown", (event) => {
    state.keys[event.key.toLowerCase()] = true;
    if (event.key === "Escape" && state.screen === "game") setScreen("pause");
    else if (event.key === "Escape" && state.screen === "pause") setScreen("game");
    if (event.key.toLowerCase() === "r" && state.screen === "game") startLevel(state.level);
    if (event.key.toLowerCase() === "z") state.sensor.angle -= 0.12;
    if (event.key.toLowerCase() === "x") state.sensor.angle += 0.12;
    if (event.key.toLowerCase() === "e") linkNearestNode();
    if (event.key === "Tab" && state.runtime) {
      event.preventDefault();
      state.sensor.active = (state.sensor.active + 1) % state.runtime.obelisks.length;
      state.sensor.lock = 0;
    }
  });
  window.addEventListener("keyup", (event) => {
    state.keys[event.key.toLowerCase()] = false;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.screen === "game") setScreen("pause");
  });

  function loop(now) {
    const dt = Math.min(0.033, (now - state.lastTime) / 1000);
    state.lastTime = now;
    updatePlayer(dt);
    detectHeat(dt);
    updateWind(dt);
    updateRuntime(dt);
    updateToast(dt);
    draw();
    updateAndDrawAnimation(dt);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
