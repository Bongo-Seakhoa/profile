// The registered eye and clasp positions refer to the 288 × 432 resting cels.
const details = {
  ren: [152, 79, 180, 132, "#f3a965", 4.8],
  zayd: [152, 77, 180, 132, "#d48842", 4.2],
  zuri: [146, 84, 171, 140, "#b46733", 5.2],
  priya: [146, 75, 174, 131, "#e49851", 4.9],
  avery: [151, 75, 164, 201, "#ffc783", 5.4],
  nia: [146, 85, 158, 159, "#a9602f", 6],
  lucia: [147, 90, 175, 143, "#d68b48", 4.6],
  manu: [145, 71, 190, 220, "#bc682f", 5.7],
  amani: [141, 79, 173, 129, "#93451d", 4.7],
  sol: [149, 80, 175, 207, "#ed9f60", 4.35],
  hana: [141, 77, 154, 165, "#f2b677", 5.9],
  mateo: [141, 74, 145, 204, "#a5582d", 5.05],
};
const smooth = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const TAU = Math.PI * 2;
const { sin, cos } = Math;
const ink = "#210f23",
  honey = "#ffc83e",
  bright = "#fff8d5",
  spark = "#69fffd";
const noise = (n) => {
  const s = sin(n * 78.233 + 3.718) * 43758.55;
  return s - Math.floor(s);
};

