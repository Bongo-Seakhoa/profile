const val = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b)),
  lerp = (a, b, t) => a + (b - a) * t,
  norm = (t, a, b) => val((t - a) / (b - a)),
  S = (x) => x * x * (3 - 2 * x),
  ease = (t, a, b) => S(norm(t, a, b)),
  wave = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
const PI = Math.PI,
  TAU = PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  rand = (n) => {
    let v = sin(n * 872.52 + 0.354) * 6253.2;
    return v - Math.floor(v);
  };
const ink = "#170f1b",
  ivory = "#fff9da",
  sun = "#ffce31",
  ember = "#ff6c14",
  ochre = "#dc7b29",
  dust = "#ffcd77",
  sienna = "#8b441f";
// Brooch offsets from the boot mark as fractions of standing height.
const brooch = [
  [0.08, -0.78],
  [0.06, -0.76],
  [0.118, -0.58],
  [0.45, -0.75],
  [0.546, -0.72],
  [0.06, -0.45],
  [0.105, -0.5],
  [0.09, -0.765],
  [0.012, -0.74],
];
// Staging choices for the published guides. Lift, contact, banking and
// left/right timing share a vocabulary across all four abilities.
const performances = {
  amani: {
    load: 1.35,
    apex: 1.08,
    gravity: 0.88,
    drive: 1.25,
    carve: 1.03,
    split: 0,
    notes: [
      "drives upward in a single burst of sunlight.",
      "cuts a high line through the wind.",
      "pulls the ground inward in one strong sweep.",
      "opens the seam with both hands together.",
    ],
  },
  ren: {
    load: 0.79,
    apex: 0.87,
    gravity: 0.96,
    drive: 0.93,
    carve: 0.82,
    split: -0.044,
    notes: [
      "climbs in two quick beats.",
      "carves two short turns in the wake.",
      "counts off two ripples before slipping through.",
      "opens the right edge, then echoes it on the left.",
    ],
  },
  zayd: {
    load: 0.9,
    apex: 0.86,
    gravity: 1.07,
    drive: 1.02,
    carve: 0.92,
    split: 0.035,
    notes: [
      "follows a compass arc to the landing.",
      "holds a steady course between two bearings.",
      "marks the centre of a compass ring and descends.",
      "sets the two edges by compass bearings.",
    ],
  },
  zuri: {
    load: 1.14,
    apex: 1.05,
    gravity: 0.78,
    drive: 1.14,
    carve: 1.23,
    split: 0.055,
    notes: [
      "leaves a bright trail back to the launch point.",
      "banks high with a ribbon trailing behind.",
      "draws a loop back to the point of departure.",
      "unrolls one edge, then draws the other across.",
    ],
  },
  priya: {
    load: 0.71,
    apex: 1.03,
    gravity: 0.58,
    drive: 0.79,
    carve: 1.11,
    split: -0.03,
    notes: [
      "hangs in a pool of lantern light before descending.",
      "floats over the crest in a long, bright arc.",
      "lights the surface before passing through.",
      "holds a sliver of light, then widens the opening.",
    ],
  },
  avery: {
    load: 0.86,
    apex: 0.94,
    gravity: 0.92,
    drive: 1.15,
    carve: 0.88,
    split: -0.057,
    notes: [
      "angles through a ring of refracted light.",
      "changes direction in a sharp bank.",
      "focuses two rings into a single opening.",
      "tilts the seam like a turning lens.",
    ],
  },
  nia: {
    load: 0.87,
    apex: 0.69,
    gravity: 1.08,
    drive: 0.79,
    carve: 0.69,
    split: 0.029,
    notes: [
      "rises in a measured arc and settles upright.",
      "keeps a low, steady stance on the wake.",
      "leaves one bright mark above the surface.",
      "holds one edge steady as the other opens.",
    ],
  },
  lucia: {
    load: 0.97,
    apex: 0.98,
    gravity: 0.79,
    drive: 1.02,
    carve: 1.19,
    split: 0.048,
    notes: [
      "sweeps two bright trails through the air.",
      "rides a long, sweeping turn.",
      "draws opposing ripples into one opening.",
      "opens the two halves like a journal.",
    ],
  },
  mateo: {
    load: 1.05,
    apex: 0.77,
    gravity: 1,
    drive: 0.95,
    carve: 0.83,
    split: 0.008,
    notes: [
      "lays down a short sunlit path with an open palm.",
      "braces both feet across a broad wake.",
      "lowers both hands to open a level passage.",
      "opens both palms and settles on two feet.",
    ],
  },
  hana: {
    load: 0.67,
    apex: 0.7,
    gravity: 1,
    drive: 0.73,
    carve: 0.75,
    split: 0.062,
    notes: [
      "raises a path of light beneath her feet and cane.",
      "plants her cane on a low, steady crest.",
      "traces a ring with her cane and descends with it.",
      "draws back one edge with her free hand.",
    ],
  },
  sol: {
    load: 0.88,
    apex: 0.97,
    gravity: 0.86,
    drive: 1.12,
    carve: 1.05,
    split: -0.048,
    notes: [
      "sends two visible pulses ahead.",
      "surfs a pair of rolling pulses.",
      "sends two ripples across the surface.",
      "pulls the two edges at different heights.",
    ],
  },
  manu: {
    load: 1.65,
    apex: 0.83,
    gravity: 1.16,
    drive: 0.83,
    carve: 0.62,
    split: 0.004,
    notes: [
      "gathers force, then lands with a rolling shockwave.",
      "leans low into a broad, heavy wake.",
      "draws the surface up in a wide swell.",
      "spreads the opening wide and settles slowly.",
    ],
  },
};
export function crossingNote(name, move, surface) {
  if (move === 2 && surface === "water")
    return (
      {
        hana: "draws water up around her feet and cane.",
        mateo: "raises a wave with both palms.",
        manu: "draws a broad swell over his shoulders.",
        ren: "calls two quick waves from the channel.",
        sol: "calls a second ripple through the first.",
      }[name] ?? "draws a wave up from the water below."
    );
  if (move === 2 && surface === "heat")
    return "draws a curtain of fire up from the furnace floor.";
  if (move === 2 && surface === "cloud")
    return "calls a bank of cloud up from below.";
  return performances[name].notes[move];
}

