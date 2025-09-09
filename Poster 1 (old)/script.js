const stage = document.getElementById('stage');
const fx = document.getElementById('fx');
const $  = (s) => document.getElementById(s);

/* utilities */
function boxOf(el){
  const r = el.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, cx: r.left - s.left + r.width/2, cy: r.top - s.top + r.height/2 };
}
function rnd(a,b){ return a + Math.random()*(b-a); }

/* === T-shirt → bellen met ballen === */
$('shirt').addEventListener('click', ()=>{
  const {cx,cy,w,h} = boxOf($('shirt'));
  for(let i=0;i<12;i++){
    const b = document.createElement('div');
    b.className = 'bubble';
    b.style.left = (cx + rnd(-w*0.3, w*0.3)) + 'px';
    b.style.top  = (cy + rnd(-h*0.2, h*0.2)) + 'px';
    b.addEventListener('click', e=>{
      e.stopPropagation();
      spawnBall(parseFloat(b.style.left), parseFloat(b.style.top));
      b.remove();
    });
    fx.appendChild(b);
    b.addEventListener('animationend', ()=> b.remove());
  }
});

/* === Zwembrillen → ripples/splash === */
$('goggles').addEventListener('click', ()=>{
  const {cx,cy,w} = boxOf($('goggles'));
  for(let i=0;i<6;i++){
    const r = document.createElement('div');
    r.className = 'ripple';
    r.style.left = (cx + rnd(-w*0.3,w*0.3)) + 'px';
    r.style.top  = (cy + rnd(-4,4)) + 'px';
    fx.appendChild(r);
    r.addEventListener('animationend', ()=> r.remove());
  }
  for(let i=0;i<5;i++){
    const s = document.createElement('div');
    s.className = 'splash';
    s.style.left = (cx + rnd(-w*0.25,w*0.25)) + 'px';
    s.style.top  = (cy - 6) + 'px';
    s.style.setProperty('--rot', rnd(-40,40)+'deg');
    fx.appendChild(s);
    s.addEventListener('animationend', ()=> s.remove());
  }
});

/* === Vlag → wave + confetti binnen de vlag === */
$('flag').addEventListener('click', ()=>{
  const {x,y,w,h} = boxOf($('flag'));

  // masker dat exact over de vlag ligt
  const mask = document.createElement('div');
  mask.className = 'flag-mask';
  mask.style.left = x + 'px';
  mask.style.top  = y + 'px';
  mask.style.width = w + 'px';
  mask.style.height = h + 'px';
  fx.appendChild(mask);

  // wave in het masker
  const wave = document.createElement('div');
  wave.className = 'flag-wave';
  mask.appendChild(wave);

  // confetti spawnt BINNEN de maskerbox
  for(let i=0;i<12;i++){
    const conf = document.createElement('div');
    conf.className = 'confetti';
    conf.style.left = rnd(0, w-8) + 'px';
    conf.style.top  = rnd(0, h-6) + 'px';
    conf.style.setProperty('--col', Math.random()<0.5 ? '#e74c3c' : '#f1c40f');
    mask.appendChild(conf);
    conf.addEventListener('animationend', ()=> conf.remove());
  }

  // opruimen na de animatie
  setTimeout(()=> mask.remove(), 1400);
});

/* === Physics voor vallende ballen === */
const balls = [];
const g = 1600, bounce = 0.6, air = 0.995;
let last = null;

function spawnBall(x,y){
  const el = document.createElement('div'); el.className='ball'; fx.appendChild(el);
  balls.push({ el, x, y, vx:rnd(-110,110), vy:-rnd(160,240), rot:0, vr:rnd(-180,180) });
}
function step(ts){
  if(!last) last = ts;
  const dt = Math.min(0.032, (ts-last)/1000); last = ts;
  const r = stage.getBoundingClientRect();
  const ground = r.height * 0.9;

  for(const b of balls){
    b.vy += g*dt; b.vx *= air;
    b.x  += b.vx*dt; b.y += b.vy*dt;
    b.rot += b.vr*dt;

    if(b.y > ground){ b.y = ground; b.vy = -b.vy*bounce; b.vx *= .9; b.vr *= .85; }
    if(b.x < 20){ b.x = 20; b.vx = Math.abs(b.vx); }
    if(b.x > r.width-20){ b.x = r.width-20; b.vx = -Math.abs(b.vx); }

    b.el.style.transform = `translate(${b.x-20}px, ${b.y-20}px) rotate(${b.rot}deg)`;
  }
  requestAnimationFrame(step);
}
requestAnimationFrame(step);

/* Reset (R) */
window.addEventListener('keydown', e=>{
  if(e.key.toLowerCase()==='r'){
    fx.innerHTML = '';
    balls.length = 0;
  }
});