// The first beat touches each guide's own tool. The following three are
// registered cels, with an individual lift, impact and origin for the light.
const powers = {
  amani: ["Sunstone", "#ffce45", 90, 1],
  ren: ["Bead cascade", "#57f6c0", 58, 0.25, 48, -330, 1, 7, 8],
  zayd: ["True north", "#5ff5ed", 0, 0.32, 68, -310, 0, 6, 1],
  zuri: ["Living atlas", "#ffc353", 65, 0.45, 38, -262, 1, 7, 8],
  priya: ["Lantern vigil", "#ff9531", 88, 0.22, 95, -317, 0, 7, 8],
  avery: ["Prism light", "#ace4ff", 0, 0.5, 59, -375, 0, 6, 1],
  nia: ["Paper flock", "#fff6d2", 0, 0, 56, -284, 0, 0, 1],
  lucia: ["Ink wings", "#ff7592", 0, 0.14, -61, -286, 0, 6, 1],
  mateo: ["Clockwork", "#ffc153", 0, 0.68, 66, -330, 0, 5, 1],
  hana: ["Spring bough", "#ffacbd", 0, 0, 36, -295, 2, 0, 1],
  sol: ["Resonance", "#e596ff", 0, 0.44, 6, -351, 9, 10, 11],
  manu: ["Fault line", "#ffa331", 0, 1.66, 39, -270, 2, 5, 6],
};
// Short movements belong to the shoulders and scarf. The feet, cane tip
// and prosthesis stay on their original ground marks.
export function makeCompanion({
  host,
  scenery,
  load,
  motion,
  terrain,
  announce,
}) {
  const gaze = document.createElement("span"),
    gem = document.createElement("span");
  const shoulders = document.createElement("span"),
    upper = new window.Image(),
    grip = new window.Image();
  grip.className = "guide-grip";
  grip.alt = "";
  shoulders.className = "guide-breath";
  shoulders.setAttribute("aria-hidden", "true");
  upper.alt = "";
  gaze.className = "guide-eyes";
  gem.className = "guide-clasp";
  shoulders.append(upper, grip, gaze, gem);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "guide-charge";
  button.hidden = true;
  button.setAttribute("data-charge-guide", "");
  const stage = document.createElement("canvas");
  stage.className = "guide-current";
  stage.hidden = true;
  stage.setAttribute("aria-hidden", "true");
  host.append(shoulders, stage, button);
  let c,
    art,
    raf,
    timer,
    shake,
    step = 0,
    target = 0,
    born = 0,
    last = 0;
  let beats = [],
    id,
    actor,
    request = 0;
  function reset() {
    window.cancelAnimationFrame(raf);
    window.clearTimeout(timer);
    shake?.cancel();
    shake = null;
    step = target = 0;
    beats = [];
    stage.hidden = true;
    delete host.dataset.charge;
    delete host.dataset.powerPhase;
    if (c) {
      stage.width = stage.height = 1;
      c = null;
    }
  }
  async function rest(name, guide) {
    if (id === name && art) return;
    const pending = ++request;
    reset();
    button.hidden = true;
    id = name;
    actor = guide;
    art = null;
    delete host.dataset.rigged;
    if (!details[id]) {
      delete host.dataset.atEase;
      return;
    }
    host.dataset.atEase = id;
    const [x, y, gx, gy, color, seconds] = details[id];
    for (const [el, u, v] of [
      [gaze, x, y],
      [gem, gx, gy],
    ]) {
      el.style.left = (u / 288) * 100 + "%";
      el.style.top = (v / 432) * 100 + "%";
    }
    gaze.style.color = color;
    host.style.setProperty("--rest-time", seconds + "s");
    const [title] = powers[id];
    const label = actor.name + " • " + title;
    button.setAttribute(
      "aria-label",
      "Charge " + actor.name + "’s " + title + ". Press up to four times.",
    );
    button.title = label + " • Tap up to four times";
    upper.onload = () => {
      if (pending === request) host.dataset.rigged = "";
    };
    upper.src = host.querySelector("[data-companion-image]").src;
    // Only lift a hand where the resting drawing actually grips a strap.
    const hand = {
      ren: [129, 207],
      zuri: [124, 207],
      avery: [156, 157],
      lucia: [118, 210],
      sol: [131, 218],
      manu: [123, 192],
    }[id];
    grip.hidden = !hand;
    if (hand) {
      grip.style.setProperty(
        "--grip",
        (hand[0] / 288) * 100 + "% " + (hand[1] / 432) * 100 + "%",
      );
      grip.src = upper.src;
    }
    const paths =
      id === "amani"
        ? ["spark", "focus", "flare", "rise"].map(
            (n) => "./ink/amani-" + n + ".webp",
          )
        : [actor.poses.present, actor.ink.sheet];
    const results = await Promise.all(paths.map(load));
    if (pending !== request || !results.every((r) => r.loaded)) return;
    art = results.map((r) => r.image);
    button.hidden = false;
  }
  function advance(now, active) {
    step++;
    born = now;
    host.dataset.charge = String(step);
    if (!active) return;
    if (step === 4) {
      last = now;
      host.dataset.powerPhase = "hold";
      return;
    }
    beats.push({ time: now, power: step });
    impactScene();
  }
  function impactScene() {
    const impact = powers[id][3];
    if (step > 1 && impact) {
      shake?.cancel();
      const f = impact * (step === 4 ? 4.8 : step === 3 ? 2.7 : 1.45);
      shake = scenery.animate(
        [
          [0, 0],
          [-1, 0.35],
          [0.7, -0.6],
          [-0.44, 0.25],
          [0.24, 0],
          [0, 0],
        ].map(([x, y]) => ({ translate: x * f + "px " + y * f + "px" })),
        { duration: step === 4 ? 340 : 235, easing: "ease-out" },
      );
    }
  }
  function paint(now) {
    const active = motion();
    // Never skip the burst or landing when frames are dropped.
    if (active && step === 4) {
      const phase = host.dataset.powerPhase;
      const limit =
        phase === "hold" ? 1341 : phase === "burst" ? 2041 : Infinity;
      if (now - born > limit) last = born = now - limit;
    }
    if (now - last > (active ? 2850 : 2100)) {
      reset();
      return;
    }
    if (step < target && (step === 0 || now - born >= 165 || !active))
      advance(now, active);
    if (!step) return;
    const release = active ? smooth(2040, 2800, now - last) : 0;
    const elapsed = (now - born) / 1000;
    const full = step === 4;
    if (full && active) {
      if (elapsed >= 1.34 && host.dataset.powerPhase === "hold") {
        host.dataset.powerPhase = "burst";
        impactScene();
        if (id === "amani") beats.push({ time: now, power: 4 });
      } else if (elapsed > 2.04 && host.dataset.powerPhase === "burst")
        host.dataset.powerPhase = "settle";
    }
    const altitude = powers[id][2];
    const lift =
      full && active && altitude
        ? smooth(0.085, 0.65, elapsed) *
          (1 - release) *
          (altitude + 7 * sin(elapsed * 5))
        : 0;
    const pose = full && release > 0.88 ? 1 : full && !active ? 2 : step - 1;
    c.clearRect(-1080, -930, 2160, 1296);
    const energy = active ? (1 - release) * (0.19 + 0.2 * step) : 0.18;
    const medium = terrain();
    const tick = active ? now / 1000 : 0;
    if (full && active && elapsed >= 1.34 && elapsed < 2.18)
      finishPower(c, id, (elapsed - 1.34) / 0.84, lift, medium);
    if (id !== "amani") {
      drawPower(
        c,
        id,
        actor,
        art,
        step,
        tick,
        lift,
        active ? smooth(0, 0.27, elapsed) : 1,
        active ? release : 0,
        medium,
        active,
      );
    } else {
      if (active) {
        beats = beats.filter((b) => now - b.time < 1180);
        for (const b of beats)
          waveFront(c, (now - b.time) / 1180, b.power, medium);
        corona(c, tick, energy, lift, step);
      }
      c.save();
      c.shadowColor = active ? "#ffb11f" : "#5beee7";
      c.shadowBlur = 10 * energy;
      c.drawImage(art[pose], -144, -432 - lift, 288, 432);
      c.restore();
      if (pose === 0 || pose === 3) {
        const x = pose === 0 ? 41 : 32,
          y = pose === 0 ? -305 : -323 - lift;
        glow(c, x, y, pose === 0 ? 52 : 32, spark, energy * 0.57);
        star(c, x, y, active ? 12 + 6 * cos(tick * 9) : 8, spark);
      }
      if (active) {
        if (pose >= 2) gazeLight(c, pose, lift, energy, tick);
        arcs(c, tick, energy, lift, step);
      }
    }
    if (full && active && elapsed >= 0.46 && elapsed < 1.34)
      gatherPower(c, id, elapsed, lift);
    if (active) raf = window.requestAnimationFrame(paint);
    else timer = window.setTimeout(reset, 2100);
  }
  function charge() {
    if (!art || button.hidden || host.inert) return;
    const now = performance.now();
    if (target === 4) return;
    if (now - last >= 2040) reset();
    if (!c) {
      const k = Math.min(
        1.1,
        Math.max(
          0.35,
          (host.clientHeight * (window.devicePixelRatio || 1)) / 432,
        ),
      );
      stage.width = Math.round(2160 * k);
      stage.height = Math.round(1296 * k);
      c = stage.getContext("2d");
      if (!c) {
        reset();
        return;
      }
      c.setTransform(
        stage.width / 2160,
        0,
        0,
        stage.height / 1296,
        stage.width / 2,
        (stage.height * 2.15) / 3,
      );
      stage.hidden = false;
    }
    target++;
    last = now;
    window.clearTimeout(timer);
    window.cancelAnimationFrame(raf);
    paint(now);
    if (id !== "amani")
      announce(
        actor.name + " • " + powers[id][0] + ", " + target + " of four.",
      );
    else
      announce(
        [
          "Amani touches his sunstone. One of four.",
          "Amani gathers light. Two of four.",
          "The ground ripples. Three of four.",
          motion()
            ? "Full charge. Amani rises."
            : "Full charge. Amani holds his power.",
        ][target - 1],
      );
  }
  button.addEventListener("click", charge);
  button.addEventListener("keydown", (event) => {
    if (event.repeat && [" ", "Enter"].includes(event.key))
      event.preventDefault();
  });
  return { reset, rest };
}

