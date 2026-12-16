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
    toast: "",
    toastTime: 0,
    lastTime: performance.now()
  };

  function loop(now) {
    const dt = Math.min(0.033, (now - state.lastTime) / 1000);
    state.lastTime = now;
    draw();
    requestAnimationFrame(loop);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#10151e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  window.addEventListener("keydown", (event) => {
    state.keys[event.key.toLowerCase()] = true;
  });
  window.addEventListener("keyup", (event) => {
    state.keys[event.key.toLowerCase()] = false;
  });

  requestAnimationFrame(loop);
})();
