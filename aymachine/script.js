const $ = s => document.querySelector(s);
const CATS = {all:"All", sewing:"Sewing", embroidery:"Embroidery", printing:"Printing", cutting:"Cutting and laser", packaging:"Packaging", ironing:"Ironing", handling:"Material handling", parts:"Parts and supplies"};
const svg = b => `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const ICONS = {
  sewing: svg('<path d="M10 78h100M18 78V66h84v12M82 66V30H40c-12 0-18 5-18 16v6h16v-6h44M30 52v14"/><circle cx="96" cy="40" r="8" stroke="#ff7a1a"/>'),
  embroidery: svg('<circle cx="60" cy="50" r="30"/><circle cx="60" cy="50" r="23"/><path d="M48 58l12-20 12 20M52 52h16" stroke="#ff7a1a" stroke-dasharray="4 4"/><path d="M60 6v14"/>'),
  printing: svg('<path d="M34 34V12h52v22M22 34h76v32H86M34 66H22V34M34 54h52v26H34z"/><path d="M44 64h32M44 72h20" stroke="#ff7a1a"/>'),
  cutting: svg('<path d="M12 74h96M18 20h84M18 20v54M102 20v54M52 20v18h16V20"/><path d="M60 38v28M50 68l20-4" stroke="#ff7a1a"/>'),
  handling: svg('<path d="M30 14v52h56M30 66l-4 10"/><path d="M44 34h34v28H44z" stroke="#ff7a1a"/><circle cx="34" cy="76" r="6"/><circle cx="80" cy="76" r="6"/>'),
  ironing: svg('<path d="M24 66h74L90 44Q82 28 62 28H48M24 66Q30 46 56 46h34"/><path d="M24 76h74" stroke="#ff7a1a"/>'),
  packaging: svg('<path d="M22 30l38-16 38 16v38L60 84 22 68zM22 30l38 16 38-16M60 46v38"/><path d="M41 22l38 16v14" stroke="#ff7a1a"/>'),
  parts: svg('<path d="M40 16h40M40 76h40M46 16v60M74 16v60"/><path d="M46 30l28 8M46 44l28 8M46 58l28 8" stroke="#ff7a1a"/>')
};
const price = p => p.price === null ? "Price on request" : p.price.toLocaleString("en-US") + " DH";
const wa = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
// accepts normal links, file names and Google Drive share links
const photo = u => { const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/); return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200` : u; };
const thumb = p => `<div class="thumb">${p.image ? `<img loading="lazy" decoding="async" data-fallback="${p.cat}" src="${photo(p.image)}" alt="${p.name}">` : ICONS[p.cat]}</div>`;
document.addEventListener("error", e => { const c = e.target.dataset && e.target.dataset.fallback; if(c) e.target.outerHTML = ICONS[c]; }, true);
let filter = "all";

const card = p => `<article class="card">${thumb(p)}<h3>${p.name}</h3>${p.price === null ? "" : `<div class="price">${price(p)}</div>`}
<div class="row"><button class="btn" data-view="${p.id}">Details</button></div></article>`;

function render(){
  const q = $("#search").value.trim().toLowerCase();
  const list = PRODUCTS.filter(p => (filter==="all"||p.cat===filter) && (p.name+" "+p.desc).toLowerCase().includes(q));
  $("#grid").innerHTML = Object.keys(ICONS).map(k => { const row = list.filter(p => p.cat === k).sort((a,b) => !a.image - !b.image); return row.length ? `<div class="catrow"><div class="rowhead"><h3>${CATS[k]}</h3><div class="arrows" dir="ltr"><button type="button" data-slide="-1" aria-label="Left">‹</button><button type="button" data-slide="1" aria-label="Right">›</button></div></div><div class="track">${row.map(card).join("")}</div></div>` : ""; }).join("");
  $("#empty").hidden = list.length > 0;
  if(q) $(".findbar").classList.add("open");
  $("#filters").innerHTML = Object.entries(CATS).map(([k,v]) => `<button data-cat="${k}" aria-pressed="${k===filter}">${v}</button>`).join("");
}
function open(html){ $("#modalBody").innerHTML = html; $("#modal").showModal(); }
const byId = id => PRODUCTS.find(p => p.id === +id);

