// Compiles the game's WebGL programs while the engine downloads (decision web.gl-warm), in a worker's own small context.
// The browser's GPU process keeps each compiled program by its sources, so when Godot links the same ones on the main
// thread they come from there: on Windows (ANGLE over Direct3D) 10.3 s of blocked linking became 0.2 s. The sources are
// what the game itself handed WebGL in a first session (tools/godot/local-server/gl-capture.mjs writes
// gl-programs.json: every distinct line once, each program its two shaders as line numbers). A program the game no
// longer uses costs a compile here, one it changed is compiled by the game as before. Not on a phone: there the game's
// links took as long after it as without it (S22: 8.6 s and 8.9 s), and the worker 8 s of the GPU process.
(async () => {
  const { ctx, ext, lines, shaders, programs } = await (await fetch(`gl-programs.json${self.location.search}`)).json();
  const t0 = performance.now();
  const gl = new OffscreenCanvas(4, 4).getContext("webgl2", ctx);
  if (!gl) return;
  // A shader's translation depends on the extensions its context has on.
  for (const name of ext) gl.getExtension(name);
  const texts = shaders.map(([type, list]) => [type, list.map((i) => lines[i]).join("\n")]);
  const made = programs.map(({ s, a, f }) => {
    const program = gl.createProgram();
    for (const i of s) {
      const shader = gl.createShader(texts[i][0]);
      gl.shaderSource(shader, texts[i][1]);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    for (const [slot, name] of a || []) gl.bindAttribLocation(program, slot, name);
    if (f) gl.transformFeedbackVaryings(program, f[0], f[1]);
    gl.linkProgram(program);
    return program;
  });
  gl.flush();
  const linked = made.filter((program) => gl.getProgramParameter(program, gl.LINK_STATUS)).length;
  console.log(`gl warm programs=${made.length} linked=${linked} ms=${Math.round(performance.now() - t0)}`);
  // The context stays: the GPU process keeps the programs at least as long as it lives.
  self.kept = gl;
})();
