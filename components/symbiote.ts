/* A glossy black mass that breathes and throws tendrils at the pointer: one fragment shader on a transparent canvas. */

const common = `
precision highp float;
uniform vec2 res;
uniform float time;
uniform vec2 aim;
float hash(vec2 q) { q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
float noise(vec2 q) {
  vec2 i = floor(q), f = fract(q);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 q) { return .55 * noise(q) + .3 * noise(q * 2.03 + 7.1) + .15 * noise(q * 4.01 + 3.7); }
`;

const creature = `${common}
float smin(float a, float b, float k) {
  float h = clamp(.5 + .5 * (b - a) / k, 0., 1.);
  return mix(b, a, h) - k * h * (1. - h);
}
float shape(vec2 q) {
  float t = time * .35;
  float d = length(q) - .43 - .13 * (fbm(q * 1.7 + t) - .5) - .018 * sin(time * 1.3);
  float reach = clamp(length(aim), 0., 1.);
  float toward = atan(aim.y, aim.x + 1e-5);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float ang = fi * .8976 + .5 * sin(t * .9 + fi * 2.1);
    float near = pow(.5 + .5 * cos(ang - toward), 3.) * reach;
    float len = .5 + .14 * sin(t * 1.7 + fi * 1.3) + .34 * near;
    vec2 dir = vec2(cos(ang), sin(ang));
    float h = clamp((dot(q, dir) - .3) / (len - .3), 0., 1.);
    vec2 bend = vec2(-dir.y, dir.x) * .07 * sin(h * 4.5 + time * 1.1 + fi) * h;
    float arm = length(q - dir * mix(.3, len, h) - bend) - mix(.12, .014, pow(h, .7));
    d = smin(d, arm, .11);
    d = smin(d, length(q - dir * (len + .02)) - .032 - .025 * near, .07);
  }
  return d;
}
float height(vec2 q) {
  float d = -shape(q);
  return sqrt(clamp(d, 0., .55)) * .6 + .025 * fbm(q * 5. + time * .18) * smoothstep(0., .08, d);
}
void main() {
  vec2 q = (gl_FragCoord.xy * 2. - res) / min(res.x, res.y) * 1.08;
  float d = shape(q);
  float px = 2.6 / min(res.x, res.y);
  float body = 1. - smoothstep(-px, px, d);
  float e = .006;
  vec3 n = normalize(vec3(height(q - vec2(e, 0)) - height(q + vec2(e, 0)), height(q - vec2(0, e)) - height(q + vec2(0, e)), e * 2.2));
  vec3 l1 = normalize(vec3(-.6, .75, .55)), l2 = normalize(vec3(.8, -.3, .35)), v = vec3(0, 0, 1);
  float s1 = pow(max(dot(n, normalize(l1 + v)), 0.), 70.);
  float s2 = pow(max(dot(n, normalize(l2 + v)), 0.), 28.);
  float rim = pow(1. - n.z, 2.4);
  vec3 col = vec3(.012, .012, .016) + vec3(.95) * s1 + vec3(.42, .43, .48) * s2 + vec3(.3, .31, .35) * rim;
  float halo = .2 * exp(-max(d, 0.) * 7.) * (1. - body) * (1. - smoothstep(.75, 1.05, length(q)));
  gl_FragColor = vec4(col * body + vec3(.78, .79, .84) * halo, body + halo);
}`;

export type Liquid = {
  canvas: HTMLCanvasElement;
  draw: (aimX?: number, aimY?: number) => void;
  destroy: () => void;
};

/** Returns null where WebGL isn't available; callers keep a plain-CSS fallback underneath. */
export function createLiquid(scale: number): Liquid | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, "attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }"));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, creature));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(program, name);
  const [res, time, aim] = [u("res"), u("time"), u("aim")];
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "liquid";
  return {
    canvas,
    draw(aimX = 0, aimY = 0) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2) * scale;
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(res, w, h);
      gl.uniform1f(time, (performance.now() / 1000) % 600);
      gl.uniform2f(aim, aimX, aimY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
