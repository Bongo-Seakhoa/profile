const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;

  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform sampler2D u_from;
  uniform sampler2D u_to;
  uniform sampler2D u_dust;
  uniform vec2 u_resolution;
  uniform vec2 u_from_size;
  uniform vec2 u_to_size;
  uniform vec2 u_dust_size;
  uniform vec2 u_sun_anchor;
  uniform float u_progress;
  uniform float u_direction;
  uniform float u_time;
  uniform int u_power;

  float hash21(vec2 value) {
    value = fract(value * vec2(123.34, 456.21));
    value += dot(value, value + 45.32);
    return fract(value.x * value.y);
  }

  float noise21(vec2 value) {
    vec2 cell = floor(value);
    vec2 local = fract(value);
    local = local * local * (3.0 - 2.0 * local);
    float a = hash21(cell);
    float b = hash21(cell + vec2(1.0, 0.0));
    float c = hash21(cell + vec2(0.0, 1.0));
    float d = hash21(cell + vec2(1.0, 1.0));
    return mix(mix(a, b, local.x), mix(c, d, local.x), local.y);
  }

  float fbm(vec2 value) {
    float result = 0.0;
    float amplitude = 0.5;
    mat2 rotation = mat2(0.80, -0.60, 0.60, 0.80);
    for (int octave = 0; octave < 4; octave += 1) {
      result += amplitude * noise21(value);
      value = rotation * value * 2.03 + 17.17;
      amplitude *= 0.5;
    }
    return result;
  }

  vec2 cover_uv(vec2 uv, vec2 image_size) {
    float viewport_aspect = u_resolution.x / max(u_resolution.y, 1.0);
    float image_aspect = image_size.x / max(image_size.y, 1.0);
    vec2 covered = uv;
    if (viewport_aspect < image_aspect) {
      float visible_width = viewport_aspect / image_aspect;
      covered.x = (uv.x - 0.5) * visible_width + 0.5;
    } else {
      float visible_height = image_aspect / viewport_aspect;
      covered.y = (uv.y - 0.5) * visible_height + 0.5;
    }
    return clamp(covered, 0.001, 0.999);
  }

  vec4 sample_from(vec2 uv) {
    return texture2D(u_from, cover_uv(uv, u_from_size));
  }

  vec4 sample_to(vec2 uv) {
    return texture2D(u_to, cover_uv(uv, u_to_size));
  }

  vec3 dune_surf(vec2 uv, float progress) {
    float direction_axis = u_direction > 0.0 ? uv.x : 1.0 - uv.x;
    float field = direction_axis + (fbm(vec2(uv.x * 3.2, uv.y * 5.4) - vec2(u_time * 0.025, 0.0)) - 0.5) * 0.07;
    float edge = progress * 1.28 - 0.14;
    float reveal = 1.0 - smoothstep(edge - 0.085, edge + 0.085, field);
    float travel = u_direction * 0.026;
    vec3 outgoing = sample_from(uv + vec2(travel * progress, 0.0)).rgb;
    vec3 incoming = sample_to(uv - vec2(travel * (1.0 - progress), 0.0)).rgb;
    vec3 color = mix(outgoing, incoming, reveal);

    vec2 dust_uv = cover_uv(uv, u_dust_size);
    if (u_direction < 0.0) dust_uv.x = 1.0 - dust_uv.x;
    dust_uv.x = clamp(
      dust_uv.x - u_direction * (progress - 0.5) * 0.09,
      0.001,
      0.999
    );
    vec3 dust = texture2D(u_dust, dust_uv).rgb;
    float dust_luma = max(dust.r, max(dust.g, dust.b));
    float dust_peak = pow(sin(3.14159265 * progress), 1.8);
    float dust_mask = smoothstep(0.035, 0.42, dust_luma) * dust_peak * 0.34;
    return color + dust * dust_mask * 0.70;
  }

  vec3 sandfold(vec2 uv, float progress) {
    float grain = fbm(uv * vec2(4.4, 5.8) + vec2(0.0, u_time * 0.015));
    float fine_grain = noise21(uv * vec2(28.0, 20.0) - u_time * 0.01);
    float field = uv.y + (grain - 0.5) * 0.19 + (fine_grain - 0.5) * 0.025;
    float threshold = mix(-0.18, 1.18, progress);
    float reveal = smoothstep(field - 0.055, field + 0.055, threshold);
    vec2 breathing = (uv - 0.5) * (0.018 * sin(3.14159265 * progress));
    vec3 outgoing = sample_from(uv + breathing).rgb;
    vec3 incoming = sample_to(uv - breathing * 0.65).rgb;
    vec3 color = mix(outgoing, incoming, reveal);
    float edge_peak = pow(sin(3.14159265 * progress), 0.7);
    float edge = (1.0 - smoothstep(0.0, 0.032, abs(threshold - field))) * edge_peak;
    vec3 warm_edge = vec3(0.86, 0.57, 0.30) * edge * 0.125;
    return color + warm_edge;
  }

  vec3 solar_step(vec2 uv, float progress) {
    float reveal = smoothstep(0.39, 0.61, progress);
    float lift = 0.018;
    vec3 outgoing = sample_from(uv + vec2(0.0, lift * progress)).rgb;
    vec3 incoming = sample_to(uv - vec2(0.0, lift * (1.0 - progress))).rgb;
    vec3 color = mix(outgoing, incoming, reveal);
    float bloom_peak = pow(sin(3.14159265 * progress), 5.0);
    vec2 aspect_uv = vec2((uv.x - u_sun_anchor.x) * u_resolution.x / max(u_resolution.y, 1.0), uv.y - u_sun_anchor.y);
    float bloom = 1.0 - smoothstep(0.02, 0.68, length(aspect_uv));
    bloom = pow(bloom, 1.7) * bloom_peak;
    color *= 1.0 + bloom_peak * 0.055;
    color += vec3(1.0, 0.78, 0.48) * bloom * 0.19;
    return color;
  }

  vec3 reality_fold(vec2 uv, float progress) {
    float fold = sin(3.14159265 * progress);
    float seam_anchor = 0.39;
    float distance_to_seam = abs(uv.x - seam_anchor);
    float side = uv.x < seam_anchor ? -1.0 : 1.0;
    float local_fold = exp(-distance_to_seam * 9.0) * fold;
    vec2 refracted_uv = uv + vec2(side * local_fold * 0.014, 0.0);
    float reveal = smoothstep(0.44, 0.56, progress);
    vec3 outgoing = sample_from(refracted_uv).rgb;
    vec3 incoming = sample_to(refracted_uv - vec2(side * local_fold * 0.005, 0.0)).rgb;
    vec3 color = mix(outgoing, incoming, reveal);
    float fold_shadow = exp(-distance_to_seam * 18.0) * fold;
    float seam = exp(-distance_to_seam * 170.0) * fold;
    color *= 1.0 - fold_shadow * 0.105;
    color += vec3(0.72, 0.78, 0.84) * seam * 0.16;
    return color;
  }

  void main() {
    float raw_progress = clamp(u_progress, 0.0, 1.0);
    if (raw_progress <= 0.0001) {
      gl_FragColor = sample_from(v_uv);
      return;
    }
    if (raw_progress >= 0.9999) {
      gl_FragColor = sample_to(v_uv);
      return;
    }
    float progress = smoothstep(0.0, 1.0, raw_progress);
    vec3 color;
    if (u_power == 0) {
      color = dune_surf(v_uv, progress);
    } else if (u_power == 1) {
      color = sandfold(v_uv, progress);
    } else if (u_power == 2) {
      color = solar_step(v_uv, progress);
    } else {
      color = reality_fold(v_uv, progress);
    }
    gl_FragColor = vec4(color, 1.0);
  }