function line(c, points, color, width, fill = false) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  if (fill) {
    c.closePath();
    c.fillStyle = color;
    c.fill();
  } else {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
}
function glow(c, x, y, r, color, strength) {
  c.save();
  c.globalAlpha *= strength;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
function star(c, x, y, r, color) {
  c.save();
  c.translate(x, y);
  line(
    c,
    [
      0,
      -1.7 * r,
      r * 0.18,
      -r * 0.19,
      1.35 * r,
      0,
      r * 0.17,
      r * 0.18,
      0,
      1.55 * r,
      -r * 0.19,
      0.22 * r,
      -1.3 * r,
      0,
      -r * 0.2,
      -r * 0.25,
    ],
    color,
    0,
    true,
  );
  c.restore();
}
function waveFront(c, u, power, medium) {
  const t = 1 - (1 - u) ** 3,
    r = 30 + t * (210 + power * 192);
  const cool = medium === "cloud" || medium === "water",
    accent = cool ? spark : medium === "heat" ? "#ff6a21" : honey;
  c.save();
  c.globalAlpha = (1 - u) ** 1.4 * 0.96;
  for (let j = 0; j < 3; j++) {
    c.beginPath();
    c.ellipse(
      0,
      0,
      r * (1 - j * 0.07),
      r * (0.145 - 0.014 * j),
      -0.014,
      0,
      TAU,
    );
    c.strokeStyle = [ink, accent, bright][j];
    c.lineWidth = (1 - u) * [9, 7, 3][j];
    c.stroke();
  }
  for (let j = 0; j < power * 10; j++) {
    const a = j * 2.4,
      x = r * cos(a) * (0.75 + 0.25 * noise(j)),
      y = sin(a) * r * 0.15 - (1 - u) * u * (240 + noise(17 + j) * 240);
    const s = (1 - u) * (0.5 + noise(j + 33));
    c.save();
    c.translate(x, y);
    c.rotate(a + u * 5);
    c.scale(s, s);
    if (cool || medium === "heat") star(c, 0, 0, 6 + noise(j) * 6, accent);
    else {
      line(c, [-8, 2, -4, -7, 7, -4, 9, 3, 2, 7], ink, 0, true);
      line(c, [-6, 0, -3, -5, 6, -3, 1, 1], honey, 0, true);
    }
    c.restore();
  }
  c.restore();
}
function corona(c, time, e, lift, power) {
  c.save();
  c.globalAlpha = e;
  glow(c, 0, -185 - lift, 340, "#ff9105", 0.88);
  glow(c, 0, 0, 220, honey, 0.69);
  if (power >= 2) {
    c.save();
    c.scale(0.83 + 0.05 * power, 0.56 + 0.108 * power);
    const p = time * 6;
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const s = sin(p * 1.6 + side),
        h = sin(p * 1.11 - side);
      const plume = new window.Path2D(
        `M0 0 Q82 12 150 -14 Q228 -37 254 -134 Q232 -104 198 -101 Q281 -203 266 ${-332 + 28 * h} Q256 -264 217 -248 Q250 -349 181 ${-535 - 28 * s} Q193 -445 147 -405 Q165 -489 106 ${-580 + 38 * h} Q122 -524 83 -482 L0 ${-676 + 26 * sin(p)}`,
      );
      c.lineWidth = 5;
      c.strokeStyle = "#23122c";
      c.stroke(plume);
      const body = c.createLinearGradient(0, -550, 0, 0);
      body.addColorStop(0, "#ff7a0ea3");
      body.addColorStop(0.55, "#ffd33dec");
      body.addColorStop(1, "#e56b1294");
      c.fillStyle = body;
      c.fill(plume);
      for (let i = 0; i < 5; i++) {
        const t = (time * (1.1 + noise(i) * 0.45) + i * 0.19) % 1;
        const x = 156 + 58 * sin(2.8 * t) + 31 * noise(i);
        const y = -t * 430 - 42,
          h = 92 + 96 * t;
        c.beginPath();
        c.moveTo(x - 71, y + 20);
        c.quadraticCurveTo(x, y - 48, x - 12, y - h);
        c.quadraticCurveTo(x + 10, y - 80, x - 11, y - 29);
        c.lineTo(x + 11, y - 63);
        c.quadraticCurveTo(x - 6, y - 23, x - 71, y + 20);
        c.fillStyle = i % 2 ? "#fff9b6" : "#ff9b0f";
        c.fill();
      }
      c.restore();
    }
    c.restore();
    glow(c, 0, -280 - lift, 247, "#ffffae", 0.86);
    const r = 130 + power * 20 + sin(time * 4) * 6;
    c.save();
    c.translate(0, -234 - lift);
    for (let i = 0; i < 2; i++) {
      c.beginPath();
      c.arc(0, 0, r - i * 10, 0, TAU);
      c.strokeStyle = i ? bright : "#48161a";
      c.lineWidth = i ? 3 : 6;
      c.stroke();
    }
    for (let i = 0; i < 24; i++) {
      c.save();
      c.rotate((TAU * i) / 24 + time * 0.23);
      if (i % 3 === 0)
        line(
          c,
          [-12, -r + 5, 0, -r - 52, 12, -r + 5, 0, -r + 17],
          "#fff9d2",
          0,
          true,
        );
      else line(c, [0, -r + 6, 0, -r - 15], bright, 4);
      c.restore();
    }
    c.restore();
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(0, 0, 180 - i * 34 + 9 * sin(time * 6), 20 - i * 5, 0, 0, TAU);
      c.fillStyle = ["#fd8c11b5", honey, bright][i];
      c.fill();
    }
  }
  for (let i = 0; i < 28; i++) {
    const u = (noise(i) + time * (0.45 + 0.4 * noise(i + 30))) % 1;
    const x =
        (i % 2 ? -1 : 1) * (84 + noise(i + 40) * 163 + 21 * sin(time * 4 + i)),
      y = -u * (480 + lift);
    line(
      c,
      [x, y, x + 12, y + u * 87],
      i % 3 ? honey : bright,
      noise(i) * 4 + 1,
    );
  }
  c.restore();
}
function gazeLight(c, pose, lift, e, time) {
  const x = pose === 3 ? 7 : 12,
    y = (pose === 3 ? -366 : -332) - lift;
  c.save();
  c.globalAlpha = e;
  for (const d of [-1, 1]) {
    const o = x + d * 7;
    glow(c, o, y, 12, "#ff240c", 0.7);
    line(c, [o - 6, y + d * 1.7, o + 6, y - d * 1.7], bright, 3.1);
    line(
      c,
      [o, y, o + d * (38 + sin(time * 7) * 9), y - 4, o + d * 13, y + 1],
      "#ff4911",
      0,
      true,
    );
  }
  c.restore();
}
function arcs(c, time, e, lift, power) {
  if (power < 2) return;
  c.save();
  c.globalAlpha = e;
  const beat = Math.floor(time * 8);
  // Successively displaced midpoints keep a bolt tied to one hand and one point on the ground.
  function bolt(x, y, tx, ty, width, seed, depth) {
    const spine = [x, y];
    function split(u, v, r, s, n, k) {
      if (n === 0) {
        spine.push(r, s);
        return;
      }
      const m = noise(k) * 0.35 + 0.32,
        d = (noise(k + 8) - 0.5) * 0.8;
      const a = u + (r - u) * m + (s - v) * d,
        b = v + (s - v) * m - (r - u) * d;
      split(u, v, a, b, n - 1, k + 7);
      split(a, b, r, s, n - 1, k + 29);
    }
    split(x, y, tx, ty, depth, seed);
    for (const [color, w] of [
      [ink, 1.48],
      [spark, 1],
      [bright, 0.44],
    ])
      line(c, spine, color, width * w);
    if (depth === 4) {
      const u = spine[14],
        v = spine[15],
        d = Math.sign(x);
      bolt(
        u,
        v,
        u + d * (44 + 115 * noise(seed + 1)),
        v + 78 * (noise(seed - 3) - 0.5),
        width * 0.44,
        seed + 20,
        2,
      );
      star(c, tx, ty, width * 1.6, bright);
    }
  }
  for (const side of [-1, 1]) {
    const release = power === 4;
    const seed = beat * 53 + side * 71;
    const x = (release ? 104 : 84) * side,
      y = (release ? -247 : -204) - lift;
    const edge = side * (166 + 135 * noise(seed + 17));
    bolt(x, y, edge, -5, 6, seed, 4);
    if (release)
      bolt(
        x,
        y,
        (224 + 62 * noise(seed + 33)) * side,
        -441 - lift - 108 * noise(seed + 7),
        4,
        seed + 17,
        4,
      );
    star(c, x, y, 15, bright);
  }
  c.restore();
}
// A single drawing pass brackets the character so foreground details can
// cross their silhouette while the main arc stays behind the face.
function drawPower(
  c,
  id,
  actor,
  art,
  level,
  t,
  lift,
  entry,
  release,
  medium,
  active,
) {
  const [, color, altitude, , propX, propY, ...cells] = powers[id];
  const final = level === 4;
  const amount = (level - 1 + entry) * (1 - release);
  const cell =
    final && altitude && release > 0.82 ? cells[1] : cells[level - 2];
  const [fx, fy, unit, ax, ay, bx, by] = actor.ink.frames[cell] || [];
  const z = 386 / unit;
  const light = (x, y, r, tint = color) => {
    glow(c, x, y, 3.8 * r, tint, 0.62);
    star(c, x, y, r, tint);
  };
  const contour = (a, fill, weight = 4) => {
    line(c, a, fill, 0, true);
    line(c, [...a, a[0], a[1]], ink, weight);
  };
  const oval = (x, y, rx, ry, col, width = 3, tilt = 0) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, tilt, 0, TAU);
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke();
  };
  const dial = (x, y, r, j, n, gear = false) => {
    c.save();
    c.translate(x, y);
    c.rotate(j);
    for (const [w, col] of [
      [10, ink],
      [5, honey],
      [1.6, bright],
    ])
      oval(0, 0, r, r, col, w);
    for (let i = 0; i < n; i++) {
      if (gear)
        contour(
          [-9, -r + 1, -7, -r - 17, 7, -r - 17, 9, -r + 1],
          i % 3 ? honey : bright,
          3,
        );
      else
        line(
          c,
          [0, -r - 3, 0, -r + (i % 4 ? 8 : 24)],
          i % 4 ? honey : bright,
          i % 4 ? 3 : 6,
        );
      c.rotate(TAU / n);
    }
    if (gear) {
      for (let i = 0; i < 6; i++) {
        line(c, [0, -r + 8, 0, -r * 0.62], bright, 5);
        c.rotate(TAU / 6);
      }
      oval(0, 0, r * 0.58, r * 0.58, honey, 5);
    }
    c.restore();
  };
  const branch = (x, y, side, reach) => {
    c.save();
    c.translate(x, y);
    c.scale(side, 1);
    const p = [],
      spots = [];
    for (let j = 0; j <= 24; j++) {
      const v = (j * reach) / 24;
      const a = 150 * sin(v * 2.35) + 27 * sin(v * 10),
        b = -v * 408;
      p.push(a, b);
      if (j % 3 === 0 && j) spots.push([a, b, j]);
    }
    line(c, p, ink, 12);
    line(c, p, "#be6947", 5);
    for (const [a, b, j] of spots) {
      c.save();
      c.translate(a, b);
      c.rotate(j * 3.1 + 0.2 * sin(t * 2 + j));
      const r = (12 + noise(j) * 14) * reach;
      contour([0, 0, 12, -r, 44, -r * 1.5, 31, -4], "#92b54d", 3);
      {
        for (let k = 0; k < 5; k++) {
          c.rotate(TAU / 5);
          contour(
            [
              0,
              0,
              -0.52 * r,
              -0.68 * r,
              -0.31 * r,
              -1.23 * r,
              0,
              -r,
              0.35 * r,
              -1.23 * r,
              0.53 * r,
              -0.63 * r,
            ],
            k % 2 ? bright : color,
            2,
          );
        }
        light(0, 0, 7);
      }
      c.restore();
    }
    c.restore();
  };
  c.save();
  c.lineJoin = "round";
  const center = -199 - lift;
  const stretch = amount / 4;
  const radius = 60 + amount * 36;
  const phase = t * 1.6;
  const sparkAtHand = (x, y) => {
    if (Number.isFinite(x)) light(x * z, y * z - lift, 12 + 3 * sin(phase * 3));
  };
  const base =
    medium === "water" ? "#87f7ee" : medium === "cloud" ? bright : honey;
  c.save();
  c.globalAlpha = 1 - release;
  if (level > 1) {
    glow(c, 0, center, 120 + amount * 55, color, 0.22 + 0.08 * amount);
    if (altitude || id === "manu" || id === "mateo") {
      for (let k = 0; k < 2; k++) {
        const r =
          (54 + amount * 25) * (1 + 0.22 * k + 0.09 * sin(phase * 2 + k));
        oval(0, 0, r, r * 0.18, ink, 7);
        oval(0, 0, r, r * 0.18, base, 3);
      }
    }
    switch (id) {
      case "ren":
        // Back half of the same spiralling strand that crosses his hands.
        beads(false);
        break;
      case "zayd": {
        dial(0, center, radius, t * 0.09, 48);
        c.save();
        c.translate(0, center);
        c.rotate(0.56 * sin(t * 2) * (1 - 0.9 * stretch) + 0.42);
        for (let i = 0; i < 4; i++) {
          c.rotate(TAU / 4);
          const tip = radius * (i === 3 ? 1.38 : 1.13);
          contour(
            [
              -24,
              -radius * 0.49,
              0,
              -tip,
              24,
              -radius * 0.49,
              0,
              -radius * 0.6,
            ],
            i === 3 ? "#ff6745" : color,
          );
          line(
            c,
            [0, -tip + 8, 19, -radius * 0.54, 0, -radius * 0.66],
            bright,
            0,
            true,
          );
        }
        c.restore();
        break;
      }
      case "zuri": {
        const trail = [];
        for (let i = 0; i <= 42; i++) {
          const a = i / 42;
          trail.push(
            -radius * 1.5 + 3 * radius * a,
            center + 136 * cos(a * 7 + t * 0.54) - 45 * a,
          );
        }
        for (const [w, col] of [
          [47, ink],
          [41, honey],
          [35, "#ffeab0"],
          [3, "#9f4d24"],
        ])
          line(c, trail, col, w);
        for (let i = 0; i < trail.length; i += 10) {
          const x = trail[i],
            y = trail[i + 1];
          oval(x, y, 6, 6, ink, 4);
          light(x, y, 6);
        }
        for (const j of [0, trail.length - 2]) {
          const x = trail[j],
            y = trail[j + 1];
          c.save();
          c.translate(x, y);
          c.rotate(
            Math.atan2(
              trail[j ? j + 1 : 3] - trail[j ? j - 1 : 1],
              trail[j ? j : 2] - trail[j ? j - 2 : 0],
            ),
          );
          contour([-9, -29, 6, -29, 8, 26, -7, 26], "#c57a38", 3);
          line(c, [-3, -26, -2, 24], bright, 5);
          oval(0, -29, 6, 3, ink, 4);
          c.restore();
        }
        break;
      }
      case "priya": {
        for (let k = 0; k < level * 2; k++) {
          const j = Math.floor(k / 2),
            x = (k % 2 ? 1 : -1) * (140 + 42 * (j % 2) + 18 * sin(k + t)),
            y = center + 124 - 109 * j + 25 * sin(k * 2 + t * 1.7);
          c.save();
          c.translate(x, y);
          c.rotate(0.12 * sin(t + k));
          c.scale(0.7 + 0.24 * sin(k + phase), 0.7 + 0.24 * sin(k + phase));
          glow(c, 0, 0, 95, color, 0.92);
          contour([-22, -26, 0, -43, 22, -26, 17, 26, 0, 36, -17, 26], color);
          contour([-24, -23, 0, -44, 24, -23], honey, 3);
          line(c, [-8, 18, -13, 1, 1, -17, 11, 10, 6, 19], bright, 0, true);
          line(c, [0, 35, 0, 59], honey, 5);
          c.restore();
        }
        break;
      }
      case "avery": {
        const x = level === 3 ? -148 : 148,
          y = center - 98;
        const s = Math.sign(x);
        for (let j = -2; j <= 2; j++) {
          const k = (j * 0.27 + 0.15 * sin(t + j * 0.36)) * stretch;
          const beam = ["#ea64fe", "#a7deff", bright, "#ffda39", "#ff7049"][
            2 + j
          ];
          const ray = [
            x,
            y - 6,
            x + s * 530,
            y + k * 530 - 23,
            x + s * 500,
            y + k * 530 + 9,
            x,
            y + 6,
          ];
          contour(ray, beam, 3);
        }
        oval(x, y, 42, 63, ink, 14, s * 0.29);
        oval(x, y, 42, 63, honey, 8, s * 0.29);
        light(x, y, 27);
        break;
      }
      case "nia": {
        for (let i = 0; i < level + 1; i++) {
          const a = (TAU * i) / (level + 1) + t * 0.42;
          const x = (radius + 63) * cos(a),
            y = center + (radius * 0.78 + 21) * sin(a) - 49;
          c.save();
          c.translate(x, y);
          c.rotate(0.17 * sin(a * 3));
          c.scale((sin(a) > 0 ? -1 : 1) * (0.78 + 0.18 * sin(i)), 0.85);
          const wing = 32 + 24 * cos(6 * t + i);
          contour(
            [-42, -6, 5, -12, 28, -33, 41, -26, 29, -25, 10, 10, -10, 15],
            bright,
            3,
          );
          contour([-13, 6, -34, -wing, 0, -20, 13, 0], color, 3);
          contour([-13, 6, 2, -13, 28, wing * 0.39], honey, 3);
          c.restore();
        }
        break;
      }
      case "lucia":
        // A stream of red ink leaves the journal, then opens into butterflies.
        for (let j = 0; j < 2; j++) {
          const trail = [];
          for (let i = 0; i <= 36; i++) {
            const a = i / 36,
              x = (142 + 68 * j) * cos(a * 5.7 + 0.3 + phase * 0.28);
            const y = -52 - a * (288 + 112 * j);
            trail.push(x, y);
            if (i % 12 === 6) {
              c.save();
              c.translate(x, y);
              c.rotate(0.35 + 0.42 * sin(t + j + i));
              c.scale(0.75 * stretch, 0.75 * stretch);
              for (let d = 0; d < 2; d++) {
                c.scale(-1, 1);
                const w = 30 + 13 * cos(8 * t + i + j);
                contour(
                  [
                    0,
                    5,
                    w * 0.44,
                    -21,
                    w,
                    -32,
                    w * 0.97,
                    -5,
                    w * 0.42,
                    4,
                    w * 0.68,
                    22,
                    w * 0.29,
                    33,
                  ],
                  color,
                  4,
                );
                line(c, [4, 0, w * 0.82, -22, w * 0.68, -6], bright, 0, true);
              }
              c.restore();
            }
          }
          line(c, trail, ink, j ? 5 : 9);
          line(c, trail, j ? bright : color, j ? 2 : 5);
        }
        break;
      case "hana":
        branch(88, 0, 1, stretch * 0.94);
        if (final) branch(-104, 0, -1, stretch * 0.54);
        break;
      case "mateo":
        // Same tooth pitch on all three wheels. Neighbours turn in opposite
        // directions and the second wheel is the only link to the third.
        dial(42, -108, 90.5, -phase, 22, true);
        if (level >= 3)
          dial(-99, -220, 72.5, 0.27 + (phase * 22) / 18, 18, true);
        if (final) dial(37, -364, 108.5, 0.0064 - (phase * 22) / 26, 26, true);
        break;
      case "sol":
        for (let d = -1; d <= 1; d += 2) {
          for (let j = 0; j < 28; j++) {
            const x = d * (100 + j * 11),
              y = -235 + 23 * sin(j * 0.26 - phase);
            const amp =
              stretch *
              (9 + 78 * (0.5 + 0.5 * cos(j * 0.68 - phase * 3)) * (1 - j / 32));
            line(c, [x, y - amp, x, y + amp], ink, 12);
            line(c, [x, y - amp, x, y + amp], j % 4 ? color : bright, 7);
          }
        }
        break;
      case "manu":
        if (level >= 3) {
          const impact = active ? smooth(0, 0.47, entry) : 1;
          for (let k = 0; k < 2; k++) {
            const r =
              80 + (k === 0 ? 378 * impact : 238 * smooth(0.28, 1, entry));
            oval(0, -6, r, r * 0.14, ink, 12);
            oval(0, -6, r, r * 0.14, base, 6);
          }
          for (let i = 0; i < 26; i++) {
            const d = i % 2 ? 1 : -1,
              x = d * (103 + noise(i) * 254),
              y =
                -15 -
                (24 + noise(i + 9) * 157) *
                  stretch *
                  (0.88 + 0.12 * sin(phase * 3 + i));
            if (medium === "water" || medium === "cloud")
              light(x, y, 5 + 12 * noise(i), base);
            else {
              c.save();
              c.translate(x, y);
              c.rotate(i * 0.7 + t * 0.3);
              const n = 0.45 + 1.1 * noise(i + 11);
              c.scale(n, n);
              contour([-17, -9, -5, -22, 19, -3, 8, 16, -14, 10], "#834327");
              line(c, [-17, -9, -5, -22, 19, -3, -5, -11], honey, 0, true);
              c.restore();
            }
            line(c, [x, -8, x * 0.75, -4, x * 0.6, 7, x * 0.38, 6], honey, 3);
          }
        }
    }
  }
  c.restore();
  function beads(front) {
    for (let i = 0; i < 34; i++) {
      const a = i * 0.44 + phase;
      if ((sin(a) > 0 && i < 23) !== front) continue;
      const x = radius * cos(a),
        y = -23 - 12 * i - lift + 24 * sin(a);
      const n = 9 + 4 * sin(a);
      line(
        c,
        [x, y, radius * cos(a + 0.44), y - 12 + 24 * (sin(a + 0.44) - sin(a))],
        honey,
        4,
      );
      oval(x, y, n, n, ink, n * 0.98);
      oval(x, y, n * 0.77, n * 0.77, i % 3 ? color : honey, n);
      if (i % 4 === 0) light(x, y, 8);
    }
  }
  c.save();
  c.shadowColor = color;
  c.shadowBlur = 6 * (1 - release);
  if (level === 1)
    c.drawImage(art[0], -144, -432 * (actor.footline.present / 100), 288, 432);
  else {
    const size = art[1].naturalWidth / 3;
    c.drawImage(
      art[1],
      (cell % 3) * size,
      Math.floor(cell / 3) * size,
      size,
      size,
      -fx * z,
      -fy * z - lift,
      size * z,
      size * z,
    );
  }
  c.restore();
  c.globalAlpha = 1 - release;
  if (level === 1)
    light(propX, propY, (id === "sol" ? 9 : 16) + 5 * sin(phase * 4));
  else {
    if (id === "ren") beads(true);
    if (id === "hana" || id === "sol" || id === "mateo" || (final && altitude))
      sparkAtHand(ax, ay);
    if (id !== "hana" && id !== "sol") sparkAtHand(bx, by);
    if (id === "mateo") light(42, -83, 18);
    if (id === "sol") {
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(-6, -333, 21 + i * 12 + 3 * sin(phase * 3), 2.33, 4.35);
        c.strokeStyle = i === 0 ? bright : color;
        c.lineWidth = 3;
        c.stroke();
      }
    }
    if (id === "manu" && level >= 3) {
      for (const side of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          const x = (110 + 32 * k) * side;
          contour(
            [
              x,
              -8,
              x + side * (125 + 42 * sin(phase * 3 + k)),
              -40 - k * 12,
              x + 48 * side,
              -4,
            ],
            base,
            3,
          );
        }
      }
    }
    for (let i = 0; i < level * 5; i++) {
      const a = TAU * noise(i + 37) + phase * 0.21;
      const d = radius + 23 + noise(i) * 70;
      star(
        c,
        d * cos(a),
        center + d * sin(a),
        3 + 6 * noise(i + 15) * (0.5 + 0.5 * sin(i + phase * 3)),
        i % 2 ? color : bright,
      );
    }
  }
  c.restore();
}

