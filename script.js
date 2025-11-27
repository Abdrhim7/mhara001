// ----------------- إعداد بيانات الدخول (غيّر هنا قبل النشر) -----------------
let ADMIN_USERNAME = 'admin';
let ADMIN_PASSWORD = 'pass123';
// -------------------------------------------------------------------------

// DOM
const dom = {};
[
  'teamName','loginBtn','logoutBtn','adminControls','loginBox','doLogin','loginUser','loginPass',
  'cfgUser','cfgPass','applyCreds','playerName','playerNumber','playerPosition','playerPhoto',
  'addPlayer','updatePlayer','bench','pitch','lineupList','formationSelect','applyFormation',
  'bgUpload','clearBg','matchesList','matchVs','matchDate','addMatch','clearMatches',
  'exportJson','importJson','importFile','loginBtn','logoutBtn'
].forEach(id=>{
  dom[id] = document.getElementById(id) || document.querySelector('#'+id);
});

// Simple getters for elements that exist
dom.loginBtn = document.getElementById('loginBtn');
dom.logoutBtn = document.getElementById('logoutBtn');
dom.adminControls = document.getElementById('adminControls');
dom.loginBox = document.getElementById('loginBox');
dom.doLogin = document.getElementById('doLogin');
dom.loginUser = document.getElementById('loginUser');
dom.loginPass = document.getElementById('loginPass');
dom.cfgUser = document.getElementById('cfgUser');
dom.cfgPass = document.getElementById('cfgPass');
dom.applyCreds = document.getElementById('applyCreds');

dom.playerName = document.getElementById('playerName');
dom.playerNumber = document.getElementById('playerNumber');
dom.playerPosition = document.getElementById('playerPosition');
dom.playerPhoto = document.getElementById('playerPhoto');
dom.addPlayer = document.getElementById('addPlayer');
dom.updatePlayer = document.getElementById('updatePlayer');
dom.bench = document.getElementById('bench');
dom.pitch = document.getElementById('pitch');
dom.formationSelect = document.getElementById('formationSelect');
dom.applyFormation = document.getElementById('applyFormation');
dom.bgUpload = document.getElementById('bgUpload');
dom.clearBg = document.getElementById('clearBg');
dom.matchesList = document.getElementById('matchesList');
dom.matchVs = document.getElementById('matchVs');
dom.matchDate = document.getElementById('matchDate');
dom.addMatch = document.getElementById('addMatch');
dom.clearMatches = document.getElementById('clearMatches');
dom.exportJson = document.getElementById('exportJson');
dom.importJson = document.getElementById('importJson');
dom.importFile = document.getElementById('importFile');

let state = {
  teamName: 'المهارة 1',
  players: [], // {id,name,number,position,x,y,imgData,isStarter}
  formation: '4-3-3',
  matches: [],
  bgData: null,
  editingId: null
};

const STORAGE_KEY = 'skill1_team_v2';

