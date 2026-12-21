/* Pet health log — app logic.
   Works in two modes:
   - local: no login, data lives in this browser (localStorage)
   - cloud: logged in with Supabase, data lives in the `pets` table and syncs live across devices */
(() => {
const CFG = window.PETCARE_CONFIG || {};

const T = {
en: {title:"Pet health log",sub:"Feeding, calories, weight and walks for every dog and cat at home.",dogs:"Dogs",cats:"Cats",mealsToday:"Meals given today",walkWeek:"km walked this week",addDog:"+ Add dog",addCat:"+ Add cat",example:"Try with examples",empty:"No pets yet. Add your first dog or cat to start.",exNote:"Example pets — edit or delete them freely.",
profile:"Profile",name:"Name",breed:"Breed",age:"Age (years)",sex:"Sex",m:"Male",f:"Female",neut:"Neutered / spayed",stage:"Life stage",young:"Puppy / kitten",adult:"Adult",senior:"Senior",act:"Activity",low:"Low",normal:"Normal",high:"High",goal:"Goal",keep:"Maintain weight",lose:"Lose weight",gain:"Gain weight",wt:"Current weight (kg)",tgt:"Ideal weight (kg)",meals:"Meals per day",kcal100:"Food calories (kcal / 100 g)",walkGoal:"Walk goal (km / day)",playGoal:"Play goal (min / day)",notes:"Notes (vet, vaccines, medicine)",del:"Delete pet",delSure:"Tap again to delete",
plan:"Daily plan",kcalDay:"kcal per day",kcalMeal:"kcal per meal",gMeal:"g food per meal",gDay:"g food per day",water:"ml water per day",goalDay:"goal per day",feedToday:"Today's meals — tap when fed",meal:"Meal",
how:"Daily kcal = 70 × weight^0.75 (resting energy) × {f} for {s}. {w}",howLose:"For weight loss it uses the ideal weight.",
weight:"Weight",addW:"Add",date:"Date",start:"Start",now:"Now",change:"Change",toTgt:"To ideal",onT:"At ideal weight",over:"{p}% above ideal",under:"{p}% below ideal",idealShort:"Ideal",
walk:"Walks",play:"Play time",min:"min",week:"Last 7 days",weekTot:"{v} of {g} goal this week",noLog:"No records yet.",need2:"Add two or more weights to see the trend.",
disclaimer:"Calorie and water figures are estimates from standard veterinary formulas. Every animal differs — check with your vet, especially for weight loss, illness, pregnancy or growing pets.",
newDog:"New dog",newCat:"New cat",sDog:"a dog",sCat:"a cat",
login:"Log in",logout:"Log out",loginTitle:"Log in to sync",loginWhy:"Your pets are saved to your account and stay the same on every phone and computer.",email:"Email",sendLink:"Email me a login link",google:"Continue with Google",or:"or",close:"Close",
sent:"Check {e} and open the link we sent to finish logging in.",authErr:"Couldn't log in: {m}",
guest:"Not logged in — saved on this device only.",localOnly:"Saved on this device only.",synced:"Synced to {e}",saving:"Saving…",offline:"Offline — changes will sync when you're back online.",syncErr:"Couldn't sync. Retrying…",
merge:"{n} pets are saved on this device. Move them to your account?",mergeYes:"Move to account",mergeNo:"Not now",
wipe:"Delete all my data",wipeSure:"Tap again — this deletes every pet record",privacy:"Privacy"},
ko: {title:"반려동물 건강관리장",sub:"우리 집 강아지·고양이의 급식, 칼로리, 몸무게, 산책을 한곳에서 관리하세요.",dogs:"강아지(마리)",cats:"고양이(마리)",mealsToday:"오늘 급식 완료",walkWeek:"이번 주 산책(km)",addDog:"+ 강아지 추가",addCat:"+ 고양이 추가",example:"예시로 체험하기",empty:"아직 등록된 반려동물이 없어요. 첫 강아지나 고양이를 추가해 보세요.",exNote:"예시 반려동물이에요 — 자유롭게 수정하거나 삭제하세요.",
profile:"프로필",name:"이름",breed:"품종",age:"나이(살)",sex:"성별",m:"수컷",f:"암컷",neut:"중성화 완료",stage:"생애 단계",young:"어린 시기(퍼피·키튼)",adult:"성견·성묘",senior:"노령",act:"활동량",low:"낮음",normal:"보통",high:"높음",goal:"목표",keep:"체중 유지",lose:"체중 감량",gain:"체중 증량",wt:"현재 몸무게(kg)",tgt:"적정 몸무게(kg)",meals:"하루 급식 횟수",kcal100:"사료 칼로리(kcal/100g)",walkGoal:"산책 목표(km/일)",playGoal:"놀이 목표(분/일)",notes:"메모(병원, 예방접종, 약)",del:"반려동물 삭제",delSure:"한 번 더 누르면 삭제",
plan:"하루 관리 계획",kcalDay:"하루 칼로리(kcal)",kcalMeal:"1회 칼로리(kcal)",gMeal:"1회 사료량(g)",gDay:"하루 사료량(g)",water:"하루 물(ml)",goalDay:"하루 목표",feedToday:"오늘 급식 — 주면 눌러주세요",meal:"급식",
how:"하루 칼로리 = 70 × 체중^0.75(휴식 에너지) × 계수 {f} ({s} 기준). {w}",howLose:"감량 목표일 때는 적정 몸무게로 계산합니다.",
weight:"몸무게",addW:"기록",date:"날짜",start:"시작",now:"현재",change:"변화",toTgt:"적정까지",onT:"적정 체중",over:"적정보다 {p}% 많음",under:"적정보다 {p}% 적음",idealShort:"적정",
walk:"산책",play:"놀이 시간",min:"분",week:"최근 7일",weekTot:"이번 주 {v} / 목표 {g}",noLog:"기록이 없어요.",need2:"몸무게를 두 번 이상 기록하면 변화 그래프가 보여요.",
disclaimer:"칼로리와 물 섭취량은 일반적인 수의학 공식에 따른 추정치입니다. 개체마다 다르니 감량, 질병, 임신, 성장기에는 꼭 수의사와 상담하세요.",
newDog:"새 강아지",newCat:"새 고양이",sDog:"강아지",sCat:"고양이",
login:"로그인",logout:"로그아웃",loginTitle:"로그인하고 동기화하기",loginWhy:"반려동물 기록이 계정에 저장되어 휴대폰과 컴퓨터 어디서나 똑같이 보여요.",email:"이메일",sendLink:"로그인 링크 받기",google:"Google로 계속하기",or:"또는",close:"닫기",
sent:"{e} 메일함을 확인하고, 보낸 링크를 열면 로그인이 완료돼요.",authErr:"로그인하지 못했어요: {m}",
guest:"로그인 전 — 이 기기에만 저장됨.",localOnly:"이 기기에만 저장됨.",synced:"{e} 계정에 동기화됨",saving:"저장 중…",offline:"오프라인 — 다시 연결되면 동기화돼요.",syncErr:"동기화하지 못했어요. 다시 시도하는 중…",
merge:"이 기기에 반려동물 {n}마리가 저장되어 있어요. 계정으로 옮길까요?",mergeYes:"계정으로 옮기기",mergeNo:"나중에",
wipe:"내 데이터 모두 삭제",wipeSure:"한 번 더 누르면 모든 기록이 삭제돼요",privacy:"개인정보 처리방침"}
};

const $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls = {get(k){try{return localStorage.getItem(k)}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const pad = n => String(n).padStart(2,"0");
const ymd = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today = () => ymd(new Date());
const dayOff = n => {const d=new Date(); d.setDate(d.getDate()-n); return ymd(d)};
const parseD = s => {const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d)};
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)+Date.now().toString(36));

const savedLang = ls.get("petcare.lang");
let lang = savedLang ? (savedLang === "ko" ? "ko" : "en") : ((navigator.language||"").toLowerCase().startsWith("ko") ? "ko" : "en");
const t = (k,o={}) => (T[lang][k] ?? k).replace(/\{(\w+)\}/g, (_,x) => o[x] ?? "");
const num = (v,dp=1) => (Math.round(v*10**dp)/10**dp).toLocaleString(lang==="ko"?"ko-KR":"en-US");

/* ---------- state ---------- */
const LOCAL = "petcare.v1";
let sb = null, user = null, curUid, mode = "local", pets = [], sel = null, channel = null, mergeN = 0, authMsg = "";
const pend = {}, ver = {}, busy = {}, tm = {}, gone = {}, failed = new Set(), failedDel = new Set();

/* ---------- calculations ---------- */
const isDog = p => p.sp === "dog";
function factor(p){
  const d = isDog(p);
  if (p.goal === "lose") return d ? 1.0 : 0.8;
  let f;
  if (p.stage === "young") f = d ? (p.age < 0.34 ? 3.0 : 2.0) : 2.5;
  else if (p.stage === "senior") f = d ? 1.4 : 1.1;
  else f = d ? (p.neut ? 1.6 : 1.8) : (p.neut ? 1.2 : 1.4);
  f *= {low:0.9, normal:1, high: d ? 1.3 : 1.15}[p.act] || 1;
  if (p.goal === "gain") f *= 1.2;
  return Math.round(f*100)/100;
}
const calcW = p => p.goal==="lose" && p.tgt>0 ? p.tgt : p.wt;
const kcal = p => p.wt>0 ? 70*calcW(p)**0.75*factor(p) : 0;
const wSorted = p => [...(p.weights||[])].sort((a,b) => a.d<b.d?-1:a.d>b.d?1:0);
const startW = p => {const w=wSorted(p); return w.length ? w[0].kg : p.wt};
const feedDay = (p,d) => {const a=(p.feed||{})[d]||[]; return Array.from({length:p.meals||0}, (_,i) => !!a[i])};
const weekAct = p => {let s=0; for(let i=0;i<7;i++){const d=dayOff(i); (p.walks||[]).forEach(w => {if(w.d===d) s += isDog(p) ? +w.km||0 : +w.min||0})} return s};

/* ---------- storage ---------- */
const cacheKey = () => "petcare.cloud." + user.id;
const loadJSON = k => {try{const v=JSON.parse(ls.get(k)||"[]"); return Array.isArray(v)?v:[]}catch(e){return []}};
const persist = () => ls.set(mode==="cloud" ? cacheKey() : LOCAL, JSON.stringify(pets));
const sortPets = () => pets.sort((a,b) => (a.c||0)-(b.c||0));
function prune(p){
  const keep = dayOff(60), f = {};
  Object.keys(p.feed||{}).forEach(d => {if(d>=keep) f[d]=p.feed[d]});
  p.feed = f; p.weights = wSorted(p).slice(-400); p.walks = (p.walks||[]).slice(-400);
}
function save(p){
  prune(p); persist();
  if (mode !== "cloud") return;
  pend[p.id] = 1; ver[p.id] = (ver[p.id]||0)+1;
  clearTimeout(tm[p.id]); tm[p.id] = setTimeout(() => flush(p.id), 600);
  syncStatus();
}
async function flush(id){
  if (mode !== "cloud") return;
  if (busy[id]) {tm[id] = setTimeout(() => flush(id), 300); return}
  const p = pets.find(x => x.id===id);
  if (!p) {delete pend[id]; return}
  const v = ver[id], {id:_, ...data} = p;
  busy[id] = 1;
  let error = null;
  try { ({error} = await sb.from("pets").upsert({user_id:user.id, id, data, updated_at:new Date().toISOString()}, {onConflict:"user_id,id"})); }
  catch(e){ error = e; }
  busy[id] = 0;
  if (error) { failed.add(id); scheduleRetry(); }
  else { failed.delete(id); if (ver[id]===v) delete pend[id]; }
  syncStatus();
}
async function removePet(id){
  pets = pets.filter(p => p.id!==id); persist();
  if (mode !== "cloud") return;
  gone[id] = 1; delete pend[id]; failed.delete(id);
  try { const {error} = await sb.from("pets").delete().eq("user_id",user.id).eq("id",id); if (error) throw error; failedDel.delete(id); }
  catch(e){ failedDel.add(id); scheduleRetry(); }
  syncStatus();
}
let retryT = null;
function scheduleRetry(){
  clearTimeout(retryT);
  retryT = setTimeout(() => {
    if (mode!=="cloud") return;
    failed.forEach(id => flush(id));
    failedDel.forEach(id => removePet(id));
  }, navigator.onLine ? 5000 : 15000);
}
const rowToPet = r => ({...(r.data||{}), id:r.id});
async function refetch(){
  if (mode!=="cloud") return;
  const u = user;
  let res;
  try { res = await sb.from("pets").select("id,data").eq("user_id",u.id).order("created_at",{ascending:true}); }
  catch(e){ res = {error:e}; }
  if (user!==u) return;
  if (res.error) { syncStatus(true); return; }
  const local = pets;
  pets = (res.data||[]).filter(r => !gone[r.id] && !failedDel.has(r.id)).map(r => pend[r.id] ? (local.find(p => p.id===r.id) || rowToPet(r)) : rowToPet(r));
  local.forEach(p => {if (pend[p.id] && !pets.some(q => q.id===p.id)) pets.push(p)});
  sortPets(); persist(); renderAll(editing()); syncStatus();
}
function onChange(pl){
  if (mode!=="cloud") return;
  if (pl.eventType === "DELETE") {
    const id = pl.old && pl.old.id; if (!id || pend[id]) return;
    pets = pets.filter(p => p.id!==id);
  } else {
    const r = pl.new; if (!r || r.user_id!==user.id || pend[r.id] || gone[r.id]) return;
    const p = rowToPet(r), i = pets.findIndex(x => x.id===p.id);
    if (i>-1) pets[i] = p; else pets.push(p);
  }
  sortPets(); persist(); renderAll(editing());
}
const editing = () => !!(document.activeElement && $("prof") && $("prof").contains(document.activeElement));

/* ---------- auth ---------- */
async function switchUser(u){
  const id = u ? u.id : null;
  if (id === curUid) return;
  curUid = id;
  if (channel) { try{ sb.removeChannel(channel) }catch(e){} channel = null; }
  Object.keys(pend).forEach(k => delete pend[k]); failed.clear(); failedDel.clear();
  sel = null;
  if (!u) { user = null; mode = "local"; pets = loadJSON(LOCAL); mergeN = 0; renderAll(); return; }
  user = u; mode = "cloud"; pets = loadJSON(cacheKey()); sortPets();
  mergeN = loadJSON(LOCAL).length;
  closeLogin(); renderAll();
  await refetch();
  try {
    channel = sb.channel("pets-"+u.id)
      .on("postgres_changes", {event:"*", schema:"public", table:"pets", filter:"user_id=eq."+u.id}, onChange)
      .subscribe();
  } catch(e){}
}
function initAuth(){
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || !window.supabase) { switchUser(null); return; }
  try { sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey); }
  catch(e){ sb = null; switchUser(null); return; }
  $("login").hidden = false;
  sb.auth.onAuthStateChange((ev, session) => { setTimeout(() => switchUser(session ? session.user : null), 0); });
  sb.auth.getSession().then(({data}) => switchUser(data && data.session ? data.session.user : null)).catch(() => switchUser(null));
}
const redirectUrl = () => location.origin + location.pathname;
function openLogin(){ authMsg = ""; renderLogin(); $("dlg").showModal(); $("lg-email").focus(); }
function closeLogin(){ const d=$("dlg"); if (d && d.open) d.close(); }
function renderLogin(){
  $("lg-title").textContent = t("loginTitle");
  $("lg-why").textContent = t("loginWhy");
  $("lg-elabel").textContent = t("email");
  $("lg-send").textContent = t("sendLink");
  $("lg-google").textContent = t("google");
  $("lg-or").textContent = t("or");
  $("lg-close").textContent = t("close");
  $("lg-g").hidden = !CFG.googleLogin;
  $("lg-msg").textContent = authMsg;
}