document.addEventListener("click", e => {
  const t = e.target;
  if(t.dataset.order){ $("#modal").close(); $("#machineSelect").value = t.dataset.order; }
  if(e.target.closest("[data-soon]")) open(`<div class="ok"><h2>Coming soon</h2></div>`);
  if(t.dataset.brand){ filter = "all"; $("#search").value = t.dataset.brand; render(); }
  if(t.dataset.share){
    const url = location.href.split("#")[0] + "#p=" + t.dataset.share;
    if(navigator.share) navigator.share({title:"AYMACHINE", url}).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => t.textContent = "✓");
  }
  if(t.dataset.slide){ const tr = t.closest(".catrow").querySelector(".track"); tr.scrollBy({left:t.dataset.slide * tr.clientWidth * .85, behavior:"smooth"}); }
  if(t.dataset.cat){ filter = t.dataset.cat; render(); }
  if(t.dataset.view){
    const p = byId(t.dataset.view);
    open(`${thumb(p)}<h2>${p.name}</h2><p>${p.desc}</p><table>${Object.entries(p.specs).map(([k,v])=>`<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table>${p.price === null ? "" : `<p class="price">${price(p)}</p>`}<a class="btn" href="#contact" data-order="${p.name}">Order</a> <a class="btn wabtn" id="waProduct" target="_blank" rel="noopener">Order on WhatsApp</a> <button class="link" data-share="${p.id}">Share</button>`);
    const hi = {fr:"Bonjour AYMACHINE, je suis intéressé par :", ar:"السلام عليكم AYMACHINE، أنا مهتم ب:", en:"Hello AYMACHINE, I am interested in:"};
    $("#waProduct").href = wa(`${hi[document.documentElement.lang] || hi.fr} ${$("#modalBody h2").textContent}`);
  }
});
$("#webQuote").onclick = e => {
  const msg = {fr:"Bonjour, je souhaite un devis pour la création d'un site web.", ar:"السلام عليكم، أريد عرض سعر لتصميم موقع إلكتروني.", en:"Hello, I would like a quote for a website."};
  e.currentTarget.href = `https://wa.me/212694227294?text=${encodeURIComponent(msg[document.documentElement.lang] || msg.fr)}`;
};
$("#transportQuote").onclick = e => {
  const msg = {fr:"Bonjour, je souhaite un devis pour un transport.", ar:"السلام عليكم، أريد عرض سعر للنقل.", en:"Hello, I would like a transport quote."};
  e.currentTarget.href = `https://wa.me/212694308514?text=${encodeURIComponent(msg[document.documentElement.lang] || msg.fr)}`;
};
$("#close").onclick = () => $("#modal").close();
$("#search").oninput = render;
$("#searchBtn").onclick = () => {
  const on = $(".findbar").classList.toggle("open");
  $("#searchBtn").setAttribute("aria-expanded", on);
  if(on) $("#search").focus(); else { $("#search").value = ""; render(); }
};
$("#catTiles").onclick = e => { const b = e.target.closest("button"); if(!b) return; filter = b.dataset.tile; render(); $("#machines").scrollIntoView(); };
$("#finderForm").onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const all = PRODUCTS.filter(p => p.cat === f.get("cat"));
  const match = all.filter(p => p.level === f.get("level"));
  $("#result").innerHTML = (match.length ? match : all).map(card).join("");
};
function renderExtras(){
  $("#packGrid").innerHTML = PACKS.map(k => {
    const items = k.items.map(byId).filter(Boolean);
    return `<article class="box"><h3>${k.name}</h3><p>${k.text}</p><ul>${items.map(p=>`<li>${p.name}</li>`).join("")}</ul><a class="btn" style="margin-top:auto;text-align:center" href="#contact" data-order="Pack: ${k.name}">Get a quote</a></article>`;
  }).join("");
  $("#machineSelect").innerHTML = ['Not sure yet', ...PRODUCTS.map(p=>p.name), ...PACKS.map(k=>"Pack: "+k.name)].map(n=>`<option value="${n}">${n}</option>`).join("");
}
// Name and phone are required; phone must be a real Moroccan number, or +countrycode for abroad
const ERR = {
  name:{fr:"Écrivez votre nom complet.", ar:"المرجو كتابة الاسم الكامل.", en:"Please write your full name."},
  phone:{fr:"Numéro incorrect. Exemple : 0612345678 ou +212612345678", ar:"رقم الهاتف غير صحيح. مثال: 0612345678", en:"Wrong number. Example: 0612345678 or +212612345678"}
};
const cleanPhone = v => v.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[\s.()\-]/g, "");
const validPhone = v => /^(?:(?:\+212|00212)0?|0)[5-7]\d{8}$/.test(v) || /^(?:\+|00)(?!212|00)[1-9]\d{7,14}$/.test(v);
const nameInput = $("#contactForm [name=name]"), phoneInput = $("#contactForm [name=phone]");
function checkContact(){
  const l = document.documentElement.lang, msg = k => ERR[k][l] || ERR[k].fr;
  nameInput.setCustomValidity(/\p{L}.*\p{L}/u.test(nameInput.value) ? "" : msg("name"));
  phoneInput.setCustomValidity(validPhone(cleanPhone(phoneInput.value)) ? "" : msg("phone"));
}
$("#contactForm button").addEventListener("click", checkContact);
nameInput.addEventListener("input", checkContact);
phoneInput.addEventListener("input", checkContact);
$("#contactForm").onsubmit = async e => {
  e.preventDefault();
  checkContact();
  if(!e.target.reportValidity()) return;
  phoneInput.value = cleanPhone(phoneInput.value);
  const form = e.target, data = new URLSearchParams(new FormData(form)), status = $("#status"), btn = form.querySelector("button");
  const name = esc(new FormData(form).get("name")), machine = esc(new FormData(form).get("machine"));
  const done = ref => { form.reset(); status.textContent = ""; open(`<div class="ok"><div class="mark">✔</div><h2>Thank you, ${name}!</h2><p>Your request for <b>${machine}</b> was received${ref ? ` (order <b>${esc(ref)}</b>)` : ""}.</p><p>We will call you to confirm.</p>${CONFIG.demo ? "<p><i>Preview: nothing was really sent.</i></p>" : ""}</div>`); };
  if(CONFIG.demo) return done("AY-DEMO");
  if(!CONFIG.sheetUrl){
    const f = new FormData(form);
    window.open(wa(`Hello AYMACHINE. Name: ${f.get("name")}. Phone: ${f.get("phone")}. City: ${f.get("city")}. Address: ${f.get("address") || "-"}. Email: ${f.get("email") || "-"}. Machine: ${f.get("machine")}. ${f.get("msg")}`), "_blank");
    return;
  }
  btn.disabled = true; status.textContent = "Sending...";
  try{
    const r = await (await fetch(CONFIG.sheetUrl, {method:"POST", body:data})).json();
    if(!r.ok) throw new Error();
    done(r.ref);
  }catch{ status.textContent = "Not sent. Please try again or contact us by phone."; }
  btn.disabled = false;
};
$("#menuBtn").onclick = () => $("#menuBtn").setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
$("#nav").onclick = () => $("#nav").classList.remove("open");
$("#year").textContent = new Date().getFullYear();
function applySettings(){
  if(CONFIG.hero_title) $("#heroTitle").textContent = CONFIG.hero_title;
  if(CONFIG.hero_text) $("#heroText").textContent = CONFIG.hero_text;
  if(CONFIG.about_text) $("#aboutText").textContent = CONFIG.about_text;
  const tel2 = `tel:${CONFIG.phone.replace(/[^+\d]/g,"")}`;
  $("#headCall").href = tel2;
  $("#headCall").innerHTML = `📞 <bdi dir="ltr">${CONFIG.phone}</bdi>`;
  $("#catalogBtn").href = wa("Hello AYMACHINE, please send me your full catalogue.");
  $("#branchGrid").innerHTML = [].concat(CONFIG.branches || CONFIG.address).map(a => { const url = CONFIG.mapUrl || "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(a); return `<article class="branch"><iframe src="https://maps.google.com/maps?q=${encodeURIComponent(CONFIG.mapPoint || a)}&z=16&output=embed" title="Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe><div><h3>${a}</h3><p>Casablanca</p><a target="_blank" rel="noopener" href="${url}">Open in Google Maps</a></div></article>`; }).join("");
  $("#heroArt").innerHTML = CONFIG.hero_image ? `<img src="${photo(CONFIG.hero_image)}" alt="">` : "";
  $(".hero-grid").classList.toggle("solo", !CONFIG.hero_image);
  $("#catTiles").innerHTML = Object.keys(ICONS).map(k=>`<button data-tile="${k}">${ICONS[k]}${CATS[k]}</button>`).join("");
  const social = {instagram:["Instagram",'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>'], facebook:["Facebook",'<path d="M15 3h-2a4 4 0 0 0-4 4v3H6v4h3v7h4v-7h3l1-4h-4V7.5c0-.8.5-1 1-1h2z"/>'], tiktok:["TikTok",'<path d="M13 3v12a4 4 0 1 1-4-4M13 3c.5 3 2.5 5 6 5"/>']};
  document.querySelectorAll(".social").forEach(el => el.innerHTML = Object.entries(social).map(([k,[n,d]]) => `<a ${/^https?:/.test(CONFIG[k]) ? `href="${CONFIG[k]}" target="_blank" rel="noopener"` : "data-soon"} aria-label="${n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>${n}</a>`).join(""));
  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const mail = /Android|iPhone|iPad/i.test(navigator.userAgent) ? `mailto:${CONFIG.email}?subject=AYMACHINE` : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONFIG.email)}&su=AYMACHINE`;
  const tel = `tel:${CONFIG.phone.replace(/[^+\d]/g,"")}`;
  $("#info").innerHTML = `<a href="${tel}"><bdi dir="ltr">${CONFIG.phone}</bdi></a><br><a href="${mail}" target="_blank" rel="noopener">${CONFIG.email}</a><br><a href="${CONFIG.mapUrl || "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(CONFIG.address)}" target="_blank" rel="noopener">${CONFIG.address}</a>`;
  const buttons = [
    ["call", "Call", tel, '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>'],
    ["wa", "WhatsApp", wa("Hello AYMACHINE"), '<path d="M3 21l1.7-5A9 9 0 1 1 8 19.3z"/><path d="M9 9c0 3 3 6 6 6"/>'],
    ["mail", "Email", mail, '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>']
  ];
  document.querySelectorAll(".actions").forEach(el => el.innerHTML = buttons.map(([c,n,url,d]) => `<a class="act ${c}" href="${url}" ${url.startsWith("https")?'target="_blank" rel="noopener"':""} aria-label="${n}">${icon(d)}<span>${n}</span></a>`).join(""));
  if(CONFIG.logo_image) document.querySelector(".logo").innerHTML = `<img src="${photo(CONFIG.logo_image)}" alt="AYMACHINE">`;
}
function start(){ applySettings(); renderExtras(); render(); }
start();
// a shared link (…#p=12) opens that product directly
function openShared(){ const m = location.hash.match(/^#p=(\d+)$/); if(m && byId(m[1]) && !$("#modal").open){ const b = document.createElement("button"); b.dataset.view = m[1]; b.hidden = true; document.body.append(b); b.click(); b.remove(); } }
addEventListener("hashchange", openShared);
if(!CONFIG.sheetUrl) setTimeout(openShared);

// Content edited in the Google Sheet replaces the defaults
function esc(v){ return String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`); }
if(CONFIG.sheetUrl) fetch(CONFIG.sheetUrl).then(r => r.json()).then(d => {
  for(const [k,v] of Object.entries(d.settings || {})) if(v !== "") CONFIG[k] = (k.startsWith("hero_t") || k === "about_text") ? String(v) : esc(v);
  const local = Object.fromEntries(PRODUCTS.map(p => [p.id, p.specs]));
  if(d.products && d.products.length) PRODUCTS.splice(0, PRODUCTS.length, ...d.products.map(p => ({
    id:+p.id, name:esc(p.name), cat:ICONS[p.category] ? p.category : "parts", level:p.level,
    condition:String(p.condition||"").trim().toLowerCase(), price:p.price === "" || isNaN(p.price) ? null : +p.price, image:esc(p.image), desc:esc(p.description), specs:local[+p.id] || {}
  })));
  if(d.settings && d.settings.address) CONFIG.branches = [CONFIG.address];
  start(); openShared();
}).catch(() => {});

// highlight the menu entry of the section on screen, and show the "back to top" arrow
function onScroll(){
  const current = [...document.querySelectorAll("main section[id]")].filter(s => s.getBoundingClientRect().top < 160).pop();
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", !!current && a.hash === "#" + current.id));
  $("#toTop").classList.toggle("show", scrollY > 700);
}
addEventListener("scroll", onScroll, {passive:true});
// gentle entrance for sections below the first screen
if("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches){
  const io = new IntersectionObserver(list => list.forEach(e => { if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin:"0px 0px -40px"});
  document.querySelectorAll("main section:not(#home), .more").forEach(el => { if(el.getBoundingClientRect().top > innerHeight){ el.classList.add("reveal"); io.observe(el); } });
}
