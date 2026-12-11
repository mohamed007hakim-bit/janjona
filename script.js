/* ================= الإعدادات (غيّرها من هنا) ================= */
const CONFIG = {
  name: 'جنجونة',
  // وقت فتح الظرف — بتوقيت القاهرة (+02:00): 12:12 بعد نص الليل، يوم 12/12
  unlockAt: '2026-12-12T00:12:00+02:00'
};
/* افتح الصفحة بـ ?preview عشان تجرب الظرف قبل الميعاد (امسح الفكرة دي لو مش عايزها) */
/* ============================================================ */

const $ = s => document.querySelector(s);
const preview = /[?&]preview/.test(location.search);
const target = new Date(CONFIG.unlockAt).getTime();
document.querySelectorAll('[data-name]').forEach(e => e.textContent = CONFIG.name);

/* clock ticks */
(function(){
  const g = $('#ticks'); let h = '';
  for (let i = 0; i < 60; i++){
    const a = i * 6 * Math.PI / 180, major = i % 5 === 0;
    const r1 = major ? 76 : 80, r2 = 84;
    h += `<line x1="${100+Math.sin(a)*r1}" y1="${100-Math.cos(a)*r1}" x2="${100+Math.sin(a)*r2}" y2="${100-Math.cos(a)*r2}" stroke="${major?'#ecd29b':'rgba(236,210,155,.4)'}" stroke-width="${major?1.6:.8}" stroke-linecap="round"/>`;
  }
  g.innerHTML = h;
  setTimeout(() => $('#clock').classList.add('set'), 300);
})();

/* countdown */
const gate = $('#gate'), env = $('#env'), hint = $('#hint');
let ready = false;
function pad(n){ return String(n).padStart(2,'0'); }
function tick(){
  const d = target - Date.now();
  if (preview || d <= 0){
    if (!ready){ ready = true; gate.classList.add('ready'); hint.textContent = 'دوسي على الختم ♡'; }
    return;
  }
  const s = Math.floor(d/1000);
  $('#cd').textContent = pad(Math.floor(s/86400));
  $('#ch').textContent = pad(Math.floor(s%86400/3600));
  $('#cm').textContent = pad(Math.floor(s%3600/60));
  $('#cs').textContent = pad(s%60);
}
tick(); setInterval(tick, 1000);

/* audio */
const bg = $('#bg'), mbtn = $('#music');
let userPaused = false;
bg.loop = true;            // الموسيقى بتتعاد من الأول كل ما تخلص
bg.volume = .6;
bg.addEventListener('error', () => { mbtn.style.display = 'none'; });
mbtn.classList.add('muted');

function startMusic(){
  if (userPaused || !bg.paused) return Promise.resolve();
  return bg.play().then(() => {
    mbtn.classList.remove('muted');
    detach();
  }).catch(() => {});
}
/* المتصفح بيمنع الصوت قبل أول لمسة، فنجرّب على طول، ولو اتمنع بيبدأ مع أول لمسة في أي مكان */
const unlockEvents = ['pointerdown','touchend','click','keydown'];
function onFirstGesture(e){
  if (e.target && e.target.closest && e.target.closest('#music')) return;
  startMusic();
}
function detach(){ unlockEvents.forEach(ev => window.removeEventListener(ev, onFirstGesture, true)); }
unlockEvents.forEach(ev => window.addEventListener(ev, onFirstGesture, true));
startMusic();
mbtn.addEventListener('click', () => {
  if (bg.paused){ userPaused = false; bg.play().then(() => mbtn.classList.remove('muted')).catch(()=>{}); }
  else { userPaused = true; bg.pause(); mbtn.classList.add('muted'); }
});

/* open envelope */
let opened = false;
function openEnv(){
  if (opened) return;
  if (!ready){
    env.classList.remove('shake'); void env.offsetWidth; env.classList.add('shake');
    hint.classList.add('warn');
    hint.textContent = 'لسه شوية… استني الساعة 12:12 ♡';
    setTimeout(() => hint.classList.remove('warn'), 1800);
    return;
  }
  opened = true;
  env.classList.add('open');
  startMusic();
  burst(window.innerWidth/2, window.innerHeight*0.55, 46);
  setTimeout(() => {
    gate.classList.add('gone');
    $('#letter').classList.add('show');
    window.scrollTo(0,0);
    document.body.style.overflowY = 'auto';
    setupReveal();
    setTimeout(() => { gate.style.display = 'none'; }, 1100);
  }, 1900);
}
env.addEventListener('click', openEnv);
env.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openEnv(); } });