/* ---------- pets ---------- */
function newPet(sp, o={}){
  const d = sp==="dog";
  return Object.assign({id:uid(), c:Date.now(), sp, name:t(d?"newDog":"newCat"), breed:"", age:3, sex:"m", neut:true, stage:"adult", act:"normal", goal:"keep", wt:d?8:4, tgt:d?8:4, meals:2, kcal100:d?360:390, walkGoal:d?3:0, playGoal:d?0:20, notes:"", weights:[], walks:[], feed:{}}, o);
}
function addPet(p){ pets.push(p); sel = p.id; save(p); renderAll(); }
function examples(){
  const w = arr => arr.map(([n,kg]) => ({d:dayOff(n), kg}));
  const walks = (arr,dog) => arr.map(([n,a,b]) => dog ? {d:dayOff(n), km:a, min:b} : {d:dayOff(n), min:a});
  const list = [
    newPet("dog",{name:"Coco",breed:lang==="ko"?"말티즈":"Maltese",age:4,sex:"f",goal:"lose",wt:4.6,tgt:4.2,kcal100:350,walkGoal:2,ex:true,
      weights:w([[56,4.9],[42,4.85],[28,4.75],[14,4.7],[0,4.6]]),walks:walks([[0,1.8,30],[1,2.2,35],[2,1.5,25],[3,2.4,40],[5,2,30],[6,1.2,20]],1),feed:{[today()]:[true,false]}}),
    newPet("dog",{name:"Max",breed:lang==="ko"?"골든 리트리버":"Golden Retriever",age:6,sex:"m",act:"high",wt:31,tgt:30,kcal100:380,walkGoal:5,ex:true,
      weights:w([[60,30.2],[30,30.6],[0,31]]),walks:walks([[0,4.5,60],[1,6,75],[2,5.2,65],[3,3,40],[4,5.5,70],[5,6.3,80],[6,4,50]],1),feed:{[today()]:[true,true]}}),
    newPet("cat",{name:"Nabi",breed:lang==="ko"?"코리안 숏헤어":"Domestic shorthair",age:3,sex:"f",wt:4.8,tgt:4.5,meals:3,kcal100:390,playGoal:20,ex:true,
      weights:w([[45,4.6],[20,4.7],[0,4.8]]),walks:walks([[0,15],[1,25],[2,10],[3,20],[4,30],[6,15]],0),feed:{[today()]:[true,false,false]}})
  ];
  list.forEach((p,i) => {p.c = Date.now()+i; pets.push(p); save(p)});
  sel = list[0].id; renderAll();
}
function mergeGuest(){
  const g = loadJSON(LOCAL);
  g.forEach((p,i) => { if (!pets.some(q => q.id===p.id)) { p.c = Date.now()+i; pets.push(p); save(p); } });
  ls.set(LOCAL, "[]"); mergeN = 0; renderAll();
}