`;

const powerIndexes = {
  "dune-surfing": 0,
  "sand-teleportation": 1,
  "solar-propulsion": 2,
  "reality-bending": 3,
};

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create scene-effects shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || "Unknown shader error.";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createProgram(gl) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to create scene-effects program.");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || "Unknown program error.";
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

function createTexture(gl, image) {
  const texture = gl.createTexture();
  if (!texture) throw new Error("Unable to create scene-effects texture.");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  return texture;
}

async function loadImage(source) {
  const image = new Image();
  image.decoding = "async";
  image.src = source;
  if (typeof image.decode === "function") {
    await image.decode();
  } else {
    await new Promise((resolve, reject) => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", reject, { once: true });
    });
  }
  return image;
}

export function createSceneEffects(canvas, { onContextLost } = {}) {
  if (!(canvas instanceof HTMLCanvasElement)) return null;

  let gl;
  let program;
  try {
    gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
    if (!gl) return null;
    program = createProgram(gl);
  } catch {
    return null;
  }

  // Keep the frame queue clear for input on CPU renderers.
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const software =
    info &&
    /swiftshader|llvmpipe|software|basic render|warp/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    );
  const positions = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positions);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const locations = {
    position: gl.getAttribLocation(program, "a_position"),
    from: gl.getUniformLocation(program, "u_from"),
    to: gl.getUniformLocation(program, "u_to"),
    dust: gl.getUniformLocation(program, "u_dust"),
    resolution: gl.getUniformLocation(program, "u_resolution"),
    fromSize: gl.getUniformLocation(program, "u_from_size"),
    toSize: gl.getUniformLocation(program, "u_to_size"),
    dustSize: gl.getUniformLocation(program, "u_dust_size"),
    sunAnchor: gl.getUniformLocation(program, "u_sun_anchor"),
    progress: gl.getUniformLocation(program, "u_progress"),
    direction: gl.getUniformLocation(program, "u_direction"),
    time: gl.getUniformLocation(program, "u_time"),
    power: gl.getUniformLocation(program, "u_power"),
  };

  gl.useProgram(program);
  gl.enableVertexAttribArray(locations.position);
  gl.vertexAttribPointer(locations.position, 2, gl.FLOAT, false, 0, 0);

  const textureCache = new Map();
  const dustSource = new URL(
    "./effects/dune-surf-dust-v01.webp",
    import.meta.url,
  ).href;
  let activeFrame = 0;
  let transition = null;
  let contextLost = false;
  const relief = createRelief({
    software,
    gl,
    canvas,
    textureFor,
    compileShader,
    program,
    position: locations.position,
    positions,
    busy: () => contextLost || Boolean(transition),
  });

  canvas.addEventListener("webglcontextlost", () => {
    contextLost = true;
    stop({ clear: false });
    onContextLost?.();
  });

  async function textureFor(source) {
    if (!source) throw new Error("A scene source is required.");
    if (contextLost)
      throw new Error("The scene-effects context is unavailable.");
    if (!textureCache.has(source)) {
      const pendingTexture = loadImage(source)
        .then((image) => ({
          texture: createTexture(gl, image),
          width: image.naturalWidth || image.width,
          height: image.naturalHeight || image.height,
        }))
        .catch((error) => {
          textureCache.delete(source);
          throw error;
        });
      textureCache.set(source, pendingTexture);
    }
    return textureCache.get(source);
  }

  function resize() {
    const scale = software
      ? Math.min(1, 960 / canvas.clientWidth, 640 / canvas.clientHeight)
      : Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * scale));
    const height = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
  }

  function bindTexture(unit, location, entry) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, entry.texture);
    gl.uniform1i(location, unit);
  }

  function render(progress, elapsed = 0) {
    if (!transition || contextLost || gl.isContextLost()) return;
    resize();
    gl.useProgram(program);
    bindTexture(0, locations.from, transition.from);
    bindTexture(1, locations.to, transition.to);
    bindTexture(2, locations.dust, transition.dust);
    gl.uniform2f(locations.resolution, canvas.width, canvas.height);
    gl.uniform2f(
      locations.fromSize,
      transition.from.width,
      transition.from.height,
    );
    gl.uniform2f(locations.toSize, transition.to.width, transition.to.height);
    gl.uniform2f(
      locations.dustSize,
      transition.dust.width,
      transition.dust.height,
    );
    gl.uniform2f(
      locations.sunAnchor,
      transition.sunAnchor[0],
      1 - transition.sunAnchor[1],
    );
    gl.uniform1f(locations.progress, progress);
    gl.uniform1f(locations.direction, transition.direction);
    gl.uniform1f(locations.time, elapsed / 1_000);
    gl.uniform1i(locations.power, transition.powerIndex);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function captureFrameSignature() {
    gl.finish();
    const pixels = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(
      0,
      0,
      canvas.width,
      canvas.height,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      pixels,
    );
    const error = gl.getError();
    if (error !== gl.NO_ERROR) {
      throw new Error(
        `Unable to read scene-effects pixels: WebGL error ${error}.`,
      );
    }
    let hashA = 2_166_136_261;
    let hashB = 3_735_928_559;
    let opaquePixels = 0;
    for (let index = 0; index < pixels.length; index += 1) {
      const value = pixels[index];
      if (value === undefined) continue;
      hashA = Math.imul(hashA ^ value, 16_777_619);
      hashB = Math.imul(hashB + value, 2_246_822_519) ^ (hashB >>> 13);
      if (index % 4 === 3 && value > 0) opaquePixels += 1;
    }
    return {
      signature: `${canvas.width}x${canvas.height}:${hashA >>> 0}:${hashB >>> 0}`,
      opaquePixels,
      pixelCount: canvas.width * canvas.height,
    };
  }

  function stop({ clear = true } = {}) {
    relief.stop();
    window.cancelAnimationFrame(activeFrame);
    activeFrame = 0;
    transition = null;
    canvas.classList.remove("is-active");
    if (clear && !contextLost && !gl.isContextLost()) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
  }

  async function prepare(options) {
    const powerIndex = powerIndexes[options.powerId] ?? 1;
    const [from, to] = await Promise.all([
      textureFor(options.fromSource),
      textureFor(options.toSource),
    ]);
    const dust = powerIndex === 0 ? await textureFor(dustSource) : from;
    if (contextLost || gl.isContextLost()) {
      throw new Error("The scene-effects context was lost during preparation.");
    }
    relief.stop();
    transition = {
      from,
      to,
      dust,
      direction: options.direction < 0 ? -1 : 1,
      duration: Math.max(40, options.duration || 2_000),
      powerIndex,
      sunAnchor: options.sunAnchor || [0.58, 0.3],
    };
    return true;
  }

  async function preloadTransition(options) {
    if (contextLost || gl.isContextLost()) return false;
    const powerIndex = powerIndexes[options.powerId] ?? 1;
    await Promise.all([
      textureFor(options.fromSource),
      textureFor(options.toSource),
      ...(powerIndex === 0 ? [textureFor(dustSource)] : []),
    ]);
    return true;
  }

  async function start(options) {
    stop();
    await prepare(options);
    canvas.classList.add("is-active");
    const startTime = performance.now();
    const tick = (now) => {
      if (!transition) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / transition.duration);
      render(progress, elapsed);
      if (progress < 1) {
        activeFrame = window.requestAnimationFrame(tick);
      }
    };
    render(0, 0);
    activeFrame = window.requestAnimationFrame(tick);
    return true;
  }

  async function preview(options) {
    stop();
    await prepare(options);
    canvas.classList.add("is-active");
    const progress = Math.max(0, Math.min(1, options.progress ?? 0.5));
    render(progress, 1_000);
    return captureFrameSignature();
  }

  return {
    get available() {
      return !contextLost && !gl.isContextLost();
    },
    start,
    stop,
    preview,
    preload: textureFor,
    relief,
    preloadTransition,
  };
}

function createRelief({
  software,
  gl,
  canvas,
  textureFor,
  compileShader,
  program,
  position,
  positions,
  busy,
}) {
  const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
  // One 13 × 10 inverse-depth chart per painting. 0 is sky, 9 is foreground.
  // Each light source records x, y, radius and type in the 960 × 540 painting.
  // 1–7: air, dust, fire, water, falls, stars and lamps. 8–10: heat, dunes and crosswind.
  const charts = {
    "threshold-dunes-outer": [
      "0000000000330 0000000033330 0000003333330 0000003333330 0000013333333 1111223333344 2222333345566 3333445566678 5555666778889 7788888899999",
      "220 234 214 8 492 408 235 9 620 356 200 9 784 329 143 9",
      "894 154 52 28 -2.8",
    ],
    "threshold-dunes-inner": [
      "9999977777779 9999976666669 9999856665669 9999850005119 9999850115119 9999853335589 9999855555689 9887766667789 8888888888889 9999999999999",
      "479 270 99 2 737 280 145 1 860 322 90 2",
    ],
    "stone-pass-outer": [
      "9999975555556 9999975555556 9999965555506 9999965550067 9999965500067 9999965500067 9999965543367 9999976555677 9999987767788 9999999999999",
      "751 260 103 8 641 202 165 2 531 274 101 2",
      "454 425 27 16 1.55 594 397 20 17 1.25 859 463 30 18 2 934 489 25 21 1.7 894 217 33 41 1.35",
    ],
    "stone-pass-inner": [
      "9863333333389 8713333333339 8003333333339 8013333333339 8333333333337 9777773333337 9777777333347 9777777655568 9888888888889 9999999999999",
      "173 205 96 2 300 322 133 2 399 341 29 7",
    ],
    "garden-origins-outer": [
      "8888888000000 8888888110000 8888833110000 8888333331000 8888333333111 8888333333111 8888833333188 8888833333388 8888883338888 8888883338888",
      "472 494 99 4 630 467 32 5 353 302 17 5 702 430 77 4",
    ],
    "garden-origins-inner": [
      "9999882211119 9999822233339 9999822233339 9999822233339 9999833333339 9999833333339 9999855555569 9999855588889 9999868888889 9999988888999",
      "411 467 97 4 397 394 33 5 362 260 18 5 733 289 131 2",
    ],
    "archive-echoes-outer": [
      "0000000011111 0000001333111 0000013333115 7900133333555 7900133333555 7901333333555 7991333333555 7993333334555 9999555557788 9999888888999",
      "484 455 292 10 164 490 28 7",
      "706 397 16 19 1.25 940 263 23 37 1.1",
    ],
    "archive-echoes-inner": [
      "9900000033559 9900003333559 9900003333559 9900033333559 9900033333559 9900133333559 9933333333559 9995566666689 9998888888899 9999999999999",
      "161 480 34 7 811 397 21 7 477 331 157 2",
      "159 94 48 32 -2.7 131 142 30 33 2.4 744 211 26 88 1.4 728 263 17 30 1.7",
    ],
    "forge-resolve-outer": [
      "0000000000000 0000003300009 0000033331009 0000133333019 0004133333889 0114333333889 5214333333889 8884333333889 8884555555889 8888888888889",
      "154 426 27 3 882 474 44 3 516 395 14 3 475 212 11 3 432 355 10 3 681 375 10 3 567 375 18 3",
      "802 377 22 107 1.9 779 459 34 57 3.2 762 502 28 32 2.9 235 324 14 60 1.6 209 380 23 34 2.8",
    ],
    "forge-resolve-inner": [
      "6666655333367 6666533333367 6666533333367 6666533333367 6666533333367 6666533333367 5555533333688 5555533336688 6666688888889 9999999999999",
      "784 284 15 3 538 390 25 3 448 255 19 3 342 501 10 3 59 399 13 3 464 413 11 3 607 417 8 3 245 535 5 3 683 428 15 7 773 464 15 7 884 345 22 7 254 413 11 7",
    ],
    "bazaar-skill-outer": [
      "9633000000002 9433300001222 9433333311323 9333333311555 9333333333555 9433333333555 9633333333555 9995555555779 9997766667899 9999988888999",
      "83 218 22 7 107 399 16 7",
      "138 186 11 5 -1 336 240 10 5 -.7 449 264 25 6 -1.1 492 258 16 6 -.9 459 282 9 5 -.55 649 161 22 12 -2 669 141 11 17 -1.3 735 244 26 8 -1.1 850 233 33 9 -1.25 915 263 23 9 -1 661 297 28 8 -1 304 136 21 15 -.85 345 151 27 14 -1.3",
    ],
    "bazaar-skill-inner": [
      "9999980000089 9999800000009 9900000011109 9900001133339 9900113333339 9933333333339 9993444444479 9999666666789 9999888888899 9999999999999",
      "337 256 90 8 97 121 35 7 925 201 40 7",
      "213 83 92 27 -1.3 261 137 11 20 1.7 184 133 11 18 1.25 664 248 27 19 -1 727 244 26 22 -1.25 578 257 34 17 -.95 810 245 24 11 -1 192 251 31 16 -1.15",
    ],
    "observatory-horizons-outer": [
      "0003300000000 0003300000000 0803300000000 0803300000000 0833333000000 0833333301111 0883333301111 8888833311111 8888833311111 8888833311111",
      "683 152 196 6 857 338 62 4 440 340 145 6",
      "416 153 67 34 -2.5 462 150 39 35 -2.8 520 163 73 22 -2.55 577 171 34 14 -2.8 248 260 57 15 -1 112 239 37 19 -1.2 580 279 19 9 -.9",
    ],
    "observatory-horizons-inner": [
      "8888830005589 8888830005589 8888833335589 8803533335539 8803033333539 8803033333539 8833333333559 8888855555589 8888887777789 8888888888889",
      "429 457 34 7 585 237 147 6 817 476 26 7 109 418 23 7 324 433 16 7 179 211 14 7 780 228 15 7 14 239 13 7",
    ],
    "oasis-audience-outer": [
      "9990000000000 9990000000000 9900000033000 9931113333311 9931133333333 9933333333333 9988333333388 9988855566788 9988887777888 9988888888888",
      "559 350 181 4 742 324 74 4 866 438 87 4 325 454 56 2",
    ],
    "oasis-audience-inner": [
      "9999800000779 9990000007779 9900000077779 9900000777779 9330003777779 9331113667779 9333333566779 9666666667789 9888888888889 9999999999999",
      "711 377 19 3 275 389 119 4 768 138 26 7 62 398 34 7 334 427 16 7 522 375 16 7 616 356 14 7 826 429 20 7 895 376 19 7 185 373 13 7",
    ],
  };
  const cols = 161,
    rows = 91;
  function terrainDepth(chart, flex) {
    const grid = chart.replaceAll(" ", "");
    // Interpolate depth with a cubic B-spline.
    function sample(x, y) {
      return +grid[clamp(y, 0, 9) * 13 + clamp(x, 0, 12)];
    }
    function cubic(a, b, c, d, u) {
      return (
        (a * (1 - u) ** 3 +
          b * (4 - 6 * u * u + 3 * u ** 3) +
          c * (1 + 3 * u + 3 * u * u - 3 * u ** 3) +
          d * u ** 3) /
        6
      );
    }
    const vertices = new Float32Array(cols * rows * 4);
    for (let i = 0; i < cols * rows; i++) {
      const x = i % cols,
        y = Math.floor(i / cols);
      const v = (x * 12) / (cols - 1),
        w = (y * 9) / (rows - 1),
        j = Math.floor(v),
        k = Math.floor(w);
      const row = (n) =>
        cubic(
          sample(j - 1, n),
          sample(j, n),
          sample(j + 1, n),
          sample(j + 2, n),
          v - j,
        );
      vertices[4 * i] = 10 * x;
      vertices[4 * i + 1] = 10 * y;
      vertices[4 * i + 2] =
        0.03 + 0.057 * cubic(row(k - 1), row(k), row(k + 1), row(k + 2), w - k);
    }
    // Cloth ellipses: centre, extent, deflection. Negative lifts a span.
    const areas = flex ? flex.split(" ").map(Number) : [];
    for (let k = 0; k < areas.length; k += 5) {
      const [cx, cy, rx, ry, lift] = areas.slice(k, k + 5);
      for (
        let y = Math.max(1, Math.floor((cy - ry) / 6));
        y < Math.min(rows - 1, (cy + ry) / 6);
        y++
      ) {
        for (
          let x = Math.max(1, Math.floor((cx - rx) / 6));
          x < Math.min(cols - 1, (cx + rx) / 6);
          x++
        ) {
          const i = (y * cols + x) * 4 + 3;
          const d = Math.max(
            0,
            1 - ((x * 6 - cx) / rx) ** 2 - ((y * 6 - cy) / ry) ** 2,
          );
          const a = lift * d * d * (3 - 2 * d);
          if (Math.abs(a) > Math.abs(vertices[i])) vertices[i] = a;
        }
      }
    }
    return vertices;
  }
  const geometry = new Map();
  let pipeline = null,
    active = null,
    raf = 0,
    pointerX = 0,
    pointerY = 0;
  async function build() {
    const relief = gl.createProgram();
    const vertex = compileShader(
      gl,
      gl.VERTEX_SHADER,
      `
  attribute vec4 plate;
  uniform float seconds;
  uniform vec2 crop,span,foot,points[3];
  uniform vec3 travel;
  varying highp vec2 uv;
  void main(){
    vec2 p=plate.xy;
    // Pin footsteps and markers to the CSS camera.
    float edge=min(min(p.x,1600.-p.x),min(p.y,900.-p.y));
    float pin=min(distance(p,points[0]),min(distance(p,points[1]),distance(p,points[2])));
    float weight=smoothstep(0.,100.,edge)*smoothstep(68.,204.,distance(p,foot))*smoothstep(43.,149.,pin);
    float depth=mix(.201,plate.z,weight);
    float w=1.-travel.z*depth;
    vec2 offset=(travel.xy+travel.z*(p-vec2(800.,450.)))*(depth-.201)/w;
    if(plate.w!=0.){

      float phase=dot(p,vec2(.032,.023));
      float gust=.76+.24*sin(.86*seconds-p.x*.004);
      float bend=gust*(.73*sin(2.6*seconds-phase)+.27*sin(4.37*seconds-1.84*phase));
      offset+=abs(plate.w)*1.667*bend*(plate.w<0.?vec2(.18,1.):vec2(1.,-.16));
    }
    vec2 pixel=crop+span*(p+offset);
    gl_Position=vec4((pixel*vec2(2.,-2.)+vec2(-1.,1.))*w,0.,w);
    uv=vec2(p.x/1600.,1.-p.y/900.);
  }
