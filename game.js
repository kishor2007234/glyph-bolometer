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
    lastTime: performance.now()
  };

  const buttons = [];

  function setScreen(screen) {
    state.screen = screen;
  }

  function addButton(label, x, y, w, h, action) {
    const rect = { label, x, y, w, h, action };
    buttons.push(rect);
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

  function drawMenu() {
    buttons.length = 0;
    const gradient = ctx.createLinearGradient(0, 0, 0, 720);
    gradient.addColorStop(0, "#4d5d75");
    gradient.addColorStop(0.58, "#b27846");
    gradient.addColorStop(1, "#d9b16f");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);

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

  function drawPlaceholder(title, subtitle) {
    ctx.fillStyle = "#151922";
    ctx.fillRect(0, 0, 1280, 720);
    drawText(title, 640, 300, 52, "center");
    drawText(subtitle, 640, 365, 24, "center", "#d8c59c");
    addButton("BACK", 540, 430, 200, 58, () => setScreen("menu"));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (state.screen === "menu") drawMenu();
    else if (state.screen === "levels") {
      buttons.length = 0;
      drawPlaceholder("LEVEL SELECTION", "Five ancient chambers await");
    } else if (state.screen === "instructions") {
      buttons.length = 0;
      drawPlaceholder("INSTRUCTIONS", "A / D / W / S to move, E to interact, mouse to aim");
    } else if (state.screen === "settings") {
      buttons.length = 0;
      drawPlaceholder("SETTINGS", "Sound and Music enabled");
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
  });

  canvas.addEventListener("click", () => {
    if (state.hover && state.hover.action) state.hover.action();
  });

  window.addEventListener("keydown", (event) => {
    state.keys[event.key.toLowerCase()] = true;
  });
  window.addEventListener("keyup", (event) => {
    state.keys[event.key.toLowerCase()] = false;
  });

  function loop(now) {
    state.lastTime = now;
    draw();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