/* ---------- render ---------- */
const icon = sp => sp==="dog"
  ? `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#f2882b"/><circle cx="16" cy="17" r="8" fill="#d89a5a"/><path d="M8 11c-3 1-3 8-1 9 2 0 3-4 3-8zM24 11c3 1 3 8 1 9-2 0-3-4-3-8z" fill="#8a5426"/><circle cx="13" cy="16" r="1.4" fill="#2b1d12"/><circle cx="19" cy="16" r="1.4" fill="#2b1d12"/><ellipse cx="16" cy="20" rx="2" ry="1.5" fill="#2b1d12"/></svg>`
  : `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#1c66c9"/><path d="M9 14l1-7 5 4zM23 14l-1-7-5 4z" fill="#7b8695"/><ellipse cx="16" cy="18" rx="8" ry="7" fill="#a3adba"/><ellipse cx="13" cy="17" rx="1.3" ry="1.8" fill="#2f3a2a"/><ellipse cx="19" cy="17" rx="1.3" ry="1.8" fill="#2f3a2a"/><path d="M15 20h2l-1 1z" fill="#e88a9c"/></svg>`;

function applyLang(){
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i]").forEach(e => e.textContent = t(e.dataset.i));
  document.title = t("title");
  $("l-en").setAttribute("aria-pressed", lang==="en");
  $("l-ko").setAttribute("aria-pressed", lang==="ko");
  $("login").textContent = user ? t("logout") : t("login");
  if ($("dlg").open) renderLogin();
}
function syncStatus(err){
  const el = $("sync"); if (!el) return;
  let s;
  if (mode !== "cloud") s = sb ? t("guest") : t("localOnly");
  else if (!navigator.onLine) s = t("offline");
  else if (err || failed.size || failedDel.size) s = t("syncErr");
  else if (Object.keys(pend).length) s = t("saving");
  else s = t("synced", {e: user.email || ""});
  el.textContent = s;
  el.dataset.state = mode==="cloud" ? (err||failed.size||failedDel.size||!navigator.onLine ? "warn" : "ok") : "local";
}
function renderTop(){
  $("s-dog").textContent = pets.filter(isDog).length;
  $("s-cat").textContent = pets.filter(p => !isDog(p)).length;
  let done=0, tot=0;
  pets.forEach(p => {const f=feedDay(p,today()); tot+=f.length; done+=f.filter(Boolean).length});
  $("s-meal").textContent = done+"/"+tot;
  $("s-km").textContent = num(pets.filter(isDog).reduce((s,p) => s+weekAct(p), 0));
  $("exnote").hidden = !pets.some(p => p.ex);
  $("merge").hidden = !(mode==="cloud" && mergeN>0);
  $("merge-t").textContent = t("merge", {n: mergeN});
}
function renderList(){
  $("plist").innerHTML = pets.map(p => {const f=feedDay(p,today()); return `<button class="chip" type="button" data-id="${esc(p.id)}" aria-pressed="${p.id===sel}">${icon(p.sp)}<span>${esc(p.name)} <small>${f.filter(Boolean).length}/${f.length}</small></span></button>`}).join("");
}
const opt = (k,v,arr) => `<select data-k="${k}" id="pf-${k}">${arr.map(a => `<option value="${a}"${String(v)===String(a)?" selected":""}>${esc(t(a))}</option>`).join("")}</select>`;
const field = (k,v,attrs) => `<label>${esc(t(k))}<input id="pf-${k}" data-k="${k}" ${attrs} value="${esc(v)}"></label>`;
function renderDetail(keepProf){
  const p = pets.find(x => x.id===sel);
  if (!p) {
    $("detail").innerHTML = `<div class="card empty"><h2>${esc(t("empty"))}</h2><div class="row" style="margin-top:18px"><button type="button" id="e-dog">${esc(t("addDog"))}</button><button type="button" id="e-cat">${esc(t("addCat"))}</button><button type="button" id="e-ex">${esc(t("example"))}</button></div></div>`;
    return;
  }
  const d = isDog(p), dec = 'type="number" min="0" step="0.1" inputmode="decimal"', int = 'type="number" min="0" step="1" inputmode="numeric"';
  if (!keepProf || !$("prof") || $("prof").dataset.id !== p.id) {
    $("detail").innerHTML = `<div class="grid">
    <section class="card" id="prof" data-id="${esc(p.id)}"><h2>${esc(t("profile"))}</h2><div class="form">
      ${field("name",p.name,'maxlength="40"')}
      ${field("breed",p.breed,'maxlength="60"')}
      ${field("age",p.age,'type="number" min="0" max="35" step="0.1" inputmode="decimal"')}
      <label>${esc(t("sex"))}${opt("sex",p.sex,["m","f"])}</label>
      <label>${esc(t("stage"))}${opt("stage",p.stage,["young","adult","senior"])}</label>
      <label>${esc(t("act"))}${opt("act",p.act,["low","normal","high"])}</label>
      ${field("wt",p.wt,dec)}
      ${field("tgt",p.tgt,dec)}
      <label>${esc(t("goal"))}${opt("goal",p.goal,["keep","lose","gain"])}</label>
      ${field("meals",p.meals,'type="number" min="1" max="8" step="1" inputmode="numeric"')}
      ${field("kcal100",p.kcal100,int)}
      ${d ? field("walkGoal",p.walkGoal,dec) : field("playGoal",p.playGoal,int)}
      <label class="check full"><input id="pf-neut" data-k="neut" type="checkbox"${p.neut?" checked":""}>${esc(t("neut"))}</label>
      <label class="full">${esc(t("notes"))}<textarea id="pf-notes" data-k="notes" rows="3" maxlength="2000">${esc(p.notes)}</textarea></label>
    </div><p style="margin-top:14px"><button type="button" class="del" id="del">${esc(t("del"))}</button></p></section>
    <section class="card" id="plan"></section>
    <section class="card" id="wsec"></section>
    <section class="card" id="asec"></section>
    </div>`;
  }
  renderPlan(); renderWeight(); renderAct();
}
function renderPlan(){
  const p = pets.find(x => x.id===sel); if (!p || !$("plan")) return;
  const k = kcal(p), m = Math.max(1,+p.meals||1), g = p.kcal100>0 ? k/p.kcal100*100 : 0, f = feedDay(p,today()), d = isDog(p);
  const goal = d ? `${num(+p.walkGoal||0)} km` : `${num(+p.playGoal||0,0)} ${t("min")}`;
  $("plan").innerHTML = `<h2>${esc(t("plan"))}</h2>
  <div class="big">
    <div class="hl"><b>${num(k,0)}</b><span>${esc(t("kcalDay"))}</span></div>
    <div><b>${num(k/m,0)}</b><span>${esc(t("kcalMeal"))}</span></div>
    <div><b>${num(g/m,0)}</b><span>${esc(t("gMeal"))}</span></div>
    <div><b>${num(g,0)}</b><span>${esc(t("gDay"))}</span></div>
    <div><b>${num((+p.wt||0)*50,0)}</b><span>${esc(t("water"))}</span></div>
    <div><b>${esc(goal)}</b><span>${esc(t(d?"walk":"play"))} · ${esc(t("goalDay"))}</span></div>
  </div>
  <p class="note">${esc(t("how",{f:factor(p), s:t(d?"sDog":"sCat"), w:p.goal==="lose"?t("howLose"):""}))}</p>
  <h3 style="margin-top:18px">${esc(t("feedToday"))}</h3>
  <div class="meals">${f.map((v,i) => `<button type="button" class="meal" data-m="${i}" aria-pressed="${v}">${v?"✓ ":""}${esc(t("meal"))} ${i+1}</button>`).join("")}</div>`;
}
let ro = null;
function renderWeight(){
  const p = pets.find(x => x.id===sel); if (!p || !$("wsec")) return;
  const w = wSorted(p), s = startW(p), cur = +p.wt||0, ch = cur-s, pc = s ? ch/s*100 : 0, tg = +p.tgt||0, dev = tg ? (cur-tg)/tg*100 : 0;
  const st = !tg ? "" : Math.abs(dev)<=5 ? t("onT") : dev>0 ? t("over",{p:num(dev)}) : t("under",{p:num(-dev)});
  $("wsec").innerHTML = `<h2>${esc(t("weight"))}</h2>
  <form class="row" id="wf"><label>${esc(t("date"))}<input id="w-d" type="date" value="${today()}" max="${today()}"></label><label>kg<input id="w-kg" type="number" min="0" step="0.01" inputmode="decimal" required value="${esc(cur||"")}"></label><button type="submit">${esc(t("addW"))}</button></form>
  <div class="kpis">
    <div><span>${esc(t("start"))}</span><b>${num(s,2)} kg</b></div>
    <div><span>${esc(t("now"))}</span><b>${num(cur,2)} kg</b></div>
    <div><span>${esc(t("change"))}</span><b class="${ch>0?"up":ch<0?"down":""}">${ch>0?"+":""}${num(ch,2)} kg (${pc>0?"+":""}${num(pc)}%)</b></div>
    <div><span>${esc(t("toTgt"))}</span><b>${tg ? (tg-cur>0?"+":"")+num(tg-cur,2)+" kg" : "–"}</b></div>
  </div>
  ${st ? `<span class="status">${esc(st)}</span>` : ""}
  ${w.length>1 ? `<svg id="wchart" role="img" aria-label="${esc(t("weight"))}"></svg>` : `<p class="note">${esc(t("need2"))}</p>`}
  <ul class="log">${w.slice(-6).reverse().map(x => `<li><span>${esc(x.d)} · <b>${num(x.kg,2)} kg</b></span><button type="button" class="wx" data-d="${esc(x.d)}" data-kg="${esc(x.kg)}" aria-label="×">×</button></li>`).join("")}</ul>`;
  if (ro) ro.disconnect();
  const svg = $("wchart");
  if (svg) { ro = new ResizeObserver(() => drawW(svg,w,tg)); ro.observe(svg); }
}
function drawW(svg,w,tg){
  const W = svg.clientWidth||300, H = 190, L = 44, R = 12, Tp = 14, B = 26;
  const ys = w.map(x => x.kg).concat(tg ? [tg] : []);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if (hi-lo < 0.2) {hi += 0.1; lo -= 0.1}
  const pv = (hi-lo)*0.15; lo -= pv; hi += pv;
  const t0 = +parseD(w[0].d), t1 = Math.max(+parseD(w[w.length-1].d), t0+1);
  const X = d => L+(parseD(d)-t0)/(t1-t0)*(W-L-R), Y = v => Tp+(hi-v)/(hi-lo)*(H-Tp-B);
  const pts = w.map(x => `${X(x.d).toFixed(1)},${Y(x.kg).toFixed(1)}`).join(" ");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = `<line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="var(--line)"/>
  ${tg ? `<line x1="${L}" x2="${W-R}" y1="${Y(tg)}" y2="${Y(tg)}" stroke="var(--acc)" stroke-dasharray="5 4" stroke-width="2"/><text x="${W-R}" y="${Y(tg)-5}" text-anchor="end" font-size="13" fill="var(--acc)">${esc(t("idealShort"))} ${num(tg,1)}</text>` : ""}
  <text x="${L-6}" y="${Tp+10}" text-anchor="end" font-size="13" fill="var(--mut)">${num(hi,1)}</text>
  <text x="${L-6}" y="${H-B}" text-anchor="end" font-size="13" fill="var(--mut)">${num(lo,1)}</text>
  <polyline points="${pts}" fill="none" stroke="var(--or)" stroke-width="3" stroke-linejoin="round"/>
  ${w.map(x => `<circle cx="${X(x.d)}" cy="${Y(x.kg)}" r="4" fill="var(--or)"/>`).join("")}
  <text x="${L}" y="${H-6}" font-size="13" fill="var(--mut)">${esc(w[0].d.slice(5))}</text>
  <text x="${W-R}" y="${H-6}" text-anchor="end" font-size="13" fill="var(--mut)">${esc(w[w.length-1].d.slice(5))}</text>`;
}
function renderAct(){
  const p = pets.find(x => x.id===sel); if (!p || !$("asec")) return;
  const d = isDog(p), goal = d ? +p.walkGoal||0 : +p.playGoal||0, u = d ? "km" : t("min");
  const days = [...Array(7)].map((_,i) => dayOff(6-i));
  const vals = days.map(x => (p.walks||[]).filter(w => w.d===x).reduce((s,w) => s+(d ? +w.km||0 : +w.min||0), 0));
  const mx = Math.max(goal, ...vals, 0.1);
  const wd = x => parseD(x).toLocaleDateString(lang==="ko"?"ko-KR":"en-US", {weekday:"short"});
  const recent = (p.walks||[]).map((w,i) => ({...w,i})).sort((a,b) => a.d<b.d?1:a.d>b.d?-1:b.i-a.i).slice(0,8);
  $("asec").innerHTML = `<h2>${esc(t(d?"walk":"play"))}</h2>
  <form class="row" id="af"><label>${esc(t("date"))}<input id="a-d" type="date" value="${today()}" max="${today()}"></label>
  ${d ? `<label>km<input id="a-km" type="number" min="0" step="0.1" inputmode="decimal" required></label>` : ""}
  <label>${esc(t("min"))}<input id="a-min" type="number" min="0" step="1" inputmode="numeric"${d?"":" required"}></label><button type="submit">${esc(t("addW"))}</button></form>
  <h3 style="margin-top:16px">${esc(t("week"))}</h3>
  <div class="bars">${vals.map(v => `<div class="${goal&&v>=goal?"hit":""}"><span>${v?num(v,d?1:0):""}</span><i style="height:${(v/mx*100).toFixed(1)}%"></i></div>`).join("")}</div>
  <div class="days">${days.map(x => `<span>${esc(wd(x))}</span>`).join("")}</div>
  <p class="note"><b>${esc(t("weekTot",{v:num(weekAct(p),d?1:0)+" "+u, g:num(goal*7,d?1:0)+" "+u}))}</b></p>
  ${recent.length ? `<ul class="log">${recent.map(w => `<li><span>${esc(w.d)} · <b>${d?num(+w.km||0)+" km":""}${d&&w.min?" · ":""}${w.min?num(+w.min,0)+" "+esc(t("min")):""}</b></span><button type="button" class="ax" data-n="${w.i}" aria-label="×">×</button></li>`).join("")}</ul>` : `<p class="note">${esc(t("noLog"))}</p>`}`;
}
function renderAll(keepProf){
  if (sel && !pets.some(p => p.id===sel)) sel = null;
  if (!sel && pets.length) sel = pets[0].id;
  applyLang(); syncStatus(); renderTop(); renderList(); renderDetail(keepProf);
}