// ---------- تحميل و حفظ ----------
function loadState(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(raw) try{ state = JSON.parse(raw); }catch(e){ console.warn(e); }
  renderAll();
}
function saveState(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

// ---------- عرض الملعب واللاعبين ----------
function renderPitch(){
  dom.pitch.innerHTML = '';
  // background
  if(state.bgData) dom.pitch.style.backgroundImage = `url(${state.bgData})`; else dom.pitch.style.backgroundImage = '';
  // players starters
  state.players.filter(p=>p.isStarter).forEach(p=>{
    const el = document.createElement('div');
    el.className = 'player';
    el.dataset.id = p.id;
    el.style.left = (p.x||50) + '%';
    el.style.top = (p.y||20) + '%';
    el.innerHTML = `<img src="${p.imgData||''}" onerror="this.style.display='none'"/><div class="num">${p.number||''}</div><div class="name">${p.name||''}</div>`;
    makeDraggable(el);
    el.addEventListener('dblclick', ()=>{ if(!isAdmin()) return; startEditPlayer(p.id); });
    el.addEventListener('contextmenu', e=>{ e.preventDefault(); if(!isAdmin()) return; if(confirm('حذف اللاعب؟')){ removePlayer(p.id); } });
    dom.pitch.appendChild(el);
  });
  renderBench();
  renderLineup();
}

function renderBench(){
  dom.bench.innerHTML = '';
  state.players.filter(p=>!p.isStarter).forEach(p=>{
    const el = document.createElement('div');
    el.className = 'mini';
    el.dataset.id = p.id;
    const img = `<img src="${p.imgData||''}" style="width:36px;height:36px;border-radius:50%;object-fit:cover" />`;
    el.innerHTML = `<div>${img}</div><div style="font-size:12px">${p.name||''}</div>`;
    el.addEventListener('dblclick', ()=>{ if(!isAdmin()) return; makeStarter(p.id); });
    dom.bench.appendChild(el);
  });
}

function renderLineup(){
  // show formation etc (small)
  // not used separately here
}

// ---------- draggable ----------
function makeDraggable(el){
  el.style.touchAction='none';
  let dragging=false, sx=0, sy=0;
  el.addEventListener('pointerdown', e=>{ if(!isAdmin()) return; dragging=true; el.setPointerCapture(e.pointerId); sx=e.clientX; sy=e.clientY; el.style.cursor='grabbing'; });
  window.addEventListener('pointermove', e=>{ if(!dragging) return; const id = el.dataset.id; const rect = el.parentElement.getBoundingClientRect(); const dx = e.clientX - sx; const dy = e.clientY - sy; sx = e.clientX; sy = e.clientY; const left = el.offsetLeft + dx; const top = el.offsetTop + dy; let pctX = (left/rect.width)*100; let pctY = (top/rect.height)*100; pctX=Math.max(0,Math.min(100,pctX)); pctY=Math.max(0,Math.min(100,pctY)); el.style.left = pctX+'%'; el.style.top = pctY+'%'; const p = state.players.find(x=>x.id===id); if(p){ p.x = parseFloat(pctX.toFixed(1)); p.y = parseFloat(pctY.toFixed(1)); } });
  window.addEventListener('pointerup', e=>{ if(dragging){ dragging=false; el.style.cursor='grab'; saveState(); } });
}

// ---------- ادارة اللاعبين ----------
function addPlayer(){
  const name = dom.playerName.value.trim(); if(!name){ alert('ادخل اسم اللاعب'); return; }
  const number = dom.playerNumber.value.trim();
  const pos = dom.playerPosition.value;
  const file = dom.playerPhoto.files[0];
  const id = 'p_'+Date.now();
  const base = {id,name,number,pos,position:pos,isStarter:false,x:5,y:80,imgData:null};
  if(file){
    const r = new FileReader(); r.onload = ()=>{ base.imgData = r.result; state.players.push(base); renderAll(); saveState(); }; r.readAsDataURL(file);
  } else { state.players.push(base); renderAll(); saveState(); }
  // clean
  dom.playerName.value=''; dom.playerNumber.value=''; dom.playerPhoto.value='';
}

function startEditPlayer(id){
  const p = state.players.find(x=>x.id===id); if(!p) return;
  state.editingId = id;
  dom.playerName.value = p.name; dom.playerNumber.value = p.number; dom.playerPosition.value = p.position;
  dom.updatePlayer.classList.remove('hidden'); dom.addPlayer.classList.add('hidden');
}

function updatePlayer(){
  if(!state.editingId) return;
  const p = state.players.find(x=>x.id===state.editingId); if(!p) return;
  p.name = dom.playerName.value.trim(); p.number = dom.playerNumber.value.trim(); p.position = dom.playerPosition.value;
  const file = dom.playerPhoto.files[0];
  if(file){
    const r = new FileReader(); r.onload = ()=>{ p.imgData = r.result; finish(); }; r.readAsDataURL(file);
  } else { finish(); }
  function finish(){ state.editingId=null; dom.playerName.value=''; dom.playerNumber.value=''; dom.playerPhoto.value=''; dom.updatePlayer.classList.add('hidden'); dom.addPlayer.classList.remove('hidden'); renderAll(); saveState(); }
}

function removePlayer(id){ state.players = state.players.filter(p=>p.id!==id); renderAll(); saveState(); }
function makeStarter(id){ const p = state.players.find(x=>x.id===id); if(!p) return; p.isStarter = true; if(!p.x) p.x=50; if(!p.y) p.y=60; renderAll(); saveState(); }

// ---------- تشكيلات جاهزة ----------
const formationPresets = {
  '4-3-3':[ {x:50,y:8},{x:25,y:35},{x:40,y:35},{x:60,y:35},{x:75,y:35},{x:30,y:60},{x:50,y:60},{x:70,y:60},{x:30,y:85},{x:50,y:85},{x:70,y:85} ],
  '4-4-2':[ {x:50,y:8},{x:20,y:35},{x:40,y:35},{x:60,y:35},{x:80,y:35},{x:20,y:60},{x:40,y:60},{x:60,y:60},{x:80,y:60},{x:35,y:85},{x:65,y:85} ],
  '3-5-2':[ {x:50,y:10},{x:25,y:35},{x:50,y:35},{x:75,y:35},{x:15,y:60},{x:35,y:60},{x:50,y:60},{x:65,y:60},{x:85,y:60},{x:40,y:85},{x:70,y:85} ],
  '5-3-2':[ {x:50,y:12},{x:12,y:35},{x:30,y:35},{x:50,y:35},{x:70,y:35},{x:88,y:35},{x:35,y:60},{x:50,y:60},{x:65,y:60},{x:40,y:85},{x:70,y:85} ]
};

function applyFormation(name){
  state.formation = name;
  const starters = state.players.filter(p=>p.isStarter);
  const preset = formationPresets[name] || formationPresets['4-3-3'];
  for(let i=0;i<starters.length;i++){
    const pos = preset[i] || {x:10 + i*8, y:50};
    starters[i].x = pos.x; starters[i].y = pos.y;
  }
  renderAll(); saveState();
}

// ---------- مباريات ----------
function addMatch(){
  const vs = dom.matchVs.value.trim(); const d = dom.matchDate.value;
  if(!vs || !d){ alert('ادخل الخصم والتاريخ'); return; }
  state.matches.push({id:'m_'+Date.now(), vs, date:d});
  dom.matchVs.value=''; dom.matchDate.value='';
  renderMatches(); saveState();
}
function renderMatches(){
  dom.matchesList.innerHTML = '';
  state.matches.sort((a,b)=>new Date(a.date)-new Date(b.date));
  state.matches.forEach(m=>{
    const el = document.createElement('div'); el.className='match-row'; el.innerHTML = `<strong>${m.vs}</strong><div class="muted">${new Date(m.date).toLocaleString()}</div>`;
    dom.matchesList.appendChild(el);
  });
}
function clearMatches(){ if(confirm('مسح كل المباريات؟')){ state.matches=[]; renderMatches(); saveState(); } }

// ---------- خلفية ----------
function uploadBg(file){
  if(!file) return;
  const r = new FileReader(); r.onload = ()=>{ state.bgData = r.result; renderAll(); saveState(); }; r.readAsDataURL(file);
}
function clearBg(){ state.bgData = null; renderAll(); saveState(); }

// ---------- استيراد / تصدير ----------
function exportJson(){
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'team-data.json'; a.click(); URL.revokeObjectURL(url);
}
function importFile(file){
  if(!file) return;
  const r = new FileReader(); r.onload = ()=>{ try{ const data = JSON.parse(r.result); state = data; renderAll(); saveState(); alert('تم استيراد البيانات'); }catch(e){ alert('فشل استيراد الملف'); } }; r.readAsText(file);
}

// ---------- تسجيل دخول مدير ----------
function isAdmin(){ return sessionStorage.getItem('isAdmin') === '1'; }
function showAdmin(){ document.getElementById('adminControls').classList.remove('hidden'); document.getElementById('loginBox').classList.add('hidden'); dom.loginBtn.classList.add('hidden'); dom.logoutBtn.classList.remove('hidden'); }
function hideAdmin(){ document.getElementById('adminControls').classList.add('hidden'); document.getElementById('loginBox').classList.remove('hidden'); dom.loginBtn.classList.remove('hidden'); dom.logoutBtn.classList.add('hidden'); }

function doLoginHandler(){
  const u = dom.loginUser.value.trim(); const p = dom.loginPass.value;
  if(u === ADMIN_USERNAME && p === ADMIN_PASSWORD){ sessionStorage.setItem('isAdmin','1'); showAdmin(); alert('تم تسجيل الدخول كمدير'); } else alert('خطأ في اسم المستخدم أو كلمة المرور');
}
function doLogout(){
  sessionStorage.removeItem('isAdmin'); hideAdmin();
}

// ---------- renderAll ----------
function renderAll(){
  renderPitch();
  renderMatches();
}

// ---------- أحداث ------
dom.addPlayer.addEventListener('click', ()=>{ if(!isAdmin()){ alert('تحتاج تسجيل الدخول كمدير'); return; } addPlayer(); });
dom.updatePlayer.addEventListener('click', ()=>{ if(!isAdmin()){ alert('تحتاج تسجيل الدخول كمدير'); return; } updatePlayer(); });
dom.applyFormation.addEventListener('click', ()=>{ if(!isAdmin()){ alert('تحتاج تسجيل الدخول كمدير'); return; } applyFormation(dom.formationSelect.value); });
dom.bgUpload.addEventListener('change', e=>{ if(!isAdmin()){ alert('تحتاج تسجيل الدخول كمدير'); return; } uploadBg(e.target.files[0]); });
dom.clearBg.addEventListener('click', ()=>{ if(!isAdmin()){ alert('تحتاج تسجيل الدخول كمدير'); return; } clearBg(); });
dom.addMatch.addEventListener('click', ()=>{ if(!isAdmin()){ alert('تحتاج تسجيل الدخول كمدير'); return; } addMatch(); });
dom.clearMatches.addEventListener('click', ()=>{ if(!isAdmin()){ alert('تحتاج تسجيل الدخول كمدير'); return; } clearMatches(); });
dom.exportJson.addEventListener('click', ()=>{ if(!isAdmin()){ alert('تحتاج تسجيل الدخول كمدير'); return; } exportJson(); });
dom.importJson.addEventListener('click', ()=>{ if(!isAdmin()){ alert('تحتاج تسجيل الدخول كمدير'); return; } dom.importFile.click(); });
dom.importFile.addEventListener('change', e=>{ importFile(e.target.files[0]); });

dom.loginBtn.addEventListener('click', ()=>{ document.getElementById('loginBox').classList.toggle('hidden'); });
dom.doLogin.addEventListener('click', doLoginHandler);
dom.logoutBtn.addEventListener('click', doLogout);

dom.applyCreds.addEventListener('click', ()=>{ ADMIN_USERNAME = dom.cfgUser.value.trim() || ADMIN_USERNAME; ADMIN_PASSWORD = dom.cfgPass.value || ADMIN_PASSWORD; alert('تم تطبيق بيانات الدخول (محلّي)'); });

// ---------- عداد للمباريات ----------
setInterval(()=>{ /* يمكن إضافة تحديث عداد */ }, 1000);

// ---------- تحميل ابتدائي ----------
loadState();

// ---------- بيانات تجريبية عند أول فتح ----------
if(state.players.length === 0){
  state.players = [
    {id:'p1', name:'حارس المرمى', number:'1', position:'GK', isStarter:true, x:50, y:6, imgData:null},
    {id:'p2', name:'قلب دفاع', number:'4', position:'DF', isStarter:true, x:30, y:35, imgData:null},
    {id:'p3', name:'قلب دفاع', number:'5', position:'DF', isStarter:true, x:70, y:35, imgData:null},
    {id:'p4', name:'وسط', number:'8', position:'MF', isStarter:true, x:45, y:60, imgData:null},
    {id:'p5', name:'مهاجم', number:'9', position:'FW', isStarter:true, x:60, y:82, imgData:null},
    {id:'p6', name:'احتياطي', number:'14', position:'MF', isStarter:false, x:5, y:80, imgData:null}
  ];
  saveState(); renderAll();
}
