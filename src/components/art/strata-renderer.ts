import { DETACHED, REQUESTS, RETAINED } from "@/data/captures";
import { nearestIndex } from "@/components/charts/scale";

/**
 * The Stormlog mark as three sheets of memory blocks, in plain WebGL2 (no
 * library). Block heights on the top sheet follow the recorded training runs,
 * on the bottom sheet the recorded time to first token; the middle sheet is the
 * artifact. Illustration, not a chart.
 */
const GRID = 26;
const FOV = 0.42;

const VERT = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 aCell; // x, z, sheet, height
uniform mat4 uVP;
uniform vec2 uShift, uPtr;
uniform float uTime, uGap, uAspect, uHover, uScale, uPulse;
out vec3 vNormal, vLocal;
out float vLift, vSheet, vScan, vEdge;
void main() {
  float sheet = aCell.z;
  float y0 = (1.0 - sheet) * uGap;
  vec2 xz = aCell.xy;
  vec4 c = uVP * vec4(xz.x, y0, xz.y, 1.0);
  vec2 ndc = c.xy / c.w + uShift;
  float d = length((ndc - uPtr) * vec2(uAspect, 1.0));
  float touch = exp(-d * d * 22.0) * uHover;
  float ring = length(xz);
  float ripple = exp(-pow((ring - uPulse * 2.4) * 5.0, 2.0)) * (1.0 - uPulse) * step(0.001, uPulse);
  float wave = 0.5 + 0.5 * sin(xz.x * 3.1 + xz.y * 2.3 + uTime * 0.7 + sheet * 2.0);
  float scan = exp(-pow((xz.x + xz.y * 0.25 - (mod(uTime * 0.32 + sheet * 0.5, 3.6) - 1.8)) * 7.0, 2.0));
  float calm = sheet == 1.0 ? 0.35 : 1.0;
  vLift = aCell.w * (0.82 + 0.18 * wave) + wave * 0.07 * calm + touch * 0.55 + ripple * 0.5;
  float h = 0.05 + vLift * 0.42 + scan * 0.02;
  vec3 p = vec3(xz.x + aPos.x * uScale, y0 + aPos.y * h, xz.y + aPos.z * uScale);
  vNormal = aNormal; vLocal = aPos; vSheet = sheet;
  vScan = scan + touch * 0.8 + ripple;
  vEdge = ring;
  gl_Position = uVP * vec4(p, 1.0);
  gl_Position.xy += uShift * gl_Position.w;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vNormal, vLocal;
in float vLift, vSheet, vScan, vEdge;
out vec4 color;
void main() {
  float lift = clamp(vLift * 1.15, 0.0, 1.0);
  vec3 stone = mix(vec3(0.105, 0.122, 0.133), vec3(0.93, 0.945, 0.94), pow(lift, 1.25));
  vec3 mint = mix(vec3(0.05, 0.22, 0.14), vec3(0.36, 0.89, 0.63), clamp(lift * 1.9 + 0.28, 0.0, 1.0));
  vec3 base = vSheet == 1.0 ? mint : stone;
  float light = vNormal.y > 0.5 ? 1.0 : (vNormal.x > 0.5 ? 0.36 : 0.2);
  if (vNormal.y < 0.5) light *= 0.45 + 0.55 * vLocal.y;
  vec2 q = abs(vLocal.xz) * 2.0;
  float rim = vNormal.y > 0.5 ? smoothstep(0.78, 1.0, max(q.x, q.y)) * 0.16 : 0.0;
  vec3 c = base * light + rim * base;
  c += (vSheet == 1.0 ? vec3(0.25, 0.9, 0.6) : vec3(0.75, 0.85, 0.82)) * vScan * 0.22 * light;
  color = vec4(c, 1.0);
}`;

// prettier-ignore
const FACES: [number[], number[]][] = [
  [[0,1,0],  [-.5,1,-.5, -.5,1,.5, .5,1,.5, -.5,1,-.5, .5,1,.5, .5,1,-.5]],
  [[1,0,0],  [.5,0,-.5, .5,1,-.5, .5,1,.5, .5,0,-.5, .5,1,.5, .5,0,.5]],
  [[0,0,1],  [-.5,0,.5, .5,0,.5, .5,1,.5, -.5,0,.5, .5,1,.5, -.5,1,.5]],
  [[-1,0,0], [-.5,0,-.5, -.5,0,.5, -.5,1,.5, -.5,0,-.5, -.5,1,.5, -.5,1,-.5]],
  [[0,0,-1], [-.5,0,-.5, -.5,1,-.5, .5,1,-.5, -.5,0,-.5, .5,1,-.5, .5,0,-.5]],
];

function cells() {
  const out: number[] = [];
  const noise = (i: number, j: number) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let sheet = 0; sheet < 3; sheet++) {
    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        const x = ((i + 0.5) / GRID) * 2 - 1;
        const z = ((j + 0.5) / GRID) * 2 - 1;
        // Rounded square, like the corners of the mark.
        if (Math.abs(x) ** 6 + Math.abs(z) ** 6 > 0.86) continue;
        const u = i / (GRID - 1);
        let h = 0;
        if (sheet === 0) {
          const run = j < GRID * 0.68 ? RETAINED : DETACHED;
          const point = run.points[nearestIndex(run.points, u * 13)];
          h = (point[1] / 402) * 0.85 * (0.72 + 0.28 * noise(i, j));
        } else if (sheet === 2) {
          const r = REQUESTS[nearestIndex(REQUESTS, u * 60)];
          h = Math.min(1, r[1] / 3950) * 0.8 * (0.55 + 0.45 * noise(j, i));
        } else {
          h = 0.06 * noise(i + 9, j);
        }
        out.push(x, z, sheet, h);
      }
    }
  }
  return new Float32Array(out);
}

type Vec3 = [number, number, number];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Column-major projection * lookAt(origin). */
function viewProjection(eye: Vec3, aspect: number) {
  const z = unit(eye);
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  const f = 1 / Math.tan(FOV / 2);
  const near = 1;
  const far = 40;
  const a = (far + near) / (near - far);
  const b = (2 * far * near) / (near - far);
  const t: Vec3 = [-dot(x, eye), -dot(y, eye), -dot(z, eye)];
  const m = new Float32Array(16);
  for (let i = 0; i < 3; i++) {
    m[i * 4] = (f / aspect) * x[i];
    m[i * 4 + 1] = f * y[i];
    m[i * 4 + 2] = a * z[i];
    m[i * 4 + 3] = -z[i];
  }
  m[12] = (f / aspect) * t[0];
  m[13] = f * t[1];
  m[14] = a * t[2] + b;
  m[15] = -t[2];
  return m;
}

export interface StrataState {
  /** 0 stacked, 1 pulled apart. */
  open: number;
  /** Clip-space offset of the object. */
  shift: [number, number];
  /** Camera distance. */
  distance: number;
  pointer: { x: number; y: number; inside: boolean };
}

export interface Strata {
  draw(now: number, state: StrataState): void;
  pulse(now: number): void;
  /** Screen position of each sheet's right corner, in CSS px. */
  anchors: [number, number][];
  destroy(): void;
}

export function createStrata(canvas: HTMLCanvasElement): Strata | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Strata shader failed", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  const mesh = new Float32Array(FACES.flatMap(([n, v]) => Array.from({ length: 6 }, (_, i) => [...v.slice(i * 3, i * 3 + 3), ...n]).flat()));
  const instances = cells();
  const count = instances.length / 4;
  const buffer = (data: Float32Array) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  };
  buffer(mesh);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  buffer(instances);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 16, 0);
  gl.vertexAttribDivisor(2, 1);
  gl.enable(gl.DEPTH_TEST);

  const u = Object.fromEntries(
    ["uVP", "uShift", "uPtr", "uTime", "uGap", "uAspect", "uHover", "uScale", "uPulse"].map((n) => [n, gl.getUniformLocation(program, n)])
  );
  gl.uniform1f(u.uScale, (2 / GRID) * 0.8);

  // Eased values, so pointer and scroll jumps never snap.
  const eased = { px: 0, py: 0, hover: 0, open: 0, sx: NaN, sy: 0, dist: 0 };
  let pulseAt = -1;
  let lost = false;
  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const strata: Strata = {
    anchors: [[0, 0], [0, 0], [0, 0]],
    pulse(now) {
      pulseAt = now;
    },
    draw(now, s) {
      if (lost) return;
      const dpr = Math.min(devicePixelRatio, 1.75);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      const aspect = w / h;
      const k = Number.isNaN(eased.sx) ? 1 : 0.09;
      const ease = (from: number, to: number) => from + (to - from) * k;
      eased.px = ease(eased.px, s.pointer.x);
      eased.py = ease(eased.py, s.pointer.y);
      eased.hover = ease(eased.hover, s.pointer.inside ? 1 : 0);
      eased.open = ease(eased.open, s.open);
      eased.sx = ease(Number.isNaN(eased.sx) ? s.shift[0] : eased.sx, s.shift[0]);
      eased.sy = ease(eased.sy, s.shift[1]);
      eased.dist = ease(eased.dist, s.distance);

      const azimuth = Math.PI / 4 + eased.px * 0.16 + eased.open * 0.5;
      const elevation = 0.56 + eased.py * 0.07 - eased.open * 0.12;
      const eye: Vec3 = [
        Math.sin(azimuth) * Math.cos(elevation) * eased.dist,
        Math.sin(elevation) * eased.dist,
        Math.cos(azimuth) * Math.cos(elevation) * eased.dist,
      ];
      const vp = viewProjection(eye, aspect);
      const gap = 0.52 + eased.open * 0.5;
      const pulse = pulseAt < 0 ? 0 : (now - pulseAt) / 1400;
      if (pulse > 1) pulseAt = -1;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(u.uVP, false, vp);
      gl.uniform2f(u.uShift, eased.sx, eased.sy);
      gl.uniform2f(u.uPtr, eased.px, eased.py);
      gl.uniform1f(u.uTime, now / 1000);
      gl.uniform1f(u.uGap, gap);
      gl.uniform1f(u.uAspect, aspect);
      gl.uniform1f(u.uHover, eased.hover);
      gl.uniform1f(u.uPulse, pulse > 1 ? 0 : pulse);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, count);

      // The rightmost corner depends on the turn of the stack.
      for (let i = 0; i < 3; i++) {
        let best = -Infinity;
        for (const [cx, cz] of [[0.93, -0.93], [0.93, 0.93], [-0.93, -0.93], [-0.93, 0.93]]) {
          const y = (1 - i) * gap + 0.04;
          const cw = vp[3] * cx + vp[7] * y + vp[11] * cz + vp[15];
          const nx = (vp[0] * cx + vp[4] * y + vp[8] * cz + vp[12]) / cw + eased.sx;
          const ny = (vp[1] * cx + vp[5] * y + vp[9] * cz + vp[13]) / cw + eased.sy;
          if (nx > best) {
            best = nx;
            strata.anchors[i] = [((nx + 1) / 2) * w, ((1 - ny) / 2) * h];
          }
        }
      }
    },
    destroy() {
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteProgram(program);
    },
  };
  return strata;
}