/* ---------- events ---------- */
const cur = () => pets.find(x => x.id===sel);
const setLang = l => { lang = l; ls.set("petcare.lang", l); renderAll(); };
$("l-en").onclick = () => setLang("en");
$("l-ko").onclick = () => setLang("ko");
$("add-dog").onclick = () => addPet(newPet("dog"));
$("add-cat").onclick = () => addPet(newPet("cat"));
$("plist").onclick = e => { const b = e.target.closest(".chip"); if (b) { sel = b.dataset.id; renderAll(); } };
$("login").onclick = async () => {
  if (!sb) return;
  if (user) { await sb.auth.signOut().catch(() => {}); switchUser(null); }
  else openLogin();
};
$("lg-close").onclick = closeLogin;
$("lg-form").addEventListener("submit", async e => {
  e.preventDefault();
  const email = $("lg-email").value.trim(); if (!email) return;
  $("lg-send").disabled = true;
  try {
    const {error} = await sb.auth.signInWithOtp({email, options:{emailRedirectTo:redirectUrl()}});
    authMsg = error ? t("authErr",{m:error.message}) : t("sent",{e:email});
  } catch(err){ authMsg = t("authErr",{m:err.message||String(err)}); }
  $("lg-send").disabled = false; renderLogin();
});
$("lg-google").onclick = async () => {
  try { const {error} = await sb.auth.signInWithOAuth({provider:"google", options:{redirectTo:redirectUrl()}}); if (error) throw error; }
  catch(err){ authMsg = t("authErr",{m:err.message||String(err)}); renderLogin(); }
};
$("merge-y").onclick = mergeGuest;
$("merge-n").onclick = () => { mergeN = 0; renderTop(); };
let wipeT = null;
$("wipe").onclick = async e => {
  const b = e.currentTarget;
  if (b.dataset.sure === undefined) {
    b.dataset.sure = ""; b.textContent = t("wipeSure"); clearTimeout(wipeT);
    wipeT = setTimeout(() => { delete b.dataset.sure; b.textContent = t("wipe"); }, 4000);
    return;
  }
  clearTimeout(wipeT); delete b.dataset.sure; b.textContent = t("wipe");
  const ids = pets.map(p => p.id);
  if (mode === "cloud") {
    ids.forEach(id => { gone[id] = 1; delete pend[id]; });
    pets = []; persist(); renderAll();
    try { const {error} = await sb.from("pets").delete().eq("user_id", user.id); if (error) throw error; }
    catch(err){ ids.forEach(id => failedDel.add(id)); scheduleRetry(); }
    syncStatus();
  } else { pets = []; persist(); renderAll(); }
};