/* reveal on scroll */
function setupReveal(){
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold:.12 });
  document.querySelectorAll('.rv').forEach((el,i) => {
    el.style.transitionDelay = (i < 4 ? i*0.18 : 0) + 's';
    io.observe(el);
  });
}

/* wish button */
$('#wishBtn').addEventListener('click', e => {
  const r = e.target.getBoundingClientRect();
  burst(r.left + r.width/2, r.top + r.height/2, 70);
  $('#wishMsg').textContent = 'الأمنية اتسجلت… وأمنيتي أنا واحدة: إنتي ♡';
});

/* ================= canvas: بتلات + نجوم + قلوب ================= */
const cv = $('#fx'), cx = cv.getContext('2d');
let W, H, DPR;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
}
resize(); addEventListener('resize', resize);

const COLS = ['#f4b6c2','#e88fa5','#f9d2d8','#d9728d','#ffd9df'];
const rnd = (a,b) => a + Math.random()*(b-a);
const petals = Array.from({length: innerWidth < 600 ? 20 : 34}, () => mkPetal(true));
function mkPetal(init){
  return { x:rnd(0,W), y: init ? rnd(0,H) : rnd(-80,-10)*DPR, s:rnd(6,13)*DPR,
    vy:rnd(.35,.9)*DPR, sway:rnd(.6,1.6), ph:rnd(0,6.28), rot:rnd(0,6.28), vr:rnd(-.02,.02),
    c:COLS[(Math.random()*COLS.length)|0], a:rnd(.45,.85) };
}
const stars = Array.from({length: 80}, () => ({ x:Math.random(), y:Math.random(), r:rnd(.5,1.6), ph:rnd(0,6.28), sp:rnd(.01,.035) }));
const hearts = [];

function heartPath(s){
  cx.beginPath();
  cx.moveTo(0, s*.35);
  cx.bezierCurveTo(-s*1.1, -s*.35, -s*.55, -s*1.05, 0, -s*.42);
  cx.bezierCurveTo( s*.55, -s*1.05,  s*1.1, -s*.35, 0, s*.35);
  cx.closePath();
}
function burst(px, py, n){
  for (let i = 0; i < n; i++){
    const a = rnd(0, Math.PI*2), sp = rnd(2,7)*DPR;
    hearts.push({ x:px*DPR, y:py*DPR, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 2.5*DPR,
      s:rnd(6,15)*DPR, life:1, c: Math.random() < .25 ? '#ecd29b' : COLS[(Math.random()*COLS.length)|0], star: Math.random() < .3 });
  }
}

let t = 0;
function frame(){
  t++;
  cx.clearRect(0,0,W,H);

  for (const s of stars){
    s.ph += s.sp;
    const a = .25 + .75 * (Math.sin(s.ph)*.5 + .5);
    cx.globalAlpha = a * .8;
    cx.fillStyle = '#f6e3b4';
    cx.beginPath(); cx.arc(s.x*W, s.y*H, s.r*DPR, 0, 6.283); cx.fill();
  }

  const k = reduce ? .3 : 1;
  for (const p of petals){
    p.y += p.vy * k; p.x += Math.sin(t*.012*p.sway + p.ph) * .6 * DPR * k; p.rot += p.vr * k;
    if (p.y > H + 30) Object.assign(p, mkPetal(false));
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = p.a; cx.fillStyle = p.c;
    const s = p.s;
    cx.beginPath();
    cx.moveTo(0,-s);
    cx.bezierCurveTo(s*.9,-s*.6, s*.7,s*.6, 0,s);
    cx.bezierCurveTo(-s*.7,s*.6, -s*.9,-s*.6, 0,-s);
    cx.fill(); cx.restore();
  }

  for (let i = hearts.length - 1; i >= 0; i--){
    const h = hearts[i];
    h.x += h.vx; h.y += h.vy; h.vy += .06*DPR; h.vx *= .99; h.life -= .0085;
    if (h.life <= 0){ hearts.splice(i,1); continue; }
    cx.save(); cx.translate(h.x, h.y); cx.globalAlpha = Math.max(h.life,0); cx.fillStyle = h.c;
    if (h.star){
      cx.beginPath();
      for (let j = 0; j < 8; j++){ const r = j%2 ? h.s*.3 : h.s*.8, a = j*Math.PI/4; cx.lineTo(Math.cos(a)*r, Math.sin(a)*r); }
      cx.closePath();
    } else heartPath(h.s);
    cx.fill(); cx.restore();
  }
  cx.globalAlpha = 1;
  requestAnimationFrame(frame);
}
frame();
