// Balance-stick — PD control via pivot position + speed, real fall

const stage = document.getElementById('stage');
const stick = document.getElementById('stick');
const timeEl = document.getElementById('time');
const angleEl = document.getElementById('angle');
const overlay = document.getElementById('overlay');
const overTitle = document.getElementById('overTitle');

let rect, width, midY;
let pivotX, prevPivotX;
let lastClientX = null, pointerKnown = false;

let theta = 0;     // rad
let omega = 0;     // rad/s
let lastTS = null;
let running = true;
let score = 0;

// Tunables
const DEG   = 180/Math.PI;
const GOLD  = 10 * Math.PI/180;   // ±10°
const LIMIT = 32 * Math.PI/180;   // game over
const DAMP  = 0.8;                // demping
const GRAV  = 6.2;                // instabiele "zwaartekracht"
const K_V   = 0.007;              // koppel uit pivot-snelheid (D-term)
const K_P   = 0.0026;             // koppel uit pivot-positie tov midden (P-term)
const NOISE = 0.3;                // kleine ruis (deg/s^2) → rad

function measure(){
  rect = stage.getBoundingClientRect();
  width = rect.width; midY = rect.height/2;
  if (pivotX == null){ pivotX = width/2; prevPivotX = pivotX; }
  placeStick();
}
measure();
window.addEventListener('resize', measure);

// Cursor bestuurt pivot-positie
stage.addEventListener('pointermove', e=>{
  lastClientX = e.clientX; pointerKnown = true;
  const x = clamp(e.clientX - rect.left, 0, width);
  pivotX = x;
  placeStick();
});

// Reset
window.addEventListener('keydown', e=>{
  if (e.key.toLowerCase() === 'r') reset();
});

function reset(){
  overlay.classList.add('hidden');
  running = true; omega = 0; score = 0; lastTS = null;

  // startkant hangt af van cursorpositie bij reset
  let sign = 1;
  if (pointerKnown){
    const localX = clamp(lastClientX - rect.left, 0, width);
    sign = Math.sign(localX - width/2) || 1;
    pivotX = localX;
  } else {
    pivotX = width/2;
  }
  prevPivotX = pivotX;
  theta = sign * (3 * Math.PI/180); // startduwtje

  placeStick();
  requestAnimationFrame(loop);
}

function placeStick(){
  stick.style.left = pivotX + 'px';
  stick.style.top  = midY + 'px';
  stick.style.transform = `translate(-50%,-50%) rotate(${(theta*DEG).toFixed(1)}deg)`;
}

requestAnimationFrame(loop);
function loop(ts){
  if(!running) return;

  if (lastTS == null){ lastTS = ts; requestAnimationFrame(loop); return; }
  let dt = (ts - lastTS)/1000;
  if (!Number.isFinite(dt) || dt <= 0) dt = 1/60;
  if (dt > 0.05) dt = 0.05;
  lastTS = ts;

  // Pivot snelheid (px/s)
  const vcart = clamp((pivotX - prevPivotX)/dt, -1500, 1500);
  prevPivotX = pivotX;

  // P-term: positie tov midden levert koppel richting midden
  const posErr = (pivotX - width/2); // px, rechts positief
  const controlP = -K_P * posErr;    // rad/s^2 (effectief)
  const controlD = -K_V * vcart;

  const noise = (Math.random()-0.5) * (NOISE*Math.PI/180);
  const grav  = GRAV * Math.sin(theta); // duwt weg van 0 → valt als je niets doet

  // dynamics
  omega += (grav + controlP + controlD + noise - DAMP*omega) * dt;
  theta += omega * dt;

  if (Math.abs(theta) < GOLD) score += dt;

  placeStick();
  timeEl.textContent  = `${score.toFixed(1)}s in balans`;
  angleEl.textContent = `hoek ${Math.round(theta*DEG)}°`;

  if (Math.abs(theta) > LIMIT){
    running = false;
    overTitle.textContent = theta < 0 ? 'Te ver naar Overthinking' : 'Te ver naar Drifting Away';
    overlay.classList.remove('hidden');
    return;
  }
  requestAnimationFrame(loop);
}

function clamp(v,min,max){ return Math.max(min, Math.min(max, v)); }