const nums = ["age","wt","tgt","meals","kcal100","walkGoal","playGoal"];
$("detail").addEventListener("input", e => {
  const el = e.target, k = el.dataset.k, p = cur(); if (!k || !p) return;
  p[k] = el.type==="checkbox" ? el.checked : nums.includes(k) ? (el.value==="" ? 0 : +el.value) : el.value;
  if (k === "meals") p.meals = Math.min(8, Math.max(1, Math.round(p.meals)||1));
  save(p); renderPlan(); renderTop();
  if (k==="name" || k==="meals") renderList();
  if (k==="wt" || k==="tgt") renderWeight();
});
let delTimer = null;
$("detail").addEventListener("click", e => {
  const el = e.target.closest("button"); if (!el) return;
  if (el.id === "e-dog") return addPet(newPet("dog"));
  if (el.id === "e-cat") return addPet(newPet("cat"));
  if (el.id === "e-ex") return examples();
  const p = cur(); if (!p) return;
  if (el.id === "del") {
    if (el.dataset.sure !== undefined) { clearTimeout(delTimer); removePet(p.id); sel = null; renderAll(); return; }
    el.dataset.sure = ""; el.textContent = t("delSure"); clearTimeout(delTimer);
    delTimer = setTimeout(() => { delete el.dataset.sure; el.textContent = t("del"); }, 3000);
    return;
  }
  if (el.classList.contains("meal")) {
    const i = +el.dataset.m, f = feedDay(p,today()); f[i] = !f[i];
    p.feed = {...(p.feed||{}), [today()]: f}; save(p); renderPlan(); renderTop(); renderList(); return;
  }
  if (el.classList.contains("wx")) {
    const ix = (p.weights||[]).findIndex(x => x.d===el.dataset.d && String(x.kg)===el.dataset.kg);
    if (ix > -1) p.weights.splice(ix,1);
    const w = wSorted(p); if (w.length) p.wt = w[w.length-1].kg;
    save(p); renderAll(); return;
  }
  if (el.classList.contains("ax")) { p.walks.splice(+el.dataset.n,1); save(p); renderAct(); renderTop(); return; }
});
$("detail").addEventListener("submit", e => {
  e.preventDefault(); const p = cur(); if (!p) return;
  if (e.target.id === "wf") {
    const d = $("w-d").value || today(), kg = +$("w-kg").value; if (!(kg>0)) return;
    p.weights = (p.weights||[]).filter(x => x.d!==d); p.weights.push({d,kg});
    const w = wSorted(p); p.wt = w[w.length-1].kg; save(p); renderAll();
  }
  if (e.target.id === "af") {
    const d = $("a-d").value || today(), km = +(($("a-km")||{}).value||0), min = +($("a-min").value||0);
    if (!(km>0 || min>0)) return;
    p.walks = p.walks || []; p.walks.push(isDog(p) ? {d,km,min} : {d,min}); save(p); renderAct(); renderTop();
  }
});
addEventListener("online", () => { syncStatus(); if (mode==="cloud") { failed.forEach(id => flush(id)); failedDel.forEach(id => removePet(id)); refetch(); } });
addEventListener("offline", () => syncStatus());
document.addEventListener("visibilitychange", () => { if (document.visibilityState==="visible" && mode==="cloud" && !Object.keys(pend).length) refetch(); });

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});

applyLang();
initAuth();
})();