function gatherPower(c, id, elapsed, lift) {
  const color = powers[id][1];
  c.save();
  c.translate(0, id === "manu" ? -34 : -251 - lift);
  const gather = smooth(0.46, 1.34, elapsed);
  c.globalAlpha = gather * 0.86;
  for (let j = 0; j < 13; j++) {
    const a = j * 2.4 + gather * 0.84;
    const r = (1 - gather) * (195 + 145 * noise(j)) + 15;
    star(
      c,
      r * cos(a),
      r * sin(a),
      3 + 6 * noise(j + 18),
      j % 2 ? color : bright,
    );
  }
  glow(c, 0, 0, 135, color, 0.76 * gather);
  star(c, 0, 0, 10 + 24 * gather, bright);
  c.restore();
}

// Paint the release behind the held cel so the face and contact points stay clear.
function finishPower(c, id, u, lift, medium) {
  if (u >= 1) return;
  const color = powers[id][1],
    rise = 1 - (1 - u) ** 4,
    size = 0.13 + 0.87 * rise;
  const ground = id === "manu" || id === "hana";
  c.save();
  c.translate(id === "hana" ? 88 : 0, ground ? 0 : -251 - lift);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.globalAlpha = 1 - smooth(0.4, 1, u);
  glow(c, 0, ground ? -55 : 0, 300 + 430 * rise, color, 0.78 * (1 - u));
  c.scale(size, size);
  const panel = (p, f = color, w = 7) => {
    line(c, p, f, 0, true);
    if (w) {
      c.lineWidth = w;
      c.strokeStyle = ink;
      c.stroke();
    }
  };
  const at = (x, y, r, s, draw) => {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(s, s);
    draw();
    c.restore();
  };
  const streak = (p, w, col = color) => {
    line(c, p, ink, w + 9);
    line(c, p, col, w);
    line(c, p, bright, w * 0.29);
  };
  const gem = (x, y, r, col = color) => {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 5;
    c.stroke();
    star(c, x - r * 0.28, y - r * 0.22, r * 0.48, bright);
  };
  const both = (draw) => {
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      draw(d);
      c.restore();
    }
  };
  switch (id) {
    case "amani":
      c.scale(1, 0.58);
      glow(c, 0, 0, 880, honey, 1 - u);
      for (let i = 0; i < 32; i++) {
        const a = (i * TAU) / 32 + u * 0.14,
          r = (i % 4 ? 510 : 870) + 115 * noise(i);
        at(0, 0, a, 1, () => {
          panel(
            [
              56,
              -37,
              r * 0.54,
              -51,
              r * 0.43,
              -23,
              r,
              0,
              r * 0.59,
              19,
              r * 0.65,
              43,
              86,
              24,
            ],
            i % 2 ? honey : "#fc641a",
          );
          panel([112, -18, r * 0.84, 0, 215, 17], bright, 0);
        });
      }
      break;
    case "ren":
      for (let j = 0; j < 3; j++) {
        const cord = [];
        for (let i = -16; i <= 16; i++)
          cord.push(
            i * 52,
            295 * sin(i * 0.36 + j * 2.1 - u * 5) * cos(i * 0.071),
          );
        streak(cord, 7);
        for (let i = 0; i < cord.length; i += 2)
          gem(
            cord[i],
            cord[i + 1],
            21 + 9 * sin(i * 0.32 + j - u * 6),
            i % 8 ? color : honey,
          );
      }
      break;
    case "zayd":
      c.rotate(0.15 - 1.4 * (1 - smooth(0, 0.35, u)));
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 375 : i % 4 ? 760 : 574;
        at(0, 0, (i * TAU) / 8, 1, () => {
          panel([-75, -160, 0, -r, 75, -160, 0, -92], i ? color : "#fb6048");
          panel([0, -r + 18, 59, -166, 0, -115], bright, 0);
          for (let j = 0; j < 4; j++)
            line(c, [92, -257 - j * 30, 116, -258 - j * 30], honey, 6);
          star(c, 0, -r - 18, i % 2 ? 13 : 22, bright);
        });
      }
      break;
    case "zuri":
      both((d) => {
        const route = [],
          ridge = (i) =>
            -57 - 79 * sin(i * 1.22 + u * 3 + i * d * 0.2) + 31 * (i % 2);
        for (let i = 0; i < 5; i++) {
          const x = i * 157,
            y = ridge(i),
            fold = ridge(i + 1) - y;
          panel(
            [
              x,
              y - 121,
              x + 157,
              y - 121 + fold,
              x + 157,
              y + 149 + fold,
              x,
              y + 149,
            ],
            i % 2 ? "#cd8541" : "#ffe3a2",
          );
          route.push(x + 62, y + fold * 0.5 + 22);
          at(x + 76, y + fold * 0.5, -0.05, 1, () =>
            panel([-55, -33, -20, -78, 0, -48, 23, -70, 53, -29], "#a45a2a", 3),
          );
        }
        streak(route, 10, "#ad3027");
        for (let i = 0; i < route.length; i += 2)
          gem(route[i], route[i + 1], 14, "#d14728");
      });
      break;
    case "priya":
      for (let i = -4; i <= 4; i++) {
        const y = 257 - 66 * u + 39 * sin(i * 3 + u * 5);
        at(i * 155, y, i * 0.12, 0.95 - 0.09 * Math.abs(i), () => {
          const bend = 64 * sin(i + 6 * u);
          panel(
            [
              0,
              44,
              -91,
              -33,
              -134,
              -164,
              -91,
              -261,
              -46,
              -184,
              -64,
              -408,
              bend,
              -540,
              bend + 9,
              -759,
              84,
              -511,
              65,
              -319,
              54,
              -205,
              101,
              -315,
              125,
              -110,
              94,
              -37,
            ],
            "#e85026",
          );
          panel(
            [
              0, 22, -89, -107, -42, -312, -27, -225, 19, -528, 69, -182, 91,
              -112,
            ],
            honey,
          );
          panel([0, 0, -46, -115, 15, -290, 43, -88], bright, 0);
          glow(c, 0, -132, 215, honey, 0.68);
          panel(
            [-77, -190, 0, -289, 77, -190, 57, -56, 0, -12, -57, -56],
            color,
          );
          panel([-86, -190, 0, -290, 86, -190], honey);
          star(c, 0, -124, 43, bright);
          star(c, bend + 10, -801, 24, bright);
        });
      }
      break;
    case "avery":
      streak([-970, 130, -268, -45], 51, bright);
      panel([-393, 149, -231, -319, -51, 133], "#4768a0");
      for (let i = -3; i <= 3; i++)
        at(-220, -43, i * (0.092 + 0.073 * rise), 1, () => {
          panel(
            [0, -7, 1150, -69, 1016, 51, 221, 24],
            [
              "#fa5077",
              "#ff9637",
              honey,
              "#85efb3",
              spark,
              "#7da4ff",
              "#cd75ff",
            ][i + 3],
          );
          line(c, [38, 1, 1015, -31], bright, 5);
          at(530 + 322 * noise(i) + u * 138, 72, 5 * u + i, 0.72, () =>
            panel([-54, 0, 9, -21, 73, 3, 7, 28], bright, 4),
          );
        });
      streak([-391, 151, -231, -319, -51, 133, -391, 151], 8);
      star(c, -220, -44, 96, bright);
      break;
    case "nia":
      for (let i = 0; i < 13; i++) {
        const f = (i + u * 3) / 16,
          x = f * 1650 - 805,
          y = 163 - 485 * f + 128 * sin(i * 5 - u * 6);
        at(x, y, -0.28, 0.6 + noise(i) * 0.83, () => {
          const w = 104 + 69 * sin(i + u * 8);
          panel(
            [-141, 27, -8, -11, 52, -66, 104, -42, 60, -44, 20, 19],
            bright,
          );
          panel([-58, 13, -75, -w, 31, -12], color);
          panel([-58, 13, 31, -12, 77, w * 0.62], "#e2a853");
          line(c, [-140, 31, -268, 46], bright, 4);
        });
      }
      break;
    case "lucia":
      both(() => {
        c.scale(0.83 + 0.17 * sin(8 * u - 1), 1);
        panel(
          [
            40, 49, 288, 16, 598, 116, 525, 276, 345, 338, 275, 297, 224, 421,
            120, 168,
          ],
          "#b62167",
        );
        panel(
          [
            10, 51, 293, -298, 589, -454, 811, -489, 689, -275, 734, -248, 600,
            -102, 646, -79, 413, 49, 233, 54,
          ],
          "#872358",
        );
        for (let j = 0; j < 5; j++) {
          const x = 705 - j * 72,
            y = -414 + j * 94;
          panel([74, 20, x - 95, y - 24, x, y, x - 97, y + 21], color);
          gem(x - 28, y, 17, bright);
        }
        panel([96, 71, 479, 136, 380, 242, 242, 187], color);
        gem(371, 172, 46);
      });
      break;
    case "hana":
      both((d) => {
        const crown = [];
        for (let i = 0; i <= 6; i++) {
          const x = i * 109,
            y = -84 - 190 * Math.sqrt(i) + d * i * 12;
          crown.push(x, y);
          const h = 156 + 65 * sin(i * 3 + u);
          streak([x, y, x + 51, y - h * 0.67, x + 21, y - h], 10, "#994a36");
          for (let j = 0; j < 3; j++)
            at(
              x + 42 + j * 62,
              y - h + 38 * sin(i + j * 4) + u * u * j * 72,
              i + u * 2,
              (0.63 + noise(i + j) * 0.55) *
                smooth(0.02, 0.5, rise + 0.12 - i * 0.063),
              () => {
                for (let k = 0; k < 5; k++) {
                  c.rotate(TAU / 5);
                  panel(
                    [0, 0, -29, -42, -18, -75, 0, -62, 19, -73, 29, -43],
                    j === 1 ? bright : color,
                    4,
                  );
                }
                gem(0, 0, 15, honey);
              },
            );
        }
        streak([0, 0, ...crown], 25, "#b35b43");
        for (let i = 0; i < 19; i++)
          at(
            85 + noise(i) * 695,
            -657 + noise(i + 12) * 307 + 416 * u * u,
            i + u * 5,
            1,
            () =>
              panel([-21, 0, 9, -11, 25, 0, 6, 9], i % 2 ? color : bright, 3),
          );
      });
      break;
    case "mateo":
      both(() => {
        for (let j = -1; j <= 1; j++) {
          const x = 650 + 103 * sin(u * 8 + j);
          at(0, -102, -j * 0.47, 1, () => {
            streak([98, 0, x, 0], 32);
            panel(
              [179, -55, 391, -55, 435, -28, 435, 28, 391, 55, 179, 55],
              "#894128",
            );
            for (let k = 0; k < 5; k++)
              line(c, [211 + k * 35, -45, 211 + k * 35, 45], honey, 12);
            panel([x - 91, -49, x + 7, -71, x + 39, 0, x + 7, 71, x - 91, 49]);
            gem(x - 32, 0, 31, "#773525");
            star(c, x + 49, 0, 37, bright);
            for (const h of [-43, 41])
              line(c, [x, h, x + 192, h * 1.3], honey, 7);
          });
        }
      });
      break;
    case "sol":
      both((d) => {
        for (let j = 0; j < 3; j++) {
          const trace = [];
          for (let i = 0; i < 49; i++) {
            const t = i / 48,
              x = t * 906;
            const y =
              105 * (j - 1) +
              (103 + 184 * sin(t * 3)) *
                sin(t * 16 - u * 8 + j * 0.8 + d * 0.65);
            trace.push(x, y);
            if (j === 1 && i % 3 === 0)
              panel(
                [x - 9, y, x, -y * 0.76, x + 12, y, x, 1.37 * y],
                i % 2 ? "#7232a5" : color,
                4,
              );
          }
          streak(trace, j === 1 ? 25 : 10, j === 1 ? spark : color);
        }
      });
      break;
    case "manu":
      both((d) => {
        for (let i = 8; i > 0; i--) {
          const x = i * 92,
            y = (206 + 572 * noise(i + d * 14)) * sin(0.52 + u * 2.56);
          at(x, 20, i * 0.051, 1, () => {
            panel(
              [-88, 0, -52, -y * 0.81, 39, -y, 84, -y * 0.64, 63, 0],
              "#8b4534",
            );
            panel(
              [-52, -y * 0.81, 39, -y, 84, -y * 0.64, 12, -y * 0.51],
              medium === "water" || medium === "cloud" ? spark : honey,
            );
            streak(
              [-37, 0, 23, -y * 0.31, -13, -y * 0.36, 21, -y * 0.62],
              8,
              "#ff7619",
            );
            at(-54, -y - 114 * u, 7 * u + i, 1, () =>
              panel([-31, 9, -12, -39, 31, -16, 11, 27], honey),
            );
          });
        }
      });
      break;
  }
  c.restore();
}
