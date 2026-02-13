const pages = Array.from(document.querySelectorAll('.page'));
const navBtns = Array.from(document.querySelectorAll('.nav-btn'));
const startBtn = document.getElementById('startBtn');
const timelineList = document.getElementById('timelineList');
const momentsGrid = document.getElementById('momentsGrid');
const messagesList = document.getElementById('messagesList');
const uploadForm = document.getElementById('uploadForm');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importInput = document.getElementById('importInput');

const STORAGE_KEY = 'vd_messages_v1';
const LETTER_KEY = 'vd_envelope_v1';
const TZ = 'America/New_York'; // configured timezone for unlock (Eastern)

const moments = [
  // Removed 'The first time' moment
  {date:'Church',title:'First Church Together',desc:'Our first time at church together. A special, peaceful moment.', img:'church.jpg.jpeg'},
  {date:'Party',title:'First Party Together',desc:'The first party we went to together. It was so special.', img:'party.jpeg'},
  {date:'First date',title:'Our first date',desc:'Nervous and wonderful. Our first date together — a memory I’ll always cherish.', img:'firstdate.jpeg'},
  {date:'First Wedding',title:'First Wedding Together',desc:'Our first wedding together — one of the best nights we ever spent.', img:'firstwedding.jpeg'},
  {date:'1st Anniversary',title:'One Year Anniversary',desc:'Our one year anniversary at our favorite restaurant. A night full of love and memories.', img:'anniversary.jpeg'},
  {date:'Reunion',title:'Airport Reunion',desc:'The first time we saw each other at the airport after a year of long distance. Unforgettable.', img:'firstmeet.jpeg'},
  {date:'Steak dinner',title:'Steak Night',desc:'Our steak nights — laughter, stories, and delicious memories.', img:'steakdinner.jpeg'},
  {date:'Baalbek',title:'Baalbek Trip',desc:'Our trip to Baalbek — exploring the ruins and making memories together.', img:'baalbek.jpg.jpeg'},
  {date:'Bar nights',title:'Bar Nights',desc:'The first time we went to a bar together. I miss it so much.', img:'barnights.jpeg'}
];

function showPage(id){
  pages.forEach(p=>p.style.display = p.id===id? 'block':'none');
  navBtns.forEach(b=>b.classList.toggle('active', b.dataset.target===id));
}

// initial
showPage('home');

navBtns.forEach(b=>b.addEventListener('click', ()=> showPage(b.dataset.target)));
startBtn?.addEventListener('click', ()=> showPage('moments'));

function renderTimeline(){
  timelineList.innerHTML = '';
  moments.forEach(m=>{
    const el = document.createElement('div'); el.className='timeline-item';
    el.innerHTML = `<div class="thumb">💖</div><div class="meta"><strong>${m.title}</strong><div class="muted">${m.date}</div><p>${m.desc}</p></div>`;
    timelineList.appendChild(el);
  })
}

function renderMoments(){
  momentsGrid.innerHTML='';
  moments.forEach(m=>{
    const c = document.createElement('div'); c.className='card';
    if(m.img){
      c.innerHTML = `<div class="img"><img src="${m.img}" alt="${escapeHtml(m.title)}" style="width:100%;height:120px;object-fit:cover;border-radius:8px;"></div><strong>${m.title}</strong><div class="muted">${m.date}</div><div style="font-size:0.95em;color:#b06">${m.desc||''}</div>`;
    }else{
      c.innerHTML = `<div class="img">${m.title}</div><strong>${m.title}</strong><div class="muted">${m.date}</div>`;
    }
    momentsGrid.appendChild(c);
  })
}

function loadMessages(){
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (stored && stored.length) return stored;
    // Default heartfelt messages if none exist
    return [
      {title: "You Are My Everything", text: "Every day with you feels like a new adventure, and I’m so grateful to have you by my side. I love you more than words can say.", date: Date.now()},
      {title: "Thank You For Being You", text: "Thank you for being my best friend, my partner, and my greatest support. You make my world brighter just by being in it.", date: Date.now()},
      {title: "Your Smile, My Sunshine", text: "I fall in love with you all over again every time I see your smile. You are my sunshine, my comfort, and my home.", date: Date.now()},
      {title: "Together, We Can Do Anything", text: "No matter what life brings, I know I can face anything as long as I have you with me. You are my strength and my heart.", date: Date.now()},
      {title: "I Cherish You", text: "I appreciate every little thing you do, from your sweet messages to your warm hugs. You make every moment special.", date: Date.now()},
      {title: "You Inspire Me", text: "You inspire me to be a better person every day. Thank you for loving me and letting me love you.", date: Date.now()},
      {title: "So Lucky To Have You", text: "I am so lucky to have found someone as caring, beautiful, and amazing as you. You are my everything.", date: Date.now()},
      {title: "A Love I Never Expected", text: "With you, I’ve found a love I never thought was possible. Thank you for being you, and for loving me the way you do.", date: Date.now()},
      {title: "Endless Memories", text: "I cherish every memory we’ve made together and look forward to a lifetime more. I love you endlessly.", date: Date.now()},
      {title: "Forever & Always", text: "You are my dream come true, my forever and always. I love you with all my heart.", date: Date.now()}
    ];
  } catch(e) { return []; }
}