// The canvas uses a 900-unit high drawing plane. Each atlas row has three
// equally sized cells. Registration is in local pixels from the cell gutter:
// [boot X, boot Y, standing height, left hand dx/dy, right hand dx/dy].
export function paintCrossing(
  c,
  { sheet, frames, name, move, from, to, direction = 1 },
  t,
) {
  const H = 900,
    W = (c.canvas.width * H) / c.canvas.height,
    ph = val((1260 - W) / 580),
    k = c.canvas.height / H;
  const scale = lerp(from.height, to.height, ease(t, 0.25, 0.78));
  const stage = c.canvas.dataset;
  const motion = performances[name];
  const dir = direction < 0 ? -1 : 1;
  stage.heading = dir < 0 ? "backward" : "forward";
  // Direct the wind, the wipe and the flight, never reverse the painting or the arrival signal.
  const screenX = (x) => (dir > 0 ? x : W - x);
  // The guide exits the leading edge and re-enters at the opposite edge when
  // the two painted foot marks do not leave enough runway in this direction.
  // Takeoff and landing always keep their actual painting coordinates.
  const crossesEdge = ((to.entryX ?? to.x) - from.x) * dir < W * 0.22;
  function travelX(a, b, u) {
    if (!crossesEdge) return lerp(a.x, b.x, u);
    const ahead = dir === 1 ? W : 0,
      behind = W - ahead;
    return u < 0.5
      ? lerp(a.x, ahead + dir * scale * 0.41, 2 * u)
      : lerp(behind - dir * scale * 0.41, b.x, 2 * u - 1);
  }
  const medium = (t < 0.5 ? from.surface : to.surface) ?? "sand";
  stage.fromSurface = from.surface ?? "sand";
  stage.toSurface = to.surface ?? "sand";
  stage.medium = medium;
  stage.gesture = "";
  stage.handX = stage.beaconX = "";
  const active = t < 0.5 ? from : to;

  stage.phase =
    move === 3
      ? t < 0.265
        ? "lift"
        : t < 0.86
          ? "fold"
          : to.support === "ground"
            ? "land"
            : "hover"
      : t < 0.5
        ? "departure"
        : "arrival";
  stage.support =
    move === 3 && t >= 0.1 && t < 0.86 ? "levitating" : active.support;
  const now = t * 4,
    tick = Math.floor(now * 12);
  const mix = (a, b) => lerp(a, b, ph);
  c.setTransform(k, 0, 0, k, 0, 0);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.globalAlpha = 1;
  const at = (x, y, r, sx, sy, fn) => {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(sx, sy);
    fn();
    c.restore();
  };
  const alpha = (a, fn) => {
    if (a <= 0.001) return;
    c.save();
    c.globalAlpha *= val(a);
    fn();
    c.restore();
  };
  const fill = (f, s, w = 2) => {
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = w;
      c.stroke();
    }
  };
  const poly = (p, f, s, w) => {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    fill(f, s, w);
  };
  const path = (p, f, s, w = 2) => {
    let l = new window.Path2D(p);
    if (f) {
      c.fillStyle = f;
      c.fill(l);
    }
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = w;
      c.stroke(l);
    }
  };
  const oval = (x, y, rx, ry, f, s, w) => {
    c.beginPath();
    c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU);
    fill(f, s, w);
  };
  const slash = (x, y, dx, dy, w, col) => {
    const a = w / Math.max(0.5, Math.hypot(dx, dy));
    poly(
      [
        x,
        y,
        x + 0.22 * dx - dy * a,
        y + 0.22 * dy + dx * a,
        x + dx,
        y + dy,
        x + 0.15 * dx + 0.15 * dy * a,
        y + 0.15 * dy - 0.15 * dx * a,
      ],
      col,
    );
  };
  const glow = (x, y, r, col, a) =>
    alpha(a, () => {
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, col + "00");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    });
  const arc = (x, y, r, m, col, off = 0) =>
    at(x, y, 0, r, r * m, () => {
      c.beginPath();
      c.arc(0, 0, 1, off, off + 4.49);
      c.lineWidth = 0.025;
      c.strokeStyle = col;
      c.stroke();
    });
  function flare(x, y, size, twist = 0, col = ivory) {
    at(x, y, twist, size, size, () => {
      poly(
        [
          -1, 0, -0.17, -0.115, 0, -1.3, 0.12, -0.15, 1, 0, 0.12, 0.12, 0, 1.3,
          -0.08, 0.12,
        ],
        col,
      );
    });
  }
  const hana = name === "hana",
    alt = hana || name === "mateo",
    signal = name === "sol",
    leadActor = signal || name === "amani";
  const accent =
    {
      amani: "#72fce1",
      sol: "#c9adff",
      hana: "#ffc073",
      mateo: "#82e2ff",
      ren: "#89fff2",
      zayd: "#ffd189",
      zuri: "#77fbdb",
      priya: "#9ce9ff",
      avery: "#b0bfff",
      nia: "#ffe09e",
      lucia: "#ff9a79",
      manu: "#90e6ff",
    }[name] || ivory;
  const supportLight =
    move === 0
      ? sun
      : move === 1
        ? dust
        : move === 3 || medium === "water"
          ? accent
          : medium === "heat"
            ? ember
            : ivory;
  const scaleAt = (h) => h / 490;
  function draw(p, x, y, h, angle = 0, light = 0, facing = 1) {
    const [fx, fy, unit, ax, ay, bx, by] = frames[p];
    const size = sheet.naturalWidth / 3,
      z = h / unit,
      sx = (p % 3) * size,
      sy = Math.floor(p / 3) * size;
    stage.pose = String(p);
    stage.footX = String(x);
    at(x, y, angle, facing * z, z, () => {
      c.shadowColor = "#fed98f";
      c.shadowBlur = 0;
      c.shadowOffsetX = 1 * k;
      c.shadowOffsetY = -k;
      c.drawImage(sheet, sx, sy, size, size, -fx - 3, -fy - 3, size, size);
      c.shadowColor = "transparent";
      // The right ear is on the far side in a left-facing flight profile.
      if (signal && p < 9 && facing > 0) {
        const [ex, ey] = [
          [-6, -366],
          [2, -366],
          [77, -266],
          [196, -355],
          [244, -336],
          [45, -232],
          [6, -248],
          [10, -355],
          [-7, -349],
        ][p];
        at((ex * unit) / 408, (ey * unit) / 408, 0.18, 0.82, 0.82, () => {
          path(
            "M4 13 C-15 2 -7 -12 4 -8 Q11 -7 10 2 L4 1 C5 -5 -5 -4 -1 4 L7 8Z",
            "#ffcb54",
            ink,
            2.4,
          );
          oval(6, 10, 3.8, 3.8, "#ffeeb7", ink, 1.7);
        });
      }
      if (light > 0) {
        const [gx, gy] = brooch[p];
        alpha(light, () => {
          glow(gx * unit, gy * unit, 0.17 * unit, sun, 0.68);
          flare(gx * unit, gy * unit, 0.052 * unit, 0.2);
        });
      }
    });
    return [
      [x + facing * ax * z, y + ay * z],
      [x + facing * bx * z, y + by * z],
    ];
  }
  // The last gesture uses the same projected target as the doorway. Select
  // a native opposite-hand cel for people with side-specific equipment.
  let aim = null;
  function pointToBeacon(x, y, h) {
    const left = to.tx < x;
    let pose = 1,
      hand = 1,
      facing = 1;
    if (hana) {
      pose = left ? 1 : 3;
      hand = 0;
    } else if (name === "mateo") {
      pose = left ? 1 : 2;
      hand = left ? 0 : 1;
    } else if (signal && left) {
      pose = 11;
      hand = 0;
    } else if (left) facing = -1;
    const contacts = draw(pose, x, y, h, 0, 0, facing);
    aim = contacts[hand];
    stage.gesture = left ? "left" : "right";
    stage.handX = String(aim[0]);
    stage.beaconX = String(to.tx);
    return contacts;
  }
  function held(idx, x, y, h = scale) {
    if (idx === 2 && t > 0.85) return pointToBeacon(x, y, h);
    const pose = alt ? idx : leadActor ? 9 + idx : [7, 8, 1][idx];
    return draw(pose, x, y, h);
  }
  function figure(p, x, y, h = scale, angle = 0, light = 0) {
    if (p === 1 && t > 0.85) return pointToBeacon(x, y, h);
    if (alt) {
      const idx =
        move === 1 && (p === 6 || p === 7)
          ? 4
          : move === 2 && (p === 6 || p === 2)
            ? 5
            : p === 1
              ? 2
              : 0;
      return held(idx, x, y, h);
    }
    if (!leadActor && move === 1 && p === 7) p = 2;
    if (!leadActor && move === 0 && p === 8) p = 7;
    if (signal && dir < 0 && p === 1) return draw(11, x, y, h);
    const profile = p === 2 || p === 3 || p === 4 || p === 6;
    const facing =
      (move === 0 || move === 1 || move === 2) && (!signal || profile)
        ? dir
        : 1;
    return draw(p, x, y, h, angle * facing, light, facing);
  }
  function liftTrail(x, y, s, opacity = 1) {
    alpha(opacity, () =>
      at(x, y + 1, 0, s, s, () => {
        glow(0, -5, 96, supportLight, 0.37);
        path(
          "M-97 0 Q-50 -7 4 -4 L92 0 Q62 12 16 11 L47 15 Q-10 26 -68 9 L-23 11Z",
          supportLight,
          ink,
          3,
        );
        path("M-78 0 Q0 -4 75 1 Q4 8 -78 0", ivory);
        for (let j = 0; j < 3; j++) {
          let v = (t * 4 + 0.333 * j) % 1;
          alpha(1 - v, () =>
            arc(0, 8 + 38 * v, 69 - 52 * v, 0.125, ivory, v * 5),
          );
        }
        for (let j = 0; j < 9; j++) {
          let v = (rand(j) + t * 5) % 1;
          slash(
            (rand(j + 23) - 0.5) * 138,
            12 + 45 * v,
            3,
            -23 * (1 - v),
            2 * (1 - v),
            j % 2 ? ivory : supportLight,
          );
        }
      }),
    );
  }
  function ground(x, y, r = 1, opacity = 1) {
    if (move !== 3 && active.support !== "ground") {
      liftTrail(x, y, scale / 185, opacity);
      return;
    }
    alpha(opacity, () =>
      at(x, y, 0, r, r, () => {
        oval(-16, 1, 78, 11, "#21101a55");
        poly(
          [53, 1, 26, 6, -19, 7, -90, 3, -58, 1, -127, -7, -13, -6],
          "#22151abe",
        );
        slash(15, 9, -126, -5, 2, ink);
      }),
    );
  }
  function specks(x, y, a, s = 1, count = 38, hot = false, dir = 0) {
    if (a < 0 || a >= 1) return;
    at(x, y, 0, s, s, () => {
      for (let n = 0; n < count; n++) {
        let q = rand(7 * n + 32),
          f = rand(n * 11 + 23),
          u = val((a - q * 0.15) / (1 - q * 0.15)),
          dx = (f - 0.48) * 630 * u + dir * 235 * u,
          dy = -4 * u * (1 - u) * (19 + 142 * rand(n + 78)) * rand(86 * n + 6),
          r = (1 - u) * (0.8 + 6 * rand(n * 6 + 5));
        at(dx, dy, f * 8 + u * 7, 1, 1, () => {
          poly(
            [-r, -r, r * 0.7, -r * 0.55, r, 0.62 * r, -0.4 * r, r],
            n % 5 == 1 ? ink : n % 3 === 0 ? ivory : hot ? sun : dust,
            n % 3 == 2 ? ink : null,
            1.5,
          );
        });
      }
    });
  }
  function puff(x, y, r, f, rev = 1) {
    if (r < 0.01) return;
    at(x, y, 0, r * rev, r, () => {
      path(
        "M-62 0 Q-89 -2 -82 -12 Q-92 -28 -68 -31 Q-68 -53 -43 -49 Q-35 -69 -12 -59 Q3 -55 0 -43 C25 -52 39 -38 31 -24 Q53 -19 47 -7 L84 0 L40 -2 L54 2 L-13 3 L4 1 Z",
        f,
        ink,
        3.8,
      );
      path(
        "M-77 -10 Q-80 -30 -54 -29 Q-60 -49 -41 -45 C-28 -65 -9 -59 -6 -49 Q-30 -54 -30 -35 Q-47 -40 -48 -20 Q-67 -23 -77 -10 M-1 -39 Q20 -49 27 -34 Q14 -41 5 -33Z",
        ivory,
      );
      path(
        "M-74 -5 Q-55 -4 -47 -15 Q-25 -3 -20 -21 Q-4 -1 16 -9 L49 -1 L-43 1Z",
        sienna,
      );
      for (let j = 0; j < 4; j++)
        slash(-60 + j * 6, -7 - j * 1.1, 14, -10, 1.5, ink);
    });
  }
  function impact(x, y, u, size, hot = false) {
    if (u < 0 || u >= 1) return;
    const v = 1 - (1 - u) ** 3;
    at(x, y, 0, size, size, () => {
      alpha(1 - u, () => {
        oval(0, 4, 270 * v, 25 * v, null, hot ? sun : dust, 8 * (1 - u) + 1);
        arc(0, 7, 310 * v, 0.115, ivory, u * 1.7);
      });
      for (let i = 0; i < 8; i++) {
        let d = i % 2 ? 1 : -1;
        let a = rand(i + 109);
        puff(
          d * v * (70 + a * 215),
          6 - a * 16 * u,
          Math.sin(PI * Math.sqrt(u)) * (0.36 + 0.44 * a),
          hot ? "#ffb742" : dust,
          d,
        );
      }
      for (let d of [-1, 1]) {
        for (let j = 0; j < 6; j++) {
          slash(
            d * 40 * v,
            -3,
            d * (170 + j * 55) * sin(PI * u),
            -rand(j + 18) * j * 17 * (1 - u),
            8 * (1 - u),
            [ivory, ink, hot ? sun : dust][j % 3],
          );
        }
      }
      specks(0, 0, u, 1.25, 52, hot);
    });
  }
  function rays(x, y, intensity, travel = false) {
    alpha(intensity, () => {
      for (let i = 0; i < 88; i++) {
        let f = rand(i + 17.85),
          angle = travel ? -0.4 + (0.5 - rand(i)) * 0.6 : f * TAU;
        let dx = cos(angle),
          dy = sin(angle),
          sx = rand(i + 96) * W * 1.06 - 0.04 * W,
          sy = rand(i + 12) * H;
        if (!travel) {
          let R = Math.min(
            x > 0 ? (dx > 0 ? W - x : x) / Math.abs(dx) : W,
            (H / Math.max(0.001, Math.abs(dy))) * (dy > 0 ? 1 - y / H : y / H),
          );
          sx = x + R * dx;
          sy = y + R * dy;
        } else if (Math.abs(sy - y) < 112 && Math.abs(sx - x) < 172) continue;
        let l = (0.13 + 0.55 * rand(i * 2 + tick + 10)) * mix(485, 242);
        slash(
          sx,
          sy,
          -dx * l,
          -dy * l,
          (travel ? 1.4 : 3) * (0.5 + 2 * rand(i + 7)),
          [ink, ivory, "#ffb625", ink][i % 4],
        );
      }
    });
  }
  function position(i, offset = 0) {
    const frame = i === move ? from : to;
    const X = val(frame.X + offset, 0, Math.max(0, 1600 * frame.z - W));
    return { ...frame, X, tx: frame.tx + frame.X - X };
  }
  function plate(s) {
    c.drawImage(s.image, -s.X, -s.Y, 1600 * s.z, H * s.z);
  }
  function scene(a, b, portion, style, origin = null) {
    plate(a);
    if (portion >= 1) {
      plate(b);
      return;
    }
    if (portion <= 0) return;
    if (style === 0) {
      // The solar disc punches through the old painting around the airborne guide.
      let x = origin ? origin.x : lerp(a.x, b.x, 0.48),
        y = origin ? origin.y : H * 0.348,
        R = portion * Math.max(W * 0.96, H * (origin ? 1.18 : 0.96));
      const cut = new window.Path2D();
      for (let i = 0; i < 60; i++) {
        let angle = (i * TAU) / 60,
          r = R * (i % 2 ? 0.925 : 1.04 + rand(i + 231) * 0.375);
        cut.lineTo(x + r * cos(angle), y + r * sin(angle));
      }
      cut.closePath();
      c.save();
      c.clip(cut);
      plate(b);
      c.restore();
      for (let [w, f] of [
        [11, ink],
        [6, sun],
        [2, ivory],
      ]) {
        c.lineWidth = w;
        c.strokeStyle = f;
        c.stroke(cut);
      }
    } else if (style === 1) {
      // Another street appears ahead, in the slipstream's direction.
      const edge = W * (1 - portion) + (1 - portion * 2) * 370;
      const cut = new window.Path2D();
      cut.moveTo(screenX(W + 10), -5);
      for (let j = 0; j <= 38; j++) {
        let dy = H / 38,
          dx = edge + 0.26 * (H * 0.5 - j * dy),
          l = 165 * (0.38 + rand(521 + j));
        cut.lineTo(screenX(dx), j * dy - 1);
        cut.lineTo(screenX(dx - l), j * dy + dy * 0.6);
        cut.lineTo(screenX(dx + 3), j * dy + dy * 0.9);
      }
      cut.lineTo(screenX(W + 10), H + 40);
      cut.closePath();
      c.save();
      c.clip(cut);
      plate(b);
      c.restore();
      c.lineWidth = 5;
      c.strokeStyle = ink;
      c.stroke(cut);
      c.lineWidth = 2;
      c.strokeStyle = dust;
      c.stroke(cut);
      for (let j = 0; j < 62; j++) {
        let y = rand(j) * H;
        slash(
          screenX(edge + (0.5 * H - y) * 0.26 + 67),
          y,
          dir * (-130 - rand(j + 35) * 320),
          4,
          rand(j + 2) * 3 + 0.6,
          [ink, dust, ivory][j % 3],
        );
      }
    } else {
      // A ground-level ripple rolls outwards from under the guide.
      const cx = lerp(a.x, b.x, portion) + dir * W * 0.23 * sin(PI * portion),
        cy = H * 0.91;
      let r = Math.hypot(H, W * 0.46) * portion * 1.42;
      c.save();
      c.beginPath();
      c.ellipse(cx, cy, r * 1.84, r * 0.848, 0, 0, TAU);
      c.clip();
      plate(b);
      c.restore();
      for (let j = 0; j < 3; j++) {
        arc(
          cx,
          cy,
          r * 1.84 + j * 12,
          0.461,
          [
            ink,
            medium === "water"
              ? "#4eddde"
              : medium === "heat"
                ? ember
                : medium === "cloud"
                  ? "#aaceff"
                  : dust,
            ivory,
          ][j],
          2.42 + rand(j) * 0.41,
        );
      }
    }
  }
  function grade(n) {
    let g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1c102315");
    g.addColorStop(0.52, "#26112000");
    g.addColorStop(1, "#180b1e54");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    alpha(n, () => {
      c.fillStyle = "#221326";
      c.fillRect(0, 0, W, H);
    });
  }
  function lead(s, arrive) {
    // The guide sends one glint from the fingertips to the physical target.
    if (arrive > 0.002 && arrive < 0.999 && Number.isFinite(s.x)) {
      if (!aim) return;
      const [fromX, fromY] = aim;
      let xp = (p) => lerp(fromX, s.tx, p),
        yp = (p) => lerp(fromY, s.ty, p) - 86 * p * (1 - p);
      let tail = Math.max(0, arrive - 0.41);
      for (let j = 0; j < 7; j++) {
        let u = lerp(tail, arrive, j / 7),
          v = lerp(tail, arrive, (j + 1) / 7);
        let hue = j < 2 ? sun : ivory;
        slash(xp(v), yp(v), xp(u) - xp(v), yp(u) - yp(v), 1 + j * 0.35, hue);
      }
      glow(xp(arrive), yp(arrive), 38, ember, 0.8);
      flare(xp(arrive), yp(arrive), 13, arrive, ivory);
    }
  }
  // The same identifying mark follows the guide's impulse through each power.
  function signature(x, y, level, phase, spread = 1) {
    if (level < 0.02) return;
    const r = scale * 0.43 * spread;
    const size = r * (0.45 + 0.55 * level);
    const line = (a, b, c, d, w = 2) => {
      slash(a, b, c - a, d - b, w + 2, ink);
      slash(a, b, c - a, d - b, w, accent);
    };
    alpha(level, () =>
      at(x, y, 0, size / 90, size / 90, () => {
        switch (name) {
          case "amani":
            // The paired pull belongs to Reality Fold. In Sandfold trace the
            // pressure ring instead of leaving a chevron above the portal.
            if (move !== 3) {
              if (move === 2 && medium !== "cloud")
                arc(
                  0,
                  4,
                  117,
                  0.12,
                  medium === "water" ? ivory : dust,
                  dir * phase * TAU,
                );
              break;
            }
            for (const d of [-1, 1])
              for (let i = 0; i < 3; i++)
                line(
                  d * (49 + 14 * i),
                  8,
                  d * (117 + 16 * i),
                  -26 - i * 14,
                  4 - i,
                );
            break;
          case "manu":
            for (let i = 0; i < 2; i++) {
              const arcSize = 86 + 40 * i + 12 * phase;
              arc(0, i * 6, arcSize, 0.16, ink, 0.2);
              arc(0, i * 6 - 3, arcSize, 0.16, accent, 0.2);
            }
            break;
          case "ren":
            for (let i = 0; i < 2; i++) {
              const dir = i === 0 ? 1 : -1;
              const head = dir * (180 * val(phase * 2 - i) - 90);
              line(-dir * 90, i * 13, head, i * 13);
              for (let j = 0; j < 4; j++)
                oval(
                  dir * (j * 35 - 58),
                  i * 13,
                  5,
                  5,
                  head * dir > j * 35 - 58 ? ivory : accent,
                  ink,
                  2,
                );
            }
            break;
          case "zayd":
            at(0, 0, 0, 1, 0.46, () => {
              oval(0, 0, 95, 95, null, ink, 6);
              oval(0, 0, 95, 95, null, accent, 3);
              for (let j = 0; j < 8; j++)
                at(0, 0, (j * PI) / 4, 1, 1, () =>
                  poly(
                    [0, -109, -6, -83, 0, j % 2 ? -75 : -47, 6, -83],
                    j % 2 ? accent : ivory,
                    ink,
                    2,
                  ),
                );
              const theta = phase * PI;
              flare(95 * cos(theta), 95 * sin(theta), 15, theta);
            });
            break;
          case "zuri":
          case "lucia":
            for (const d of name === "zuri" ? [-1] : [-1, 1]) {
              at(0, 0, 0, d, 1, () =>
                path(
                  "M30 7 Q156 -40 110 -63 Q84 -76 68 -47 Q95 -60 101 -49 Q106 -30 30 7Z",
                  name === "zuri" ? accent : "#ff8a53",
                  ink,
                  3,
                ),
              );
            }
            break;
          case "priya":
            glow(0, -7, 119, "#ffb637", 0.9);
            for (const d of [-1, 1]) {
              const dy = 18 * sin(phase * PI);
              poly(
                [
                  d * 85,
                  -45 - dy,
                  d * 98,
                  -21 - dy,
                  d * 85,
                  5 - dy,
                  d * 72,
                  -21 - dy,
                ],
                sun,
                ink,
                3,
              );
              flare(d * 85, -21 - dy, 14);
            }
            break;
          case "avery":
            for (const d of [-1, 1])
              at(d * 16, 0, d * (0.63 - phase), 1, 1, () => {
                oval(0, 0, 103, 30, null, ink, 5);
                oval(0, 0, 103, 30, null, accent, 2.4);
                flare(104, 0, 13);
              });
            break;
          case "nia":
            line(-93, 3, 93, 3, 3);
            poly([-16, 3, 0, -13, 16, 3, 0, 19], ink, accent, 3);
            flare(0, 3, 11);
            break;
          case "sol":
            for (const d of [-1, 1]) {
              const rr = 35 + 54 * ((phase + (d === 1 ? 0.4 : 0)) % 1);
              arc(0, d * 16, rr, 0.46, ink, d * phase);
              arc(0, d * 16 - 3, rr, 0.46, accent, d * phase);
            }
            break;
          case "hana":
            arc(44, 1, 32 + phase * 52, 0.25, accent, phase * TAU);
            flare(44, 0, 12, phase);
            break;
          case "mateo":
            for (const d of [-1, 1]) {
              line(d * 14, 3, d * 94, 3, 5);
              line(d * 20, 11, d * 64, 11, 2);
            }
            break;
        }
      }),
    );
  }
  function touchdown(s, progress, power, hot = false) {
    if (progress < 0 || progress >= 1) return;
    if (s.support !== "ground") {
      alpha(1 - progress, () =>
        arc(
          s.x,
          s.y + 8,
          scale * (0.48 + progress * 0.55),
          0.14,
          supportLight,
          progress * 3,
        ),
      );
      return;
    }
    const size = power * motion.load;
    impact(s.x, s.y, progress, size, hot);
    if (name === "manu") {
      // A low, broad compression wave reaches the ground after the first heel strike.
      const pulse = norm(progress, 0.16, 1),
        reach = scale * (0.34 + 2.35 * Math.sqrt(pulse));
      alpha(Math.sin(PI * Math.sqrt(pulse)), () => {
        for (const d of [-1, 1]) {
          at(s.x + d * reach, s.y, 0, d, 1, () => {
            poly(
              [
                -113, 0, -44, -6, -20, -22, -9, -9, 21, -14, 6, -5, 83, 1, 39,
                4, 50, 9, -60, 6,
              ],
              dust,
              ink,
              3,
            );
            slash(-95, 3, 186, -4, 4, ivory);
          });
        }
        arc(s.x, s.y + 3, reach, 0.095, ivory, 0.4);
      });
    }
  }

  function foldFragment(s, x, y, r, angle, i) {
    if (s.surface === "cloud" || s.place === "observatory-horizons") {
      flare(x, y, r * 1.4, angle * 0.08, i % 2 ? ivory : "#95e4ff");
      return;
    }
    at(x, y, angle, r, r, () => {
      if (s.surface === "heat" || s.place === "forge-resolve") {
        path(
          "M0 1 Q-1.6 .1 .4 -1.9 Q-.1 -.58 .5 -.51 Q1.1 .7 0 1",
          ember,
          ink,
          0.18,
        );
        path("M0 .83 Q-.44 .4 .12 -.27 Q.56 .51 0 .83", ivory);
      } else if (
        s.place === "archive-echoes" ||
        s.place === "stone-pass" ||
        (s.place === "threshold-dunes" && s.room)
      ) {
        path(
          "M-1.3 -.87 Q-.4 -.56 1.22 -.87 L1.52 .83 Q.2 1 -1.2 .51Z",
          "#f6d69d",
          ink,
          0.15,
        );
        for (const z of [-0.32, 0.014, 0.31])
          slash(-0.86, z, 1.68, 0.083, 0.05, ink);
      } else if (s.place === "garden-origins" || s.surface === "water") {
        path(
          "M-1.48 0 Q0 -1.31 1.63 0 Q.13 1.02 -1.48 0",
          i % 3 ? "#8eaf49" : "#ffe183",
          ink,
          0.15,
        );
        slash(1, 0, -1.7, -0.15, 0.095, ivory);
      } else {
        path(
          "M-1.4 .2 Q-.58 -.88 .37 -.61 L1.65 -.98 Q.81 -.04 .83 .11 Q.2 .24 -.21 .02Z",
          s.place === "bazaar-skill" ? "#da6346" : dust,
          ink,
          0.16,
        );
      }
    });
  }
  function solarRipple(take, cut, land) {
    const s = active;
    if (s.surface !== "water" || !Number.isFinite(s.sourceY)) return;
    const u =
      t < 0.5 ? norm(t, take - 0.068, cut) : norm(t, land - 0.015, 0.962);
    if (u <= 0 || u >= 1) return;
    const bay = s.place === "oasis-audience";
    const project = (x) => 1600 * s.z * x - s.X;
    const y = s.sourceY;
    // Break the reflection behind the harbour posts and the garden banks.
    c.save();
    c.beginPath();
    const strips = bay
      ? [
          [0.7, 0.718],
          [0.753, 0.763],
          [0.781, 0.807],
        ]
      : [[0.443, 0.558]];
    for (const [a, b] of strips)
      c.rect(project(a), 0, project(b) - project(a), H);
    c.clip();
    for (let i = 0; i < 3; i++) {
      const v = (u - i * 0.17) / 0.66;
      if (v <= 0 || v >= 1) continue;
      const r = (bay ? 102 : 98) * s.z * v ** 0.78;
      const x = s.x + dir * r * 0.44;
      const h = 0.215 * r;
      alpha(0.83 * sin(PI * v), () => {
        oval(x, y + 1.6, r, h, null, "#125762", 3);
        oval(x, y, r, h, null, i === 1 ? "#a3e6db" : ivory, 2.2);
      });
    }
    c.restore();
  }
  function solar() {
    const a = position(0),
      b = position(1);
    const charge = wave(t, 0.1, 0.276, 0.305, 0.46),
      take = 0.269 + (1 - motion.drive) * 0.105,
      land = 0.7;
    let u = norm(t, take, land),
      arcTime = lerp(u, S(u), 0.22 + motion.drive * 0.18),
      alt = (4 * arcTime * (1 - arcTime)) ** motion.gravity;
    if (name === "ren") alt *= 1 - 0.28 * wave(u, 0.21, 0.35, 0.37, 0.59);
    if (name === "priya") alt = lerp(alt, 1, wave(u, 0.23, 0.39, 0.61, 0.77));
    const boost = lerp(0, 83, ease(t, take, 0.37)) * (1 - ease(t, 0.47, 0.534));
    let X = travelX(a, b, arcTime) - dir * boost * wave(u, 0, 0.2, 0.36, 0.63),
      Y =
        lerp(a.y, b.y, arcTime) -
        alt *
          Math.max(
            90,
            Math.min(H * 0.446 * motion.apex, Math.min(a.y, b.y) - scale - 125),
          );
    const h = lerp(scale, scale * (1 + 0.14 * motion.apex), alt),
      departure = crossesEdge ? 1 - ease(arcTime, 0.43, 0.5) : 1,
      flash = wave(t, 0.402, 0.435, 0.445, 0.495) * departure;
    scene(a, b, ease(t, 0.431, 0.548), 0);
    grade(charge * 0.17 + flash * 0.2);
    solarRipple(take, 0.431, land);
    const brace = t < 0.095 ? 0 : t < 0.144 ? 6 : 2;
    const body = val(scale / 171, 0.74, 1.15),
      broochX = a.x + dir * scale * brooch[brace][0],
      broochY = a.y + scale * brooch[brace][1];
    alpha(charge, () => {
      const r = (28 + 123 * charge) * body;
      glow(broochX, broochY, r * 1.96, "#ffb012", 0.74);
      for (let i = 0; i < 3; i++) {
        let edge = a.x + dir * ((i - 1) * 155 + 200);
        poly(
          [broochX, broochY, edge - 12 - i * 13, -10, edge + 14, -10],
          ["#ffcc4970", "#fffcc4a1", "#ffd33873"][i],
        );
      }
      at(broochX, broochY, 0, 1, 1, () => {
        oval(0, 0, r * 0.75, r * 0.75, "#fe9a16a3", ink, 4);
        oval(0, 0, r * 0.63, r * 0.63, null, sun, 9);
        oval(0, 0, r * 0.59, r * 0.59, null, ivory, 2);
        for (let j = 0; j < 20; j++) {
          at(0, 0, (j * PI) / 10 + t * 3, 1, 1, () => {
            const l = r * (j % 2 ? 1.38 : 0.97);
            poly(
              [-6, -r * 0.71, 0, -l, 7, -r * 0.72],
              j % 4 ? sun : ivory,
              ink,
              1.9,
            );
          });
        }
      });
      for (let j = 0; j < 27; j++) {
        let v = (rand(32 + j) + t * 5) % 1;
        slash(
          a.x + (rand(j) * 2 - 1) * 107 * (1 - v * 0.7),
          a.y - 95 * v,
          1,
          -v * 23,
          2,
          ivory,
        );
      }
      oval(a.x - dir * 26, a.y, 88, 10, sun, ink, 3);
    });
    // The burst and tail stay behind the character and follow the same world-space foot point.
    if (t >= take && t < 0.531 && departure > 0) {
      let strength = wave(t, 0.265, 0.309, 0.467, 0.509) * departure,
        dx = Math.max(12, (X - a.x) * dir + 38) * dir,
        dy = Y - a.y;
      let side = Math.atan2(dy, dx),
        len = Math.hypot(dx, dy);
      glow(
        a.x - dir * 38,
        a.y,
        133,
        sun,
        strength * 0.76 * (1 - ease(t, 0.44, 0.47)),
      );
      alpha(strength, () =>
        at(X, Y, side, 1, 1, () => {
          const L = len * 0.86 * (1 - ease(t, 0.455, 0.531) * 0.93) + 8,
            B = 18 + 18 * alt + 6 * cos(tick * 1.6);
          glow(0, 0, 120, ember, 0.8);
          at(0, 0, 0, L / 420, B / 46, () => {
            path(
              "M17 0 L-45 -38 L-32 -19 L-198 -53 L-166 -38 L-413 -46 L-348 -23 L-478 -7 L-371 3 L-424 20 L-304 19 L-340 38 L-163 24 L-189 52 L-46 17 L-58 34 Z",
              ember,
              ink,
              5,
            );
            path(
              "M13 1 L-88 -24 L-61 -9 L-295 -32 L-251 -16 L-444 -12 L-312 -2 L-386 13 L-148 6 L-165 24 Z",
              sun,
            );
            path(
              "M10 -1 Q-30 -9 -103 -8 L-89 -4 L-338 -12 L-151 0 L-205 9 Z",
              ivory,
            );
            path(
              "M-12 17 Q-156 62 -45 -6 L-72 0 Q-132 53 -12 17 M-87 -20 Q-208 -76 -258 -3 Q-195 -60 -87 -20",
              ivory,
            );
            for (let j = 0; j < 18; j++) {
              let y = (j % 2 ? -1 : 1) * (18 + rand(j + 67) * 70);
              slash(
                -rand(j + 24) * 225 - 10,
                y,
                -55 - rand(tick + 12 * j) * 267,
                0.1 * y,
                2 + rand(j) * 4,
                [ivory, sun, ink, ember][j % 4],
              );
            }
          });
        }),
      );
    }
    if (a.support === "ground")
      impact(
        a.x - dir * 38,
        a.y,
        (t - take) / 0.225,
        0.94 * motion.drive,
        true,
      );
    if (t < take) signature(a.x, a.y, charge, t / take);
    else if (t < land) signature(X, Y, Math.sin(PI * u), u);
    if (u > 0 && u < 1 && active.support === "ground")
      ground(X, lerp(a.y, b.y, u), 1 - alt * 0.4, 0.92 - alt * 0.72);
    // Feet remain the registration point in every cel. Absorb the landing before presentation.
    if (t < take) {
      ground(a.x, a.y);
      figure(brace, a.x, a.y, scale, 0, charge);
    } else if (t < land) {
      const pose =
        name === "nia"
          ? u < 0.28
            ? 3
            : u < 0.68
              ? 7
              : 8
          : name === "manu"
            ? u < 0.22
              ? 3
              : u < 0.71
                ? 4
                : 6
            : t < 0.357
              ? 3
              : t < 0.531
                ? 4
                : 8;
      const tilt = pose === 4 ? lerp(-0.135, 0.19, norm(t, 0.36, 0.53)) : 0;
      // Apply the same tilt, facing and scale as the moving cel.
      if (flash > 0) {
        const [gx, gy] = brooch[pose];
        const fx = X + dir * h * (gx * cos(tilt) - gy * sin(tilt)),
          fy = Y + h * (gx * sin(tilt) + gy * cos(tilt));
        rays(fx, fy, flash * 0.67);
        alpha(flash, () => {
          at(fx, fy, dir * (tilt - 0.23), dir * body, body, () => {
            let R = 88 + 116 * flash;
            const star = (s, cl) => {
              let p = [];
              for (let i = 0; i < 52; i++) {
                let d =
                  i % 2
                    ? 0.28 + rand(i + 99) * 0.15
                    : 0.57 + rand(i + 15) * 0.64;
                p.push(
                  cos((i * PI) / 26) * d * R * s,
                  sin((i * PI) / 26) * d * R * s,
                );
              }
              poly(p, cl);
            };
            star(1, ink);
            star(0.945, sun);
            star(0.77, ivory);
            arc(0, 0, R * 0.46, 1, ink, t * 5);
            arc(0, 0, R * 0.51, 1, ember, -t * 8);
          });
        });
      }
      if (t >= 0.513) {
        let q = wave(t, 0.513, 0.559, 0.66, 0.699);
        alpha(q, () => {
          glow(X, Y, 75, sun, 0.55);
          for (let j = 0; j < 10; j++) {
            let n = rand(j);
            slash(
              X - 8 + 25 * n,
              Y + 5,
              dir * (-62 - n * 120) * (1 - u),
              -23 - 166 * n,
              2 + 3 * n,
              j % 2 ? sun : ivory,
            );
          }
          path(
            "M" + (X - 18) + " " + Y + "l14 21 29 -15 -10 17 -16 2 -19 -12Z",
            sun,
            ink,
            2,
          );
        });
      }
      figure(pose, X, Y, h, tilt, 0.95);
      flare(
        X,
        Y,
        (pose === 8 ? 16 : 37) * body * (1 + 0.12 * sin(tick * 7)),
        dir * 0.12,
      );
    } else {
      ground(b.x, b.y);
      figure(
        t >= 0.868
          ? 1
          : b.support !== "ground"
            ? 0
            : t < 0.7 + 0.076 * motion.load
              ? 5
              : t < 0.836
                ? 2
                : 0,
        b.x,
        b.y,
        scale,
        0,
        1 - ease(t, 0.71, 0.809),
      );
    }
    touchdown(b, (t - land) / 0.18, 1.02, true);
    lead(b, ease(t, 0.87, 0.986));
  }
  // Wind is a horizontal pressure wave supporting both soles. The contour breaks into ink and grit at its trailing edge.
  function sandwing(x, y, s, drive) {
    if (s < 0.01) return;
    at(x, y, 0, s * dir, s, () => {
      const edge = sin(tick * 1.83);
      for (let j = 0; j < 17; j++) {
        let q = rand(45 + j),
          x0 = 70 - rand(j + tick) * 460 * drive,
          yy = 48 + q * 93;
        slash(
          x0,
          yy,
          -87 - 360 * drive * rand(j + 2),
          q * 3 - 5,
          q * 4 + 0.75,
          j % 3 === 0 ? ink : dust,
        );
      }
      for (let j = 0; j < 11; j++) {
        const u = (j / 11 + tick * 0.033) % 1;
        const thick = 0.42 + 0.68 * Math.sin(u * PI) + 0.48 * rand(j);
        puff(
          56 - u * (307 + drive * 394),
          67 + sin(u * 8 + edge * 0.43) * 23 + u * 24,
          thick,
          j % 3 ? dust : ochre,
          -1,
        );
      }
      for (let i = 0; i < 5; i++) {
        let u = (i / 5 + tick * 0.045) % 1;
        puff(
          -103 - u * 302,
          -u * (1 - u) * 179 + 28,
          0.33 + 0.65 * sin(PI * u),
          i % 2 ? dust : ochre,
          -1,
        );
      }
      puff(103, 23, 0.82 + 0.12 * edge, dust, -1);
      puff(134, -6, 0.43 + 0.085 * edge, ivory, -1);
      path(
        "M-548 -59 Q-412 -132 -249 -58 Q-383 -111 -548 -59 M-383 28 C-275 -53 -380 -90 -410 -60 C-427 -42 -406 -29 -386 -35 C-414 -17 -448 -54 -411 -70 C-368 -87 -271 -47 -383 28",
        ivory,
        ink,
        1.3,
      );
      // A flat shelf, curled nose, shaded belly, hooks of dry brush.
      path(
        "M-491 72 Q-310 55 -220 0 Q-269 37 -274 40 Q-202 -4 -125 -11 Q-172 5 -171 10 Q-93 -6 -37 1 Q33 9 108 -10 Q130 -15 150 -40 Q158 -2 117 21 Q137 17 161 0 Q152 43 75 54 Q34 60 -49 61 L-21 75 Q-162 48 -245 61 L-196 66 Q-313 63 -415 92 L-364 71 Z",
        sienna,
        ink,
        5,
      );
      path(
        "M-397 68 Q-263 38 -191 12 L-241 42 Q-128 -4 -43 5 Q66 17 117 -11 L145 -31 Q129 14 31 27 Q60 32 120 18 Q61 60 -61 37 L-22 52 Q-140 32 -258 54 L-219 55 Z",
        ochre,
      );
      path(
        "M-299 53 Q-195 15 -153 13 L-181 22 Q-146 13 -87 10 Q54 19 125 -10 Q102 18 2 22 L37 27 Q-113 11 -197 39 L-165 36Z",
        dust,
      );
      path(
        "M-204 24 Q-108 -6 -38 3 Q92 8 145 -31 Q124 -7 97 0 Q68 16 -45 11 L-19 16 Q-80 8 -139 19 L-117 10Z",
        ivory,
      );
      path(
        "M-115 32 Q-26 40 77 25 Q5 43 -115 32 M-199 50 Q-130 32 -94 43 Q-131 42 -199 50",
        ink,
      );
      for (let j = 0; j < 6; j++) {
        let q = (tick * 0.037 + j / 6) % 1;
        puff(
          83 - 458 * q,
          40 + sin(q * 14 + tick * 0.15) * 12,
          0.19 + (0.17 + rand(j) * 0.44) * sin(q * PI),
          j % 3 ? dust : ochre,
          -1,
        );
      }
      for (let j = 0; j < 16; j++)
        slash(
          102 - j * 9,
          37 + sin(j * 0.3) * 4,
          -16 - rand(j) * 19,
          8,
          1.45,
          ink,
        );
      for (let i = 0; i < 20; i++) {
        let u = (rand(i) + tick * 0.08) % 1,
          z = sin(u * PI),
          h = rand(i + 31);
        let xx = 105 - u * (80 + h * 78),
          yy = -8 - z * h * 48;
        slash(xx, yy, -10 - u * 20, 11, 1 + 3 * h, i % 3 === 0 ? ink : dust);
      }
      for (let i = 0; i < 47; i++) {
        let u = (rand(i + 91) + tick * 0.055) % 1,
          q = rand(i),
          x0 = -97 - u * 532,
          y0 = -7 - (65 + 122 * q) * u * (1 - u) * 3.65 + u * 76;
        slash(
          x0,
          y0,
          -7 - 35 * q,
          u * 5,
          1.2 + q * 3,
          [dust, ink, ivory][i % 3],
        );
      }
    });
  }
  function surf() {
    let s = wave(t, 0.105, 0.254, 0.671, 0.826),
      u = ease(t, 0.223, 0.741),
      v = wave(t, 0.19, 0.32, 0.607, 0.761);
    const a = position(1, dir * W * 0.245 * ease(t, 0.072, 0.301)),
      b = position(2, -dir * W * 0.22 * (1 - ease(t, 0.52, 0.84)));
    // Ease the camera back while the guide drives forward.
    const X = travelX(a, b, u),
      base = lerp(a.y, b.y, u),
      Y =
        base -
        s *
          (104 * motion.carve +
            22 * motion.carve * sin(t * (name === "ren" ? 34 : 16)) +
            17 * ease(t, 0.55, 0.72));
    scene(a, b, ease(t, 0.33, 0.648), 1);
    grade(v * 0.058);
    ground(
      X,
      base,
      1 + s * 1.1,
      active.support === "ground" ? 0.94 - 0.49 * s : 0.94 * (1 - s),
    );
    if (v > 0)
      alpha(v, () => {
        for (let j = 0; j < 42; j++) {
          let dx = W * ((((rand(j + 70) - tick * 0.072) % 1) + 1) % 1),
            dy = H * rand(j + 81);
          dx = screenX(dx);
          if (dy < Y - 140 || dy > Y + 4 || (dx - X) * dir < -141)
            slash(
              dx,
              dy,
              dir * (-30 - 260 * rand(j + 71)),
              rand(j) * 8,
              rand(32 + j) * 2.5 + 0.52,
              [ivory, ink, dust][j % 3],
            );
        }
      });
    specks(X, Y, norm(t, 0.126, 0.31), 0.82, 36, false, -dir);
    const width =
      s * (1 + (motion.load - 1) * 0.34) * val(scale / 187, 0.94, 1.56);
    sandwing(X, Y, width, v);
    signature(X - dir * 100 * v, Y + 11, v, u);
    if (s > 0 && active.support === "ground") ground(X, Y, 0.88, 0.84 * s);
    const p =
      t < 0.087
        ? 1
        : t < 0.135
          ? 0
          : t < 0.31
            ? 6
            : t < 0.447
              ? 7
              : t < 0.62
                ? 6
                : t < 0.703
                  ? 7
                  : t < 0.813
                    ? 6
                    : t < 0.87
                      ? 0
                      : 1;
    const stance =
      (name === "manu" || name === "nia") && t > 0.145 && t < 0.81 ? 6 : p;
    figure(stance, X, Y, scale + v * 13);
    if (alt && s > 0.04) {
      // Distinct contact points for Hana's cane and Mateo's lead prosthetic foot.
      let atTip = (hana ? 249 : 191) * scaleAt(scale + v * 13);
      let foot = (hana ? 110 : 192) * scaleAt(scale + v * 13);
      for (const F of [atTip, foot]) {
        slash(X + F + 12, Y + 3, -49, 5, 3.8, ink);
        slash(X + F + 8, Y, -34, 3, 2.4, ivory);
      }
    }
    if (s > 0.001) {
      at(X, Y, 0, dir * s, s, () => {
        for (const x of [-55, 54]) {
          slash(x + 27, 2, -109, 6, 3, ink);
          slash(x + 15, 3, -80, -2, 2, ivory);
          slash(x + 18, 5, -60, -14, 2, dust);
        }
      });
    }
    touchdown(b, (t - 0.82) / 0.15, 0.78);
    lead(b, ease(t, 0.87, 0.986));
  }
  // The seam only starts after the boots clear the floor. Travel ends on a
  // full destination plate before descent, even on a crossing to another room.
  function wrap() {
    const a = position(3),
      garden = position(4);
    const lift = ease(t, 0.064, 0.246),
      settle = ease(t, 0.716, 0.862),
      float = lift * (1 - settle);
    const drift = ease(t, 0.3, 0.705);
    const x =
        lerp(a.x, garden.x, drift) +
        dir * mix(74, 38) * motion.drive * sin(PI * drift),
      floor = lerp(a.y, garden.y, drift);
    const height = Math.min(
      161 * motion.apex,
      Math.max(58, floor - scale - 135),
    );
    const y = floor - float * (height + 6 * sin(PI * 4 * t));
    const reach = wave(t, 0.17, 0.274, 0.608, 0.731),
      open = ease(t, 0.286, 0.717);
    const row =
      t < 0.115 ? -1 : t < 0.319 ? 0 : t < 0.639 ? 1 : t < 0.759 ? 0 : -1;
    const source = a.image,
      hue = accent,
      light = "#fff9ce";
    const cx = x + (hana ? 0.16 : signal ? 0.14 : 0) * scale,
      cy = y - 0.68 * scale;
    const ws = ease(t, 0.22, 0.337),
      travel = ease(t, 0.31, 0.716),
      crescent = Math.sin(open * PI);
    const strength = wave(t, 0.16, 0.29, 0.61, 0.725);
    const gap = ws * (5 + mix(92, 62) * ease(t, 0.29, 0.398));
    const bias = dir * (0.044 + motion.split * 0.35);
    const left = gap + (cx + 100) * ease(t, 0.336 + bias, 0.715),
      right = gap + (W - cx + 100) * ease(t, 0.336 - bias, 0.715);
    const pivot =
      cx + sin(PI * open) * (hana ? 15 : signal ? 18 : motion.split * 290);
    const edge = (side, Y) => {
      let f = (Y - cy) / H,
        e = side < 0 ? left : right;
      let outward =
        (0.27 - 0.93 * f * f + 0.146 * sin(Y * 0.006 + side * 2 + now * 2)) *
        crescent *
        mix(211, 126);
      return (
        pivot +
        side * (e + outward) +
        (name === "avery" ? f * crescent * 168 : 0) +
        strength * (sin(Y * 0.011 + side) * 3 + sin(Y * 0.047 + side) * 1.45)
      );
    };
    function roll(s) {
      // Cylindrical return. Image strips follow the rotation, darkest at the crease.
      const destR = mix(85, 55) * crescent + ws * (1 - travel) * 4,
        band = H / 72;
      if (destR < 0.02) return;
      for (let i = 0; i < 72; i++) {
        const y0 = i * band,
          y1 = y0 + band,
          xx = edge(s, y0),
          xr = edge(s, y1);
        const lean = (xr - xx) / band,
          R = destR * (0.82 + 0.24 * sin((y0 / H) * PI));
        if ((s === 1 && xx > W + R * 2) || (s === -1 && xx < -R * 2)) continue;
        c.save();
        c.transform(s, 0, lean, 1, xx, y0);
        // The stone is wrapped back over itself. The roll narrows at its tangent.
        const rX = source.naturalWidth / 1600,
          rY = source.naturalHeight / H,
          sy = ((y0 + a.Y) * rY) / a.z;
        const stX = val((xx + a.X) / a.z, 0, 1599);
        let sw = val(s < 0 ? stX : 1600 - stX, 0, (R * 1.52) / a.z);
        if (sw > 1) {
          c.drawImage(
            source,
            (s === 1 ? stX : stX - sw) * rX,
            sy,
            sw * rX,
            (band * rY) / a.z,
            0,
            0,
            R * 2.15,
            band + 0.06,
          );
        }
        let g = c.createLinearGradient(-R * 0.32, 0, R * 1.82, 0);
        for (const [p, f] of [
          [0, "#1b0c1a00"],
          [0.11, "#21132798"],
          [0.15, "#2c111cff"],
          [0.165, "#ffecb3"],
          [0.19, "#9b4f2c"],
          [0.26, "#30202de2"],
          [0.42, "#30182696"],
          [0.5, "#fff5bfb3"],
          [0.61, "#ffe7b82a"],
          [0.82, "#1e0a1cce"],
          [0.96, "#1e0a1c75"],
          [1, "#210e1900"],
        ])
          g.addColorStop(p, f);
        c.fillStyle = g;
        c.fillRect(-R * 0.32, 0, 2.14 * R, band + 0.12);
        c.restore();
      }
      const ridge = (d, w, color) => {
        c.beginPath();
        for (let j = 0; j <= 96; j++) {
          let Y = (H * j) / 96,
            X = edge(s, Y) + s * destR * d;
          c.lineTo(X, Y);
        }
        c.strokeStyle = color;
        c.lineWidth = w;
        c.stroke();
      };
      for (let n = 0; n < 11; n++) {
        let r = rand(n * 14 + 37),
          yy = ((now * 0.12 + r) % 1) * H,
          xx = edge(s, yy),
          stride = (n % 2 === 0 ? 1 : -1) * crescent;
        let L = (26 + rand(n + 21) * 94) * stride;
        let ty = yy + L;
        let px = edge(s, ty);
        poly(
          [
            xx,
            yy,
            xx + s * destR * 0.09,
            yy + L * 0.08,
            px + s * destR * (0.13 + 0.39 * r),
            ty,
            xx + s * destR * 0.22,
            yy + L * 0.35,
          ],
          n % 3 === 0 ? ivory : ink,
        );
      }
      ridge(0, 12, ink);
      ridge(0, 6, hue);
      ridge(0, 2, light);
      ridge(0.41, 2.8, ink);
      ridge(0.67, 1.8, light);
      ridge(1.31, 4, ink);
      for (let j = 0; j < 52; j++) {
        let yy = rand(j + 50) * H,
          start = edge(s, yy),
          xx = start + s * (0.1 + rand(93 + j) * 1.23) * destR;
        slash(
          xx,
          yy,
          s * (-14 - 9 * rand(j)),
          -15 - 29 * rand(j + 91),
          1.6 + rand(j) * 1.6,
          j % 4 ? ink : ivory,
        );
      }
    }
    plate(a);
    if (ws > 0.001 && travel < 1) {
      const halfH = ws * H;
      let frame = new window.Path2D();
      let top = cy - halfH;
      for (let i = 0; i <= 82; i++) {
        let yy = top + (i * halfH) / 41;
        frame.lineTo(edge(-1, yy), yy);
      }
      for (let i = 82; i >= 0; i--) {
        let yy = top + (i * halfH) / 41;
        frame.lineTo(edge(1, yy), yy);
      }
      frame.closePath();
      c.save();
      c.clip(frame);
      // Only the new world is visible inside the crease.
      const zoom = 1 + 0.09 * (1 - ease(t, 0.295, 0.705));
      at(garden.tx, garden.ty, 0, zoom, zoom, () => {
        c.translate(-garden.tx, -garden.ty);
        plate(garden);
      });
      c.restore();
      if (t > 0.298) {
        roll(-1);
        roll(1);
      }
      if (t < 0.403) {
        alpha(1 - ease(t, 0.295, 0.401), () => {
          c.strokeStyle = ink;
          c.lineWidth = 12;
          c.stroke(frame);
          c.strokeStyle = hue;
          c.lineWidth = 7;
          c.stroke(frame);
          c.strokeStyle = light;
          c.lineWidth = 3;
          c.stroke(frame);
          for (let sign of [-1, 1]) flare(cx, cy + halfH * sign, 27, 0.03);
        });
      }
    } else if (travel >= 1) plate(garden);
    grade(0.13 * strength);
    // The opening draws material through from the destination.
    alpha(reach, () => {
      for (let i = 0; i < 35; i++) {
        let rate = (rand(i + 8) + now * 0.63) % 1,
          angle = rand(i + 91) * TAU + 0.84 * rate,
          r = (1 - rate) ** 1.5 * mix(345, 227) + 16;
        const px = cx + r * cos(angle),
          py = cy + r * 0.78 * sin(angle);
        const l = 7 + rand(i + 3) * 17;
        slash(
          px,
          py,
          l * cos(angle),
          0.8 * l * sin(angle),
          1 + rand(i + 21) * 2.8,
          i % 3 ? ivory : hue,
        );
      }
    });
    alpha(wave(t, 0.388, 0.57, 0.795, 0.961), () => {
      for (let i = 0; i < 19; i++) {
        let f = (rand(i + 71) + now * 0.33) % 1,
          side = i % 2 ? 1 : -1,
          ang = i * 19 + now * 2.7,
          d = rand(i + 10);
        let X = cx + side * (66 + f * W * 0.63),
          Y = y - 205 - d * 446 + f * 322 + sin(ang) * 41;
        if (Y > y - 92 && Math.abs(X - x) < 110) continue;
        let r = 4 + d * 10;
        foldFragment(garden, X, Y, r, ang, i);
      }
    });

    // A pressure ring releases at takeoff. The light under the figure belongs
    // to the guide and never samples any section of the old painting.
    if (a.support === "ground") {
      ground(a.x, a.y, 1 - lift * 0.45, 1 - lift);
      specks(a.x, a.y, (t - 0.062) / 0.165, 0.65, 27);
    }
    if (garden.support === "ground" && t > 0.705)
      ground(garden.x, garden.y, 0.38 + settle * 0.62, settle);
    const airStart = a.support === "ground" ? 0 : 1,
      airEnd = garden.support === "ground" ? 0 : 1;
    const power = lerp(lerp(airStart, 1, lift), airEnd, settle);
    liftTrail(x, y, (scale / 181) * (hana ? 1.12 : 0.84), power);
    signature(x, y + 3, reach * float, open, 0.91);
    let hands = null;
    if (row < 0) {
      const landing = t > 0.838 && t < 0.911 && garden.support === "ground";
      if (alt) hands = held(landing ? 5 : t < 0.1 || t > 0.913 ? 2 : 0, x, y);
      else if (landing) figure(5, x, y, scale);
      else if (t > 0.75 && t <= 0.855 && leadActor) figure(8, x, y, scale);
      else if (t > 0.75 && t <= 0.855) figure(7, x, y, scale);
      else figure(t > 0.913 ? 1 : 0, x, y, scale);
    } else hands = held(row, x, y);
    touchdown(garden, (t - 0.86) / 0.13, 0.53);
    if (hands && reach > 0.01) {
      const showGrip = wave(t, 0.105, 0.208, 0.603, 0.726);
      for (const [i, [px, py]] of hands.entries()) {
        let edgeX = edge(i ? 1 : -1, py);
        alpha(showGrip, () => {
          if (row === 1) {
            let dirInk = i ? 1 : -1;
            for (let l = 0; l < 4; l++) {
              const v = (rand(l + 31) + now * 0.7) % 1;
              let xf = lerp(px, edgeX, v),
                d0 =
                  sin(v * PI) *
                  (0.55 + 0.55 * rand(l)) *
                  lerp(11, 83, crescent);
              let yf = py + (l % 2 ? 1 : -1) * d0,
                thick = (1 + v * 3) * crescent;
              slash(xf, yf, dirInk * 22, -4, thick, ivory);
              let r = (3 + rand(l + 13) * 7) * crescent;
              poly(
                [
                  xf - r * 1.8,
                  yf - 2 * r,
                  xf + r,
                  yf,
                  xf - r * 0.4,
                  yf + 2.7 * r,
                  xf - r,
                  yf,
                ],
                l % 2 ? hue : ivory,
                ink,
                1.4,
              );
            }
            let d = edgeX - px,
              bend =
                (signal ? (i ? 1 : -1) : 1) * Math.min(71, Math.abs(d) * 0.16);
            const strand = new window.Path2D();
            strand.moveTo(px, py);
            strand.quadraticCurveTo(px + d * 0.59, py - bend, edgeX, py);
            for (let [w, f] of [
              [5, ink],
              [3, hue],
              [1.3, ivory],
            ]) {
              c.lineWidth = w;
              c.strokeStyle = f;
              c.stroke(strand);
            }
            for (let j = 0; j < 5; j++) {
              let q = (now * 1.28 + rand(j)) % 1;
              flare(
                px + d * q,
                py - bend * (2 * q * (1 - q)),
                4 + j * 0.44,
                0.2,
                hue,
              );
            }
          }
          glow(px, py, 36, hue, 0.87);
          flare(px, py, 9 + 4 * sin(14 * now + i), 0.19);
        });
      }
      if (hana)
        alpha(reach, () => {
          arc(x + 36, y, 28 + 6 * sin(8 * t), 0.17, ivory, t * 24);
        });
      if (signal)
        alpha(reach, () => {
          for (let j = 0; j < 3; j++) {
            let r = 15 + ((t * 4 + j * 0.34) % 1) * 61;
            arc(cx + 20, cy - 5, r, 1, hue, t * 11 + j);
          }
        });
    }
    lead(garden, ease(t, 0.915, 0.994));
  }
  function walkSun() {
    const a = position(0),
      b = position(1),
      u = ease(t, 0.32, 0.705),
      pulse = wave(t, 0.14, 0.302, 0.565, 0.806);
    let groundY = lerp(a.y, b.y, u),
      x = travelX(a, b, u),
      y = groundY;
    const sweep = wave(t, 0.266, 0.372, 0.59, 0.731);
    const idx =
      t < 0.115
        ? 0
        : t < 0.196
          ? 2
          : t < 0.652
            ? 3
            : t < 0.749
              ? 5
              : t < 0.861
                ? 0
                : 2;
    scene(a, b, ease(t, 0.391, 0.595), 0, { x, y: y - 104 });
    grade(pulse * 0.191);
    solarRipple(0.282, 0.391, 0.705);
    let start = hana ? x + 36 : x + 57,
      handX = hana ? x + 39 : x + 71,
      handY = y - scale * (hana ? 0.817 : 0.906);
    let targetX = b.tx,
      targetY = b.ty - 15;
    let orbit = 25 + 43 * pulse;
    if (pulse > 0) {
      alpha(pulse, () => {
        const r = 73 + 84 * pulse;
        at(x, y - 94, 0.1, 1, 1, () => {
          glow(0, 0, r * 1.6, ember, 0.8);
          oval(0, 0, r, r, "#ffe46642", ink, 6);
          oval(0, 0, r - 4, r - 4, null, sun, 7);
          oval(0, 0, r - 17, r - 17, null, ivory, 2);
          for (let j = 0; j < 24; j++)
            at(0, 0, (j * PI) / 12 + t * 2.7, 1, 1, () => {
              poly(
                [-5, -r, 0, -r - (j % 2 ? 19 : 56), 6, -r],
                j % 4 ? sun : ivory,
                ink,
                2,
              );
            });
        });
      });
      alpha(sweep, () => {
        // The light forms a path on the ground, supporting both boot and staff contacts.
        for (let i = 0; i < 8; i++) {
          let f = i / 8,
            xx = x + dir * lerp(-255, 150, f),
            yy = lerp(a.y, b.y, f) + 12;
          if (dir * (xx - x) > 246) continue;
          let rim = val((227 + dir * (x - xx)) / 68);
          let len = val((Math.abs(b.x - a.x) + 248) / 8, 34, 132);
          alpha(rim, () =>
            poly(
              [
                xx - len * 0.5,
                yy + 7,
                xx - len * 0.35,
                yy - 5,
                xx + len * 0.48,
                yy - 9,
                xx + len * 0.43,
                yy + 2,
              ],
              i % 2 ? sun : ivory,
              ink,
              2.4,
            ),
          );
        }
        for (let i = 0; i < 31; i++) {
          let p = (rand(i) + now * 0.63) % 1;
          slash(
            x + dir * (139 - 350 * p),
            groundY - 6 - 82 * p * rand(i + 27),
            dir * (-10 - 66 * p),
            7,
            rand(i) * 3 + 1,
            i % 3 ? sun : ink,
          );
        }
        glow(start, y, 97, sun, 0.67);
      });
    }
    ground(x, y);
    signature(x, y, pulse, u);
    const f = held(idx, x, y, scale);
    if (idx === 3) {
      [handX, handY] = f[hana ? 0 : 1];
      const q = ease(t, 0.203, 0.429);
      alpha(pulse, () => {
        let oX = handX + 6,
          oY = handY - 9;
        if (q > 0) {
          const vx = lerp(oX, targetX, q),
            vy = lerp(oY, targetY, q),
            span = vx - oX;
          let ribbon = new window.Path2D();
          ribbon.moveTo(oX, oY);
          ribbon.quadraticCurveTo(oX + span * 0.43, vy - 135 * q, vx, vy);
          ribbon.quadraticCurveTo(oX + span * 0.45, vy - 72 * q, oX, oY);
          c.fillStyle = sun;
          c.fill(ribbon);
          c.strokeStyle = ink;
          c.lineWidth = 2.6;
          c.stroke(ribbon);
          c.beginPath();
          c.moveTo(oX, oY);
          c.quadraticCurveTo(oX + span * 0.44, vy - 105 * q, vx, vy);
          c.lineWidth = 4;
          c.strokeStyle = ivory;
          c.stroke();
          glow(vx, vy, 95, ember, 0.8);
          flare(vx, vy, 34, 0.24);
        }
        for (let i = 0; i < 5; i++) {
          let R = rand(i + 18) * 213 + 99;
          slash(
            oX + i * 3,
            oY,
            dir * R,
            -H,
            3 + (i % 2) * 4,
            [ivory, sun, ember][i % 3],
          );
        }
        glow(oX, oY, orbit, ember, 1);
        flare(oX, oY, 26 + 7 * sin(now * 8), 0.2);
        if (hana) arc(x + 41, y, 42, 0.16, sun, tick);
      });
    }
    if (a.surface !== "water")
      impact(a.x, a.y, (t - 0.282) / 0.152, 0.66, true);
    touchdown(b, (t - 0.705) / 0.15, 0.62, true);
    lead(b, ease(t, 0.872, 0.986));
  }
  // A swell rises behind the silhouette. The near lip passes in front
  // of the boots. Both volumes return to the same painted waterline.
  function tide(s, entering) {
    const { x, y } = s;
    const local = entering ? 1 - t : t;
    const lift = ease(local, 0.061, 0.335),
      roll = ease(local, 0.24, 0.408),
      breaks = ease(local, 0.363, 0.497);
    const sink = ease(local, 0.143 + 0.042 * (1 - motion.drive), 0.371);
    const waveHeight = lift * (1 - breaks);
    const level = y + scale * val((s.sourceY - y) / scale, 0.16, 0.69);
    const side = dir;
    const size = scale / 183;
    const swell = waveHeight * (level - y + scale * 1.12);
    const width = size * (0.78 + 0.22 * motion.load);
    const origin = x + side * (roll - 0.58) * scale * 0.32;
    const arcLift = (level - y + scale * 0.69) * sink * (1 - breaks);
    const body = "#09688a",
      sea = "#083452",
      surf = "#28c5cf",
      edge = "#8bf8eb",
      white = "#fffeed";
    const energy = wave(local, 0.038, 0.15, 0.426, 0.499);
    alpha(energy, () => {
      for (let j = 0; j < 4; j++) {
        const v = (local * 4 + j * 0.25) % 1,
          R = (68 + v * 201) * width;
        alpha(1 - v, () => {
          arc(x, level + 3, R, 0.109, ink, now + j);
          arc(x, level, R, 0.109, edge, now + j);
          slash(x - R * 0.71, level + R * 0.076, R * 0.85, 0, 3, white);
        });
      }
      glow(x, level, scale, body, 0.38);
    });
    if (waveHeight > 0.002) {
      at(
        origin,
        level,
        0,
        side * width * (0.69 + 0.31 * lift),
        swell / 233,
        () => {
          c.transform(1, 0, 0.24 - 0.36 * roll, 1, 0, 0);
          path(
            "M-263 1 Q-200 -8 -157 -66 C-106 -132 -121 -217 -8 -240 Q93 -266 156 -188 Q180 -155 159 -106 Q117 -186 52 -141 C-2 -108 27 -56 129 -19 L210 -6 Q117 19 20 9 L-118 13 L-82 6Z",
            sea,
            ink,
            4,
          );
          path(
            "M-225 -6 Q-154 -40 -123 -131 Q-90 -208 -27 -206 L-57 -175 Q-15 -210 71 -198 Q-59 -154 -30 -80 L-30 -105 Q-21 -45 112 -10 Q-36 -9 -75 -61 L-54 -26 Q-108 -38 -92 -131 Q-139 -74 -128 -36 L-118 -56 Q-106 -29 -69 -14Z",
            body,
          );
          path(
            "M-238 0 Q-172 -28 -145 -99 Q-108 -188 -46 -214 Q-82 -179 -95 -126 L-87 -139 Q-115 -53 -111 -40 L-104 -66 Q-98 -32 -37 -11 C-116 -39 -57 -189 56 -203 Q-48 -153 -39 -79 Q-24 -38 63 -18 C-15 -55 -8 -100 28 -126 Q-13 -86 44 -43 L92 -16 L23 -25 L45 -14 Q-48 -18 -68 -77 L-59 -48 Q-89 -65 -61 -144 Q-93 -85 -85 -33 L-99 -41 L-127 -16 L-134 -49 Q-163 -19 -238 0Z",
            surf,
          );
          path(
            "M-188 -26 Q-132 -91 -131 -128 L-115 -125 Q-92 -223 -31 -225 Q-89 -188 -108 -98 L-116 -111 Q-146 -49 -188 -26 M-28 -49 C-67 -134 68 -210 107 -180 Q-22 -160 -28 -49Z",
            edge,
          );
          // Irregular white lip, a hollow curl and a trailing spray.
          path(
            "M-134 -111 Q-119 -181 -90 -190 L-100 -203 L-76 -201 Q-77 -234 -41 -228 Q-23 -258 5 -241 Q41 -266 65 -239 Q99 -252 117 -219 Q153 -218 148 -189 Q179 -184 161 -161 Q190 -140 154 -108 L158 -86 L141 -101 L136 -128 Q109 -115 105 -146 Q92 -137 75 -154 Q68 -135 48 -138 Q64 -178 106 -173 Q81 -197 39 -180 L52 -193 Q4 -198 -24 -159 L-17 -182 Q-64 -174 -69 -140 L-79 -159 Q-96 -146 -91 -126 L-110 -139Z",
            edge,
            ink,
            3.8,
          );
          path(
            "M-114 -159 Q-88 -195 -67 -190 Q-73 -229 -39 -219 Q-30 -248 5 -231 Q33 -255 68 -227 Q105 -239 108 -210 Q149 -212 135 -184 Q166 -185 153 -144 L143 -164 Q141 -137 119 -156 L121 -181 Q101 -174 102 -199 Q81 -188 72 -208 Q33 -220 0 -194 L4 -206 Q-33 -192 -46 -169 L-43 -192 Q-94 -178 -114 -159Z",
            white,
          );
          for (let j = 0; j < 11; j++) {
            const r = j % 2 === 0 ? 1 : -1;
            slash(
              -52 - j * 7,
              -134 + j * 7,
              -12 - r * 4,
              32 + j * 2,
              1.3,
              j % 3 ? ink : white,
            );
          }
        },
      );
    }
    const lipY = level - arcLift;
    if (local < 0.353) {
      const support = 1 - ease(local, 0.103, 0.213);
      if (support > 0) liftTrail(x, y, scale / 188, support);
      c.save();
      c.beginPath();
      c.rect(0, 0, W, lipY + 6);
      c.clip();
      const dip = sink * (scale * 0.68 + level - y);
      if (entering && t > 0.89) pointToBeacon(x, y, scale);
      else figure(local < 0.114 ? 0 : local < 0.174 ? 6 : 2, x, y + dip, scale);
      c.restore();
    }
    if (energy > 0.001)
      alpha(energy, () => {
        at(x, level, 0, side * width * (0.58 + 0.42 * lift), 1, () => {
          const crest = arcLift;
          if (crest > 0.5)
            at(0, 0, 0, 1, crest / 135, () => {
              path(
                "M-221 1 Q-121 -4 -99 -75 Q-97 -104 -117 -132 Q-39 -111 79 -148 Q128 -160 164 -77 Q114 -129 67 -76 Q66 -21 214 -6 L113 9 L50 4 L-81 17Z",
                body,
                ink,
                3.2,
              );
              path(
                "M-158 -7 Q-101 -23 -111 -83 Q-94 -56 -75 -64 L-90 -54 Q-76 -102 24 -112 Q-93 -56 -38 -10 L-53 -41 Q-62 -85 94 -132 Q20 -79 62 -45 Q85 -18 144 -8 Q16 -15 5 -64 L12 -33 Q-36 -33 -52 -57 L-29 -21 Q-108 -41 -80 -78 Q-106 -25 -158 -7Z",
                surf,
              );
            });
          at(0, -crest, 0, 1, Math.min(1, energy + breaks * 0.8), () => {
            path(
              "M-166 17 Q-117 -1 -136 -31 L-115 -23 Q-79 -38 -48 -11 Q-18 -26 0 -14 Q73 -69 116 -24 Q151 -26 155 10 Q117 -10 88 17 L99 -1 Q61 0 24 31 L29 17 Q-23 23 -56 13 L-44 24 Q-85 28 -107 7Z",
              edge,
              ink,
              3.3,
            );
            path(
              "M-125 -20 Q-108 -8 -87 -19 Q-61 -17 -53 -6 Q-19 -16 -2 -5 Q49 -52 88 -32 Q107 -33 119 -15 Q136 -17 143 -5 Q90 -19 61 6 L67 -9 Q39 -8 2 19 L12 8 Q-61 16 -79 0 L-77 9 Q-109 12 -125 -20",
              white,
            );
          });
          // Break up the contact line with horizontal skids and whitecaps.
          for (let j = 0; j < 13; j++) {
            const d = j % 2 ? 1 : -1;
            const v = rand(45 + j);
            at(
              d * (83 + 124 * v),
              4 + 10 * sin(j),
              0,
              d * (0.34 + v * 0.49),
              0.5 + breaks * 0.48,
              () => {
                path(
                  "M-70 3 Q-19 -7 -42 -33 Q-20 -17 -17 -24 Q-7 -50 12 -18 Q36 -23 48 -5 L81 2 L5 5 L27 10Z",
                  j % 3 ? edge : white,
                  ink,
                  3,
                );
                slash(-74, 5, 170, -1, 3, white);
              },
            );
          }
        });
        for (let j = 0; j < 39; j++) {
          const v = (rand(71 + j) + local * 3.1) % 1,
            d = j % 2 ? 1 : -1;
          const front = j % 3 === 0;
          const px = front
            ? origin + side * width * (75 + 162 * v)
            : x + d * width * (100 + (50 + rand(86 + j) * 101) * v);
          const py =
            (front ? level - swell : lipY) -
            v * (1 - v) * scale * (0.86 + rand(j)) +
            v * v * (front ? swell : arcLift);
          const r = size * (2.5 + 4 * rand(47 + j));
          at(px, py, d * (v * 2.2 - 0.84), r, r, () =>
            path(
              "M0 -2 Q1.6 .1 .4 .8 Q-1.6 1 -1 -.5Z",
              j % 3 ? edge : white,
              ink,
              0.38,
            ),
          );
        }
        signature(x, level, energy, local * 2, 0.88);
      });
    if (entering) lead(s, ease(t, 0.892, 0.989));
  }
  // Aerial endpoints have no ground for a sand portal. Draw the lifting
  // column from the furnace or cloud layer, closing it around both feet.
  // The mouth of the furnace stays in the floor. A back flame lights the
  // silhouette before the near flame rises past the boots, then collapses
  // into the furnace. On arrival the curtain opens onto the guide.
  function furnace(s, entering) {
    const { x, y } = s,
      local = entering ? 1 - t : t;
    const bed = s.sourceY ?? y + scale * 0.46;
    const flicker = now * 11,
      build = ease(local, 0.036, 0.185),
      quench = 1 - ease(local, 0.388, 0.497);
    const strength = build * quench,
      sink = ease(local, 0.155, 0.39),
      load = (scale / 180) * (0.8 + 0.2 * motion.load);
    const radius = load * (54 + 46 * strength);
    const rear = (bed - y + scale * 1.35) * strength;
    const front = (bed - y + scale * 1.21) * ease(local, 0.127, 0.37) * quench;
    const hue = "#fa4212",
      rim = "#751526",
      hot = "#ff9910",
      core = "#fff481";
    function flame(cx, base, w, h, lean, phase, near) {
      if (h < 1) return;
      // Long curved silhouette with a hooked crest and two shorter side tongues.
      const tip = lean + 12 * sin(phase),
        knee = 9 * sin(phase * 1.4);
      at(cx, base, 0, w / 100, h / 200, () => {
        path(
          `M-49 0 C-72 -39 -37 -73 -51 -103 Q-32 -95 -29 -68 C-9 -101 -56 -130 -11 -168 Q-18 -143 -7 -136 C14 -158 ${tip - 17} -182 ${tip} -204 C${tip - 5} -176 ${30 + knee} -161 22 -130 Q19 -117 13 -111 Q39 -116 39 -144 C58 -98 17 -71 41 -59 Q52 -65 51 -91 C79 -38 48 -34 48 0 Q0 12 -49 0Z`,
          near ? hue : rim,
          ink,
          3.8,
        );
        path(
          `M-43 0 Q-53 -28 -39 -70 Q-37 -45 -24 -48 C-6 -73 -38 -92 -14 -127 Q-14 -108 -5 -104 C-3 -124 ${tip + 11} -135 ${tip} -177 C${tip + 41} -127 -6 -109 12 -88 Q24 -89 36 -118 Q32 -88 24 -77 C13 -48 45 -47 46 -29 L40 0 Q4 10 -43 0Z`,
          near ? hot : hue,
        );
        path(
          `M-34 0 Q-37 -17 -28 -43 Q-26 -32 -19 -26 C-11 -52 -20 -70 ${knee + 4} -98 Q-4 -73 8 -61 Q19 -71 21 -83 C26 -49 11 -43 25 -27 Q32 -30 32 -39 L38 -3 Q0 8 -34 0Z`,
          near ? core : hot,
        );
        if (near)
          path(
            "M-18 1 Q-7 -26 -12 -40 Q-1 -33 3 -18 Q12 -29 10 -51 C29 -19 12 -16 21 1Z",
            ivory,
          );
      });
    }
    alpha(strength, () => {
      glow(x, bed, scale * 1.2, hue, 0.73);
      glow(x, bed - rear * 0.55, scale * 1.08, hot, 0.54);
      oval(x, bed + 1, radius * 1.31, radius * 0.18, rim, ink, 4);
      oval(x, bed, radius * 1.22, radius * 0.146, hot, hue, 3);
      flame(
        x - dir * radius * 0.57,
        bed,
        radius * 0.92,
        rear * (0.72 + 0.05 * cos(flicker)),
        dir * 18,
        flicker,
        false,
      );
      flame(
        x + dir * radius * 0.54,
        bed,
        radius * 0.94,
        rear * (0.62 + 0.07 * sin(flicker)),
        -dir * 18,
        flicker + 2,
        false,
      );
      flame(
        x,
        bed,
        radius * 1.34,
        rear * (1 + 0.04 * sin(flicker)),
        dir * 24,
        flicker + 1,
        true,
      );
    });
    if (local < 0.396) {
      liftTrail(x, y, scale / 185, 1 - ease(local, 0.077, 0.156));
      c.save();
      c.beginPath();
      c.rect(0, 0, W, bed - front * 0.42);
      c.clip();
      if (entering && t > 0.89) pointToBeacon(x, y, scale);
      else
        figure(
          local < 0.09 ? 0 : local < 0.15 ? 6 : 2,
          x,
          y + sink * (bed - y + scale * 0.62),
          scale,
        );
      c.restore();
    }
    alpha(strength, () => {
      flame(
        x + radius * 0.53,
        bed + 3,
        radius * 0.98,
        front * (0.78 + 0.07 * cos(flicker)),
        -24,
        flicker + 4,
        true,
      );
      flame(
        x - radius * 0.54,
        bed + 4,
        radius * 0.97,
        front * (0.61 + 0.11 * sin(flicker)),
        22,
        flicker + 1,
        true,
      );
      flame(
        x,
        bed + 6,
        radius * 1.31,
        front * (1 + 0.062 * sin(flicker)),
        dir * 23,
        flicker + 3,
        true,
      );
      oval(x, bed + 6, radius * 0.83, 4, ivory);
      for (let j = 0; j < 29; j++) {
        const f = (rand(j + 63) + now * (0.68 + rand(57 + j) * 0.5)) % 1;
        const px =
          x +
          (j % 2 ? 1 : -1) *
            radius *
            (0.54 + rand(j) + 0.14 * sin(j + f * 10)) +
          dir * f * 38;
        const py = bed - f * (rear + 50) * (0.5 + rand(j + 1) * 0.65),
          size = (1 - f) * load * (0.4 + rand(j + 4));
        at(px, py, 0.35 * sin(now * 7 + j), size, size, () =>
          path(
            "M0 4 Q-6 2 1 -11 Q1 -6 4 -4 Q6 2 0 4Z",
            j % 3 ? core : hot,
            hue,
            1.3,
          ),
        );
      }
    });
    if (entering) lead(s, ease(t, 0.892, 0.989));
  }
  function engulf(s, entering) {
    if (s.surface === "heat") {
      furnace(s, entering);
      return;
    }
    if (s.surface === "water") {
      tide(s, entering);
      return;
    }
    const colour = "#a2b3df",
      bright = ivory;
    const { x, y } = s,
      level = s.sourceY ?? y + scale * 0.46;
    const local = entering ? 1 - t : t;
    const lift = ease(local, 0.05, 0.22),
      cover = ease(local, 0.17, 0.398);
    const opacity = wave(local, 0.052, 0.19, 0.427, 0.498);
    const top = lerp(level, y, lift) - cover * scale;
    const radius = scale * (0.44 + motion.load * 0.13);
    function billows(front) {
      alpha(opacity, () => {
        for (let j = 0; j < 20; j++) {
          const d = j % 2 ? 1 : -1,
            f = (rand(j) + local * 3) % 1;
          const px = x + d * radius * (0.21 + rand(j + 1) * 0.84);
          const py = lerp(level, top, f);
          puff(px, py, 0.48 + 0.34 * rand(j), j % 3 ? colour : bright, d);
        }
        if (front) {
          glow(x, top, scale * 0.86, bright, 0.42);
          for (let j = 0; j < 8; j++) {
            const px = x + radius * (j / 4 - 0.87),
              dy = sin(now * 6 + j) * 13;
            puff(px, top + dy + 10, scale / 230, bright, j % 2 ? 1 : -1);
          }
          signature(x, top, opacity, local * 2);
        }
      });
    }
    billows(false);
    if (local < 0.409) {
      liftTrail(x, y, scale / 185, 1 - ease(local, 0.121, 0.217));
      c.save();
      c.beginPath();
      c.rect(0, 0, W, top + 5);
      c.clip();
      if (entering && t > 0.89) pointToBeacon(x, y, scale);
      else
        figure(
          local < 0.094 ? 0 : local < 0.162 ? 6 : 2,
          x,
          y + cover * scale * 0.38,
          scale,
        );
      c.restore();
    }
    billows(true);
    if (entering) lead(s, ease(t, 0.892, 0.989));
  }
  function fold() {
    const a = position(
        2,
        from.surface === "sand"
          ? dir * W * mix(0.17, 0.185) * ease(t, 0.062, 0.395)
          : 0,
      ),
      b = position(3);
    const sink = ease(t, 0.199 + 0.088 * (1 - motion.drive), 0.403),
      rise = ease(t, 0.573, 0.764 + 0.056 * (motion.load - 1));
    const u = ease(t, 0.392, 0.611),
      q = wave(t, 0.103, 0.207, 0.767, 0.858);
    // The plate change is confined to the interval in which the guide is below ground.
    scene(a, b, ease(t, 0.433, 0.565), 2);
    grade(0.085 * q);
    let g = t < 0.5 ? a : b,
      x = travelX(a, b, u),
      y = lerp(a.y, b.y, u) + 47 * 4 * u * (1 - u),
      tunnel = sin(PI * u);
    if (medium !== "sand") {
      engulf(g, t >= 0.5);
      return;
    }
    if (t < 0.1 || t > 0.863) {
      ground(g.x, g.y);
      figure(t < 0.066 || t > 0.89 ? 1 : 0, g.x, g.y, scale);
      if (t > 0.89) lead(b, ease(t, 0.892, 0.989));
      return;
    }
    const contact = t < 0.4 ? 1 - sink : rise;
    ground(g.x, g.y, 1, contact);
    const d = q * (1 - tunnel) * (0.72 + 0.28 * motion.load),
      bump = tunnel;
    if (d > 0.002) {
      at(x, y, 0, dir * d, d, () => {
        const R = 144 + 4 * sin(22 * t);
        oval(0, 0, R, 24, ink);
        oval(0, 1, R * 0.88, 19, sienna);
        oval(0, 2, R * 0.69, 14, "#140c19");
        for (let j = 0; j < 8; j++) {
          at(0, 2, 0, 1, 0.22, () =>
            at(0, 0, j * 0.7854 + t * 19, 1, 1, () => {
              path(
                "M7 -13 Q76 -90 199 -47 Q109 -51 75 -10 Q85 -25 110 -34 Q49 -25 7 -13",
                j % 3 === 0 ? ivory : j % 3 === 1 ? ochre : dust,
                ink,
                2.4,
              );
            }),
          );
        }
        for (let j = 0; j < 4; j++)
          arc(0, 0, R + 6 + 13 * j, 0.175, j % 2 ? dust : ink, t * 24 + j * 2);
        for (let j = 0; j < 32; j++) {
          let z = (j * TAU) / 32 + t * 5.8,
            r = 167 + sin(j * 3) * 12;
          slash(
            cos(z) * r,
            sin(z) * r * 0.17,
            -32 * cos(z) - 55 * sin(z),
            10 * cos(z) - 6 * sin(z),
            j % 3 ? 2.3 : 4,
            j % 3 ? ink : ivory,
          );
        }
      });
      for (let j = 0; j < 20; j++) {
        let z = rand(j) * TAU + t * 12,
          D = (rand(j + 172) + t * 5) % 1,
          ar = (130 + 66 * D) * d;
        if (sin(z) < 0.18)
          puff(
            x + cos(z) * ar,
            y + sin(z) * ar * 0.16,
            d * (0.15 + 0.28 * D),
            j % 2 ? ochre : dust,
            cos(z) > 0 ? 1 : -1,
          );
      }
    }
    if (t < 0.403 || t > 0.573) {
      c.save();
      c.beginPath();
      c.rect(0, 0, W, g.y + 1);
      c.clip();
      const p = t < 0.152 ? 0 : t < 0.734 ? 2 : t < 0.813 ? 6 : 0;
      const z = alt ? scale : lerp(scale * 0.91, scale, contact);
      figure(p, g.x, g.y + (1 - contact) * (scale * 0.86 + 14), z);
      c.restore();
    }
    if (q > 0) {
      at(x, y, 0, dir * d, d, () => {
        // Sand breaks across the boot line. Its top stays below the knee.
        path(
          "M-156 -5 C-154 21 -73 30 3 28 Q147 28 161 -4 L129 5 L138 -6 Q67 12 -23 7 L5 3 Q-92 10 -122 -7 L-111 -1Z",
          ochre,
          ink,
          3.8,
        );
        path(
          "M-116 0 Q-54 15 79 9 L42 17 Q95 13 121 8 Q60 24 11 19 L23 15 Q-71 21 -116 0",
          dust,
        );
        path("M-78 7 Q-47 13 62 10 Q-19 18 -78 7", ivory);
        for (let j = 0; j < 24; j++) {
          let z = (rand(j) + t * 3) * TAU,
            m = cos(z),
            n = sin(z);
          if (n > 0) {
            let speed = rand(j * 4 + 33);
            slash(
              m * 154,
              n * 19 + 2,
              -n * 27 - 9,
              m * 3,
              2,
              j % 2 ? ivory : ink,
            );
            if (speed > 0.48)
              puff(
                m * 134,
                12 * n + 3,
                0.155 + speed * 0.23,
                dust,
                m > 0 ? 1 : -1,
              );
          }
        }
      });
    }
    if (bump > 0.01 && a.surface === "sand" && b.surface === "sand") {
      let trail = x - a.x;
      for (let n = 0; n < 6; n++) {
        let k = val(u - n * 0.05);
        puff(
          travelX(a, b, k) - dir * (75 + 11 * n),
          lerp(a.y, b.y, k) + 188 * k * (1 - k) + 2,
          0.48 * sin(PI * k) * bump,
          dust,
        );
      }
      for (let j = 0; j < 4; j++) {
        let s = val(u - j * 0.078),
          xx = travelX(a, b, s),
          yy = lerp(a.y, b.y, s) + 188 * s * (1 - s);
        arc(xx, yy, bump * (78 - 9 * j), 0.18, j % 2 ? ink : dust, s * 5);
      }
      at(x, y, 0, dir * bump, bump, () => {
        path(
          "M-176 5 Q-94 3 -61 -13 Q-11 -52 28 -28 Q59 -16 83 4 L48 1 L62 6 Q-25 -5 -74 6 L-68 1Z",
          ochre,
          ink,
          4,
        );
        path(
          "M-88 -4 Q-14 -53 32 -23 L9 -25 Q36 -19 57 -9 Q-2 -26 -45 -11 L-32 -19Z",
          ivory,
        );
        slash(-16, 14, -dir * trail, 6, 3, ink);
      });
    }
    signature(x, y, (1 - tunnel) * q * contact, t, 0.93);
    if (t > 0.573 && t < 0.84) {
      let f = norm(t, 0.573, 0.84);
      specks(b.x, b.y, f, 0.86, 67);
      for (let i = 0; i < 32; i++) {
        let v = (rand(i + 45) + 3 * f) % 1,
          dx = (rand(i + 41) - 0.5) * (129 + v * 60),
          dy = -contact * 124 * (1 - v);
        if (dx * dx > 196 && dy < -8)
          slash(
            b.x + dx,
            b.y + dy,
            dx * 0.026,
            3 + v * 9,
            2 * (1 - f),
            i % 2 ? ivory : dust,
          );
      }
    }
  }

  if (move === 0) {
    if (alt) walkSun();
    else solar();
  } else if (move === 1) surf();
  else if (move === 2) fold();
  else wrap();
}