`,
    );
    const fragment = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
  precision highp float;
  varying vec2 uv;
  uniform sampler2D painting;
  uniform float seconds;
  uniform sampler2D field;
  uniform vec4 zones[12];
  uniform int atmosphere;

  float hash(vec2 p){
    vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
  float grain(vec2 p){
    return texture2D(field,(floor(p)+.5+smoothstep(0.,1.,fract(p)))/256.).r;
  }


  vec3 smoke(vec3 color,vec2 p,vec4 vent,float drift,float soot){
    float h=(vent.y-p.y)/vent.w;
    float x=(p.x-vent.x-drift*h*h)/vent.z;
    if(h<=0.||h>=1.||abs(x)>1.24)return color;
    float speed=seconds*(.18+13./vent.w);
    vec2 q=vec2(vent.x+x*1.6,h*5.8-speed*4.);
    float curl=grain(q*.75+vec2(seconds*.17,0.))-.5;
    x+=curl*(.44+h)+.09*sin(13.*h-3.*speed);
    q.x+=curl*1.62;
    q.y+=.36*sin(3.*x+q.y*1.4);
    float eddy=.57*grain(q)+.29*grain(q*2.15+vec2(0.,speed))+.14*grain(q*4.8);
    float width=.11+.66*sqrt(h)+.28*(eddy-.5);
    float core=1.-smoothstep(.0,width,abs(x));
    float opacity=core*smoothstep(0.,.09,h)*(1.-smoothstep(.54,1.,h));
    float detail=smoothstep(.22,.77,eddy);
    vec3 ash=mix(vec3(.24,.17,.13),vec3(.90,.77,.64),.25+.64*detail-.13*x);
    ash=mix(ash,vec3(.14,.11,.11),soot);
    ash+=vec3(.31,.09,.015)*(1.-h)*(1.-soot);
    return mix(color,ash,opacity*(.12+.48*detail));
  }

  vec3 flame(vec2 p,vec4 hearth,float t,vec3 base){
    vec2 d=(p-hearth.xy)/hearth.z;
    float h=-d.y;
    float lift=seconds*(1.9+6./hearth.z);
    float eddy=grain(vec2(d.x*2.+t*.37,h*2.7-lift));
    float x=d.x+.13*h*sin(t*3.-h*4.)+.42*(eddy-.5);
    float billow=grain(vec2(x*4.5+t,h*4.-lift*2.));
    float reach=.68+.28*sin(t*5.)+.72*billow;
    float hot=1.-smoothstep(.0,reach,abs(x)*1.26+max(0.,h));
    float rim=max(0.,1.-length(vec2(d.x,h*.76)));
    float bed=smoothstep(-.25,.04,h)*smoothstep(.025,.35,base.r-base.b);
    vec3 glow=vec3(1.,.32+.52*hot,.045+.46*hot)*(hot*1.29+rim*(.16+.44*eddy))*bed;

    for(int i=0;i<6;i++){
      float r=hash(vec2(float(i),hearth.x));
      float a=fract(t*(.42+.41*r)+r*7.);
      float trail=(r-.5)*(1.55-a)+.16*sin(8.*a+r*56.)+.18*a*a;
      vec2 s=vec2(d.x-trail,(h-a*(1.45+1.4*r))*.47)*hearth.z;
      float ember=1.-smoothstep(.06,.36+.59*r,length(s));
      glow+=vec3(1.,.62,.12)*ember*sin(a*3.14159);
    }
    return glow;
  }

  float channel(vec2 p){
    float y=p.y;
    float left=100.+175.*(1.-smoothstep(382.,399.,y))-55.*(1.-smoothstep(344.,379.,y));
    float right=368.+87.*(1.-smoothstep(354.,389.,y));
    float shore=448.-.096*max(0.,p.x-170.)-13.*smoothstep(239.,323.,p.x);
    float edge=min(min(p.x-left,right-p.x),min(y-345.,shore-y));
    edge=min(edge,length((p-vec2(334.,410.))*vec2(1.,.67))-21.);
    return smoothstep(0.,13.,edge);
  }

  float sweep(vec2 p,vec4 z){
    bool path=z.w==10.;
    float t=seconds*(path?85.:51.);
    vec2 q=p-z.xy;
    float side=q.x/z.z;
    float along=p.x-t+z.x;
    float height=q.y+(path?.026:.19)*q.x;
    float lift=grain(vec2(along*.009,z.y+seconds*.3));
    float y=height+lift*(path?14.:20.)+sin(along*.025)*3.;
    float rim=max(0.,1.-side*side-y*y/(path?265.:470.));
    if(rim<=0.)return 0.;
    vec2 curl=vec2(along*.017,y*.11);
    float veil=grain(curl+lift)+.43*grain(curl*2.4+seconds*.28);
    return rim*rim*lift*(.09+.37*veil*veil);
  }

  vec3 light(vec2 p,vec4 zone){
    float kind=zone.w;
    if(kind==8.)return vec3(0.);
    if(kind>=9.)return vec3(1.,.72,.4)*sweep(p,zone);
    vec2 d=(p-zone.xy)/zone.z;
    if((kind!=4.||atmosphere!=5)&&(abs(d.x)>1.||d.y>1.||d.y< -2.))return vec3(0.);
    float t=seconds+zone.x*.114;
    float pulse=.79+.095*sin(t*4.8)+.065*sin(t*7.9)+.05*cos(t*18.);
    float halo=max(0.,1.-length(d));
    vec3 amber=vec3(1.,.51,.115);
    if(kind==7.)return amber*halo*halo*(.18+.45*pulse+(atmosphere==2||atmosphere==5?.13*sin(t*9.):0.));
    if(kind==4.){

      vec2 u=d*vec2(1.,3.8);
      float rim=atmosphere==5?channel(p)*.34:max(0.,1.-dot(u,u));
      if(rim<=0.)return vec3(0.);
      vec2 pos=p*vec2(.082,.57);
      pos.y+=.55*sin(t*1.53+pos.x);
      float ripple=grain(pos+vec2(seconds*.88,-seconds*.56));
      float flash=smoothstep(.72,.975,ripple);
      return (atmosphere==5?vec3(1.,.79,.52):vec3(.79,1.,.98))*rim*(.036*ripple+.78*flash);
    }
    if(kind==5.){
      if(abs(d.y)>1.25)return vec3(0.);
      float trail=grain(vec2(p.x*.44,p.y*.072-t*3.7));
      return vec3(.77,.94,1.)*max(0.,1.-d.x*d.x)*(1.-smoothstep(.78,1.25,abs(d.y)))*.37*smoothstep(.32,.93,trail);
    }
    bool wind=kind==1.;
    if(wind)d.y*=3.7;
    float envelope=max(0.,1.-dot(d,d));
    if(envelope<=0.)return vec3(0.);
    vec3 result=vec3(0.);
    vec2 drift=wind?vec2(29.,-2.):kind==6.?vec2(.75,-.26):vec2(3.2,-6.8);
    vec2 cell=(p-drift*seconds)/23.;
    float seed=hash(floor(cell));
    vec2 v=fract(cell)-.5+.23*sin(vec2(19.,59.)*seed+t*vec2(.79,.42));
    float twinkle=.5+.5*sin(seed*57.+t*(1.+seed));
    float radius=wind?length(v*vec2(.46,1.)):length(v);
    float spark=1.-smoothstep(.006,.036+.046*seed,radius);
    float glow=1.-smoothstep(.0,.20,radius);
    vec3 tint=kind==6.?vec3(.63,.83,1.):vec3(1.,.82,.38);
    result+=tint*envelope*twinkle*(spark+.11*glow)*(wind?.49:.9);
    if(wind)result+=vec3(1.,.58,.27)*envelope*.15*grain((p-drift*t)*vec2(.011,.09));
    return result;
  }

  float fall(vec2 p, vec4 box, float slope){
    vec2 d=(p-box.xy)/box.zw;
    d.y-=slope*d.x;
    if(abs(d.x)>1.||d.y<0.||d.y>1.3)return 0.;
    float age=sqrt(.08+d.y);
    float flow=grain(vec2(p.x*1.27+age,age*14.-seconds*5.8));
    float foam=grain(p*.47+vec2(.5*seconds,-3.*seconds));
    float impact=smoothstep(.72,1.03,d.y)*(1.-smoothstep(1.03,1.3,d.y));
    return (1.-smoothstep(.68,1.,abs(d.x)))*(
      .58*smoothstep(.46,.93,flow)*smoothstep(0.,.16,d.y)*(1.-smoothstep(.82,1.,d.y))
      +impact*(.065+.34*foam));
  }
  vec3 garden(vec2 p){
    float streams=fall(p,vec4(385.,207.,4.,34.),0.)
       +fall(p,vec4(439.,193.,6.,24.),0.)
       +fall(p,vec4(632.,445.,24.,47.),.13)
       +fall(p,vec4(405.,438.,12.,10.),.01);
    vec3 gleam=vec3(.83,.97,1.)*streams;
    float sun=max(0.,1.-length(p-vec2(684.+sin(seconds*.37)*14.,287.))/162.);
    gleam+=vec3(1.,.79,.27)*sun*sun*(.094+.04*sin(seconds*.74));

    vec2 cell=p/64.+vec2(.041,.094)*seconds;
    float seed=hash(floor(cell));
    vec2 v=fract(cell)-.5+.32*sin(seconds*vec2(.66,.32)+vec2(11.,23.)*seed);
    float fade=smoothstep(.15,.83,seed)*(.5+.5*sin(seed*41.+seconds*1.66));
    gleam+=vec3(1.,.89,.36)*fade*(1.-smoothstep(.008,.028,length(v)));
    return gleam;
  }

  void main(){
    vec2 p=vec2(uv.x,1.-uv.y)*vec2(960.,540.);
    vec2 sampleUV=uv;
    vec4 sky=zones[0];
    if(sky.w==8.){

      vec2 d=(p-sky.xy)/sky.z;
      d.y*=4.4;
      float air=max(0.,1.-dot(d,d));
      if(air>0.){
        float w=grain(p*vec2(.064,.63)+seconds*vec2(-.46,1.3))-.5;
        sampleUV.y+=w*.0042*air*air;
      }
    }
    vec3 color=texture2D(painting,sampleUV).rgb;
    if(atmosphere==1){

      if(p.y>287.&&p.y<423.&&p.x>256.&&p.x<711.){
        vec3 steam=smoke(color,p,vec4(360.,389.,29.,103.),25.,.07);
        steam=smoke(steam,p,vec4(428.,364.,31.,76.),-26.,.26);
        steam=smoke(steam,p,vec4(680.,385.,29.,78.),14.,.16);
        color=mix(color,steam,.82);
        vec2 d=(p-vec2(514.,386.))/vec2(239.,39.);
        float air=max(0.,1.-dot(d,d));
        float haze=grain(p*vec2(.015,.067)+vec2(-.45,.19)*seconds);
        color=mix(color,vec3(.96,.62,.34),air*haze*.33);
      }
      if(p.x>667.&&p.y>146.){
        float banner=step(259.,p.y)*step(775.-.001*(p.y-332.)*(p.y-332.),p.x)*step(p.x,829.);
        vec3 steam=smoke(color,p,vec4(745.,374.,40.,171.),60.,.05);
        steam=smoke(steam,p,vec4(729.,378.,26.,125.),-28.,.17);
        color=mix(steam,color,banner);
        color=smoke(color,p,vec4(892.,466.,35.,167.),32.,.58);
      }
      if(p.y<130.){
        color=smoke(color,p,vec4(440.,89.,27.,103.),57.,.82);
        color=smoke(color,p,vec4(640.,108.,35.,117.),54.,.89);
        color=smoke(color,p,vec4(774.,125.,45.,142.),82.,.81);
      }
    }else if(atmosphere==2){
      color=smoke(color,p,vec4(787.,178.,28.,128.),-47.,.12);
      color=smoke(color,p,vec4(721.,236.,22.,87.),34.,.21);
    }
    vec3 glow=vec3(0.);
    vec4 hearth=vec4(0.);
    for(int i=0;i<12;i++){
      vec4 z=zones[i];
      if(z.w==0.)break;
      if(z.w==3.){
        vec2 d=(p-z.xy)/z.z;
        if(abs(d.x)<1.5&&d.y<.25&&d.y> -2.9)hearth=z;
      }else glow+=light(p,z);
    }
    if(hearth.z>0.)glow+=flame(p,hearth,seconds+hearth.x*.114,color);
    if(atmosphere==3)glow+=garden(p);
    if(atmosphere==4&&p.y>448.){
      float inlay=smoothstep(.094,.29,color.b-color.r)*smoothstep(448.,478.,p.y);
      float pulse=.51+.36*sin(seconds*1.35-p.x*.045)+.13*sin(seconds*3.1+p.y*.19);
      glow+=vec3(.09,.49,1.)*inlay*pulse;
    }
    gl_FragColor=vec4(color+(1.-color)*glow,1.);
  }
`,
    );
    gl.attachShader(relief, vertex);
    gl.attachShader(relief, fragment);
    gl.bindAttribLocation(relief, position, "plate");
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    gl.linkProgram(relief);
    if (parallel) {
      while (
        !gl.isContextLost() &&
        !gl.getProgramParameter(relief, parallel.COMPLETION_STATUS_KHR)
      )
        await new Promise(window.requestAnimationFrame);
    }
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(relief, gl.LINK_STATUS)) {
      gl.deleteProgram(relief);
      throw new Error("Unable to link scene relief.");
    }
    // Reuse a noise tile on unit 3, separate from travel textures.
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE,
      256,
      256,
      0,
      gl.LUMINANCE,
      gl.UNSIGNED_BYTE,
      Uint8Array.from({ length: 65536 }, (_, i) => Math.sin(i * 53.17) * 19847),
    );
    gl.activeTexture(gl.TEXTURE0);
    const faces = new Uint16Array((cols - 1) * (rows - 1) * 6);
    let k = 0;
    for (let y = 0; y < rows - 1; y++)
      for (let x = 0; x < cols - 1; x++) {
        const n = y * cols + x;
        faces[k++] = n;
        faces[k++] = n + cols;
        faces[k++] = n + 1;
        faces[k++] = n + 1;
        faces[k++] = n + cols;
        faces[k++] = n + cols + 1;
      }
    const index = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
    const u = (key) => gl.getUniformLocation(relief, key);
    return {
      relief,
      index,
      count: faces.length,
      painting: u("painting"),
      field: u("field"),
      crop: u("crop"),
      span: u("span"),
      foot: u("foot"),
      points: u("points[0]"),
      travel: u("travel"),
      zones: u("zones[0]"),
      time: u("seconds"),
      atmosphere: u("atmosphere"),
    };
  }
  function stop() {
    window.cancelAnimationFrame(raf);
    raf = 0;
    const previous = active;
    active = null;
    delete canvas.dataset.relief;
    if (!previous?.bound || gl.isContextLost()) return;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
    gl.bindBuffer(gl.ARRAY_BUFFER, positions);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);
  }
  function setup(a) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return false;
    const density = Math.min(
      window.devicePixelRatio || 1,
      2,
      (software ? 960 : 1920) / w,
      (software ? 640 : 1280) / h,
    );
    const width = Math.round(w * density),
      height = Math.round(h * density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    const s = Math.max(w / 1600, h / 900);
    const ox = ((w - 1600 * s) * a.focus[0]) / 100,
      oy = ((h - 900 * s) * a.focus[1]) / 100;
    const f = a.frame;
    const x = (f.left + f.width / 2 - w / 2) / 1.045 + w / 2;
    const y = (f.bottom - h / 2) / 1.045 + h / 2;
    gl.uniform2f(a.pipe.crop, ox / w, oy / h);
    gl.uniform2f(a.pipe.span, s / w, s / h);
    gl.uniform2f(a.pipe.foot, (x - ox) / s, (y - oy) / s);
    const pins = new Float32Array(6).fill(-500);
    a.points.slice(0, 3).forEach(([u, v], i) => {
      pins[2 * i] = u * 1600;
      pins[2 * i + 1] = v * 900;
    });
    gl.uniform2fv(a.pipe.points, pins);
    a.sizeDirty = false;
    return true;
  }
  function tick(now) {
    const a = active;
    if (!a || busy() || document.hidden || gl.isContextLost()) {
      stop();
      return;
    }
    if (a.sizeDirty || (now - a.last >= 40 && (!software || ++a.quiet > 5))) {
      a.quiet = 0;
      if (a.sizeDirty && !setup(a)) {
        stop();
        return;
      }
      const dt = Math.min(software ? 0.19 : 0.09, (now - a.last) / 1000);
      a.last = now;
      a.time += dt;
      const ease = 1 - Math.exp(-dt * 3.1);
      a.px += (pointerX - a.px) * ease;
      a.py += (pointerY - a.py) * ease;
      const t = a.time,
        warm = clamp(t / 0.65, 0, 1);
      const dx =
        0.58 * Math.sin(0.355 * t) + 0.135 * Math.sin(0.91 * t) - 0.72 * a.px;
      const dy = 0.33 * Math.cos(t * 0.42) - 0.47 * a.py;
      gl.uniform1f(a.pipe.time, t);
      gl.uniform3f(
        a.pipe.travel,
        27 * clamp(dx, -1, 1) * warm,
        13 * dy * warm,
        0.01 * (1 + Math.sin(0.343 * t - 0.7)) * warm,
      );
      // Travel preloading can change the active texture unit.
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, a.texture);
      gl.drawElements(gl.TRIANGLES, a.pipe.count, gl.UNSIGNED_SHORT, 0);
      if (!canvas.dataset.relief) canvas.dataset.relief = a.name;
    }
    raf = window.requestAnimationFrame(tick);
  }
  async function start(a) {
    try {
      const { texture } = await textureFor(a.source);
      if (active !== a) return;
      const g = await (pipeline ??= build());
      if (active !== a) return;
      if (!texture || document.hidden || gl.isContextLost() || busy()) {
        stop();
        return;
      }

      a.bound = true;
      a.pipe = g;
      gl.useProgram(g.relief);
      if (!geometry.has(a.name)) {
        const vertices = terrainDepth(charts[a.name][0], charts[a.name][2]);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        geometry.set(a.name, buffer);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, geometry.get(a.name));
      gl.vertexAttribPointer(position, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.index);
      gl.uniform1i(g.painting, 0);
      gl.uniform1i(g.field, 3);
      const zones = new Float32Array(48);
      zones.set(charts[a.name][1].split(" ").map(Number));
      gl.uniform4fv(g.zones, zones);
      gl.uniform1i(
        g.atmosphere,
        {
          "forge-resolve-outer": 1,
          "forge-resolve-inner": 2,
          "garden-origins-outer": 3,
          "observatory-horizons-inner": 4,
          "oasis-audience-inner": 5,
        }[a.name] || 0,
      );
      a.texture = texture;
      tick(performance.now());
    } catch {
      if (active === a) stop();
    }
  }
  function sync(source, focus, frame, points = []) {
    const name = source?.match(/\/([a-z-]+)-(?:960|1600)\.webp$/)?.[1];
    if (
      !charts[name] ||
      !frame ||
      document.hidden ||
      busy() ||
      gl.isContextLost()
    ) {
      if (active) stop();
      return;
    }
    if (active?.source === source) {
      active.focus = focus;
      active.frame = frame;
      active.points = points;
      active.sizeDirty = true;
      return;
    }
    if (active) stop();
    active = {
      source,
      focus,
      frame,
      name,
      points,
      last: performance.now(),
      time: 0,
      px: 0,
      py: 0,
      sizeDirty: true,
    };
    void start(active);
  }
  function pan(x = 0, y = 0) {
    pointerX = clamp(x, -1, 1);
    pointerY = clamp(y, -1, 1);
  }
  return { sync, pan, stop };
}