function saveMessages(list){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function renderMessages(){
  const list = loadMessages(); messagesList.innerHTML='';
  if(list.length===0){ messagesList.innerHTML='<div class="hint">No messages yet — add one on Upload.</div>'; return }
  list.slice().reverse().forEach(item=>{
    const el = document.createElement('div'); el.className='message';
    el.innerHTML = `${item.photo?`<img src="${item.photo}" alt="photo">`:''}<div><strong>${escapeHtml(item.title)}</strong><div class="muted">${new Date(item.date).toLocaleString()}</div><p>${escapeHtml(item.text)}</p></div>`;
    messagesList.appendChild(el);
  })
}

function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])) }

uploadForm?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const fd = new FormData(uploadForm);
  const title = fd.get('title')?.toString()||'';
  const text = fd.get('text')?.toString()||'';
  const file = fd.get('photo');
  let dataUrl = null;
  if(file && file.size && file instanceof File){
    dataUrl = await new Promise(res=>{const r=new FileReader(); r.onload=()=>res(r.result); r.readAsDataURL(file);});
  }
  const list = loadMessages();
  list.push({title,text,photo:dataUrl,date:Date.now()});
  saveMessages(list);
  uploadForm.reset();
  showPage('messages'); renderMessages();
});

exportBtn?.addEventListener('click', ()=>{
  const data = JSON.stringify(loadMessages(),null,2);
  const blob = new Blob([data],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='messages.json'; a.click(); URL.revokeObjectURL(url);
});

importBtn?.addEventListener('click', ()=> importInput.click());
importInput?.addEventListener('change', ()=>{
  const f = importInput.files?.[0]; if(!f) return; const r = new FileReader();
  r.onload = ()=>{
    try{ const imported = JSON.parse(r.result); if(Array.isArray(imported)){ const list = loadMessages().concat(imported); saveMessages(list); renderMessages(); alert('Imported '+imported.length+' messages.'); } }
    catch(e){ alert('Invalid file'); }
  };
  r.readAsText(f);
});

// initial render
renderTimeline(); renderMoments(); renderMessages();

// Envelope / letter handling
const envelopeEl = document.getElementById('envelopeEl');
const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');
const editLetterBtn = document.getElementById('editLetterBtn');
const saveLetterBtn = document.getElementById('saveLetterBtn');
const letterInput = document.getElementById('letterInput');
const letterContent = document.getElementById('letterContent');

function loadLetter(){
  try{ return localStorage.getItem(LETTER_KEY) || '' }catch(e){return ''}
}

function saveLetter(text){
  localStorage.setItem(LETTER_KEY, text);
}

function renderLetter(){
  const txt = loadLetter();
  letterContent.textContent = txt || 'Click open to reveal your letter — paste or edit your heartfelt words in the editor.';
  if(letterInput) letterInput.value = txt;
}

openEnvelopeBtn?.addEventListener('click', ()=>{
  envelopeEl?.classList.toggle('open');
});

editLetterBtn?.addEventListener('click', ()=>{
  const editor = document.getElementById('editor'); if(!editor) return;
  editor.style.display = editor.style.display==='none' ? 'block' : 'none';
  if(letterInput) letterInput.focus();
});

saveLetterBtn?.addEventListener('click', ()=>{
  const txt = letterInput?.value||''; saveLetter(txt); renderLetter(); const editor = document.getElementById('editor'); if(editor) editor.style.display='none';
});

// render letter at startup
renderLetter();

/* --- Slideshow modal (popup on load) --- */
const slideshowModal = document.getElementById('slideshowModal');
const slidesEl = document.getElementById('slides');
const skipSlideshow = document.getElementById('skipSlideshow');
const slideCounter = document.getElementById('slideCounter');
let slideIndex = 0; let slideTimer = null; const SLIDE_DURATION = 3200;

function buildSlides(){
  const msgs = loadMessages();
  const slides = [];
  // prefer message photos first
  msgs.forEach(m=>{ if(m.photo) slides.push({img:m.photo,title:m.title,text:m.text}) });
  // then moments, use img if present
  moments.forEach(m=> slides.push({img:m.img||null,title:m.title,text:m.desc||m.date}));
  return slides.length? slides : [{img:null,title:'Our story',text:'Moments of us.'}];
}

function renderSlideshow(){
  const slides = buildSlides();
  slidesEl.innerHTML='';
  slides.forEach((s, i)=>{
    const div = document.createElement('div'); div.className='slide';
    if(s.img) div.innerHTML = `<img src="${s.img}" alt="slide"><div class="slide-title">${escapeHtml(s.title)}</div>`;
    else div.innerHTML = `<div style="font-size:36px;color:var(--accent);">💖</div><div class="slide-title">${escapeHtml(s.title)}</div><div class="muted">${escapeHtml(s.text)}</div>`;
    slidesEl.appendChild(div);
  });
  slideCounter.textContent = `1 / ${slides.length}`;
  slideIndex = 0; // start
  // autoplay
  if(slideTimer) clearInterval(slideTimer);
  slideTimer = setInterval(()=>{
    slideIndex++; if(slideIndex>=slides.length){ closeSlideshow(); return }
    slidesEl.style.transform = `translateX(-${slideIndex*100}%)`;
    slideCounter.textContent = `${slideIndex+1} / ${slides.length}`;
  }, SLIDE_DURATION);
}

function showSlideshow(){
  slideshowModal.style.display = 'flex';
  // ensure slides container is horizontally aligned
  slidesEl.style.display = 'flex'; slidesEl.style.width = '100%'; slidesEl.style.transition = 'transform .6s ease';
  renderSlideshow();
  // create a few floating hearts while slideshow runs
  createFloatingHearts(6);
}

function closeSlideshow(){
  slideshowModal.style.display = 'none';
  if(slideTimer) { clearInterval(slideTimer); slideTimer = null; }
}

skipSlideshow?.addEventListener('click', ()=> closeSlideshow());

// create floating hearts elements
function createFloatingHearts(n=5){
  for(let i=0;i<n;i++){
    const h = document.createElement('div'); h.className='floating-heart'; h.textContent='❤';
    h.style.left = `${10 + Math.random()*80}vw`; h.style.bottom = `${-10 - Math.random()*30}px`;
    h.style.animationDelay = `${Math.random()*3}s`; h.style.fontSize = `${12 + Math.random()*24}px`;
    document.body.appendChild(h);
    setTimeout(()=> h.remove(), 12000);
  }
}

// show slideshow on load
document.addEventListener('DOMContentLoaded', ()=>{
  showSlideshow();
});

/* --- Envelope lock until midnight in configured timezone --- */
const openBtn = document.getElementById('openEnvelopeBtn');
const countdownEl = document.getElementById('envelopeCountdown');

function getTargetMidnightTimestamp(year){
  // Build ISO with offset for Feb 14 midnight in chosen US timezone
  // For common US timezones in February, offsets are: EST -05:00, CST -06:00, MST -07:00, PST -08:00
  // We use TZ constant 'America/New_York' => EST (-05:00) for Feb 14 (no DST yet)
  const offset = '-05:00';
  const iso = `${year}-02-14T00:00:00${offset}`;
  return new Date(iso).getTime();
}

function updateEnvelopeLock(){
  const now = Date.now();
  const year = new Date(now).getFullYear();
  let target = getTargetMidnightTimestamp(year);
  // If past for this year, use next year
  if(now >= target) target = getTargetMidnightTimestamp(year+1);
  const diff = target - now;
  if(diff <= 0){
    openBtn.disabled = false; countdownEl.textContent = '';
  } else {
    openBtn.disabled = true;
    const s = Math.floor(diff/1000)%60; const m = Math.floor(diff/1000/60)%60; const h = Math.floor(diff/1000/60/60)%24; const d = Math.floor(diff/1000/60/60/24);
    countdownEl.textContent = d? `${d}d ${h}h ${m}m ${s}s` : `${h}h ${m}m ${s}s`;
  }
}

// run update every 1s
updateEnvelopeLock(); setInterval(updateEnvelopeLock, 1000);

// only open if unlocked
openBtn?.addEventListener('click', ()=>{
  if(openBtn.disabled) return alert('The envelope will open at 12:00 AM Eastern on Feb 14.');
  envelopeEl?.classList.toggle('open');
});

// ensure pages get visible class for fade-in
pages.forEach(p=>{ if(!p.classList.contains('visible')) p.classList.add('visible') });
