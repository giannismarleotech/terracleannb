(() => {
  document.querySelectorAll('[data-project]').forEach(button => {
    button.addEventListener('click', () => {
      const dialog = document.getElementById('project-' + button.dataset.project);
      dialog.showModal();
      dialog.scrollTop = 0;
      document.body.classList.add('project-is-open');
    });
  });
  document.querySelectorAll('.project-dialog').forEach(dialog => {
    dialog.addEventListener('close', () => document.body.classList.remove('project-is-open'));
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      }
    });
    dialog.querySelector('[data-project-contact]').addEventListener('click', () => dialog.close());
  });

  const canvas = document.getElementById('water-canvas');
  const replay = document.querySelector('.water-replay');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'low-power'});
  if (!gl) { replay.hidden = true; return; }
  function shader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}'));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    uniform vec2 resolution;
    uniform float time;
    float surface(vec2 p) {
      return sin(p.x*2.1+p.y*1.4+time*.55)*.13
        +sin(p.x*3.7-p.y*2.6-time*.42)*.07
        +sin(p.x*7.1+p.y*4.5+time*.65)*.025;
    }
    void main() {
      vec2 uv=gl_FragCoord.xy/resolution;
      vec2 p=(uv-.5)*vec2(resolution.x/resolution.y,1.)*5.;
      p.y=p.y*1.25;
      float e=.025;
      vec3 normal=normalize(vec3((surface(p+vec2(e,0.))-surface(p-vec2(e,0.)))/e, (surface(p+vec2(0.,e))-surface(p-vec2(0.,e)))/e, 1.6));
      vec3 light=normalize(vec3(-.4,.7,1.));
      float reflection=pow(max(dot(normal,light),0.),14.);
      float sheen=pow(max(dot(normal,normalize(vec3(.6,.1,1.))),0.),36.);
      float depth=smoothstep(0.,1.,uv.y);
      vec3 color=mix(vec3(.018,.105,.17),vec3(.075,.30,.38),depth);
      color+=reflection*vec3(.19,.36,.39)+sheen*vec3(.10,.24,.29);
      color+=pow(max(dot(normal,light),0.),75.)*vec3(.50,.68,.70);
      color*=1.-.25*length(uv-.5);
      gl_FragColor=vec4(color,1.);
    }
  `));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { replay.hidden = true; return; }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const resolution = gl.getUniformLocation(program,'resolution');
  const time = gl.getUniformLocation(program,'time');
  let frame = 0;
  let start = 0;
  let lastTime = 0;
  function draw(t) {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0,0,width,height);
    }
    gl.uniform2f(resolution,width,height);
    gl.uniform1f(time,t);
    gl.drawArrays(gl.TRIANGLES,0,6);
  }
  function animate(now) {
    lastTime = Math.min((now-start)/1000,4.5);
    draw(lastTime);
    if (lastTime < 4.5 && !document.hidden && !reduced.matches) frame = requestAnimationFrame(animate);
    else frame = 0;
  }
  function play() {
    cancelAnimationFrame(frame);
    if (reduced.matches) { draw(0); return; }
    start = performance.now();
    frame = requestAnimationFrame(animate);
  }
  replay.addEventListener('click',play);
  new ResizeObserver(() => draw(lastTime)).observe(canvas);
  reduced.addEventListener('change', () => { replay.hidden = reduced.matches; play(); });
  replay.hidden = reduced.matches;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
  });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    canvas.style.opacity = '0';
    replay.hidden = true;
  });
  const visibility = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      play();
      visibility.disconnect();
    }
  }, {threshold: .2});
  visibility.observe(canvas);
  draw(0);
})();
