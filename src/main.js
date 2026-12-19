
/* ── Menu data ─────────────────────────────────────── */
let MENU = [];

// Fallback hardcoded data if API is unavailable
const MENU_FALLBACK = [
  {
    cat:'Hot Coffee', ja:'ホットコーヒー',
    items:[
      {name:'Americano 8oz',              p:69},{name:'Americano 12oz',             p:89},
      {name:'Dark Mocha 8oz',             p:109},{name:'Dark Mocha 12oz',            p:129},
      {name:'Café Latte 8oz',             p:109},{name:'Café Latte 12oz',            p:129},
      {name:'Cappuccino 8oz',             p:109},{name:'Cappuccino 12oz',            p:129},
      {name:'Hot Mocha 8oz',              p:109},{name:'Hot Mocha 12oz',             p:129},
      {name:'Chocolate 8oz',              p:109},{name:'Chocolate 12oz',             p:129},
      {name:'White Chocolate Mocha 8oz',  p:109},{name:'White Chocolate Mocha 12oz', p:129},
      {name:'Matcha Latte 8oz',           p:119},{name:'Matcha Latte 12oz',          p:139},
      {name:'Spanish Latte 8oz',          p:109},{name:'Spanish Latte 12oz',         p:129},
      {name:'Hazelnut Flavored Latte 8oz',p:109},{name:'Hazelnut Flavored Latte 12oz',p:139},
      {name:'Vanilla Flavored Latte 8oz', p:109},{name:'Vanilla Flavored Latte 12oz',p:139},
      {name:'Caramel Flavored Latte 8oz', p:109},{name:'Caramel Flavored Latte 12oz',p:139},
    ]
  },
  {
    cat:'Iced Coffee', ja:'アイスコーヒー',
    items:[
      {name:'Iced Americano',           p:99},{name:'Iced Latte',               p:119},
      {name:'Iced Flavored Latte',      p:149},{name:'Iced Salted Caramel Latte',p:149},
      {name:'Iced White Chocolate Mocha',p:149},{name:'Iced Dark Chocolate Mocha', p:149},
      {name:'Iced Spanish Latte',       p:149},{name:'Iced Caramel Macchiato',   p:149},
      {name:'Iced Dirty Matcha Latte',  p:149},{name:'Iced Coconut Americano',   p:149},
    ]
  },
  {
    cat:'Non-Coffee', ja:'ノンコーヒー',
    items:[
      {name:'Dark Choco 16oz',        p:169},{name:'Matcha Latte 16oz',      p:149},
      {name:'Matcha Strawberry 16oz', p:159},{name:'Matcha Blueberry 16oz',  p:159},
      {name:'Iced Blueberry Cream 16oz',p:149},{name:'Iced Strawberry Cream 16oz',p:149},
    ]
  },
  {
    cat:'Ice Blended', ja:'アイスブレンド',
    items:[
      {name:'Chocolate 16oz',      p:159},{name:'Chocolate 22oz',      p:179},
      {name:'Mocha 16oz',          p:159},{name:'Mocha 22oz',          p:179},
      {name:'Matcha 16oz',         p:159},{name:'Matcha 22oz',         p:179},
      {name:'Caramel 16oz',        p:159},{name:'Caramel 22oz',        p:179},
      {name:'Java Chip 16oz',      p:159},{name:'Java Chip 22oz',      p:179},
      {name:'Strawberry Cream 16oz',p:159},{name:'Strawberry cream 22oz',p:179},
      {name:'Blueberry Cream 16oz', p:159},{name:'Blueberry Cream 22oz', p:179},
    ]
  },
  {
    cat:'Fruit Soda', ja:'フルーツソーダ',
    items:[
      {name:'FS Strawberry', p:129},{name:'FS Lychee',     p:129},
      {name:'FS Blueberry',  p:129},{name:'FS Lemon',      p:129},
    ]
  },
  {
    cat:'Pastries & Food', ja:'ペストリー',
    items:[
      {name:'Cookies',                        p:35},{name:'Ensaymada Small',               p:45},
      {name:'Ensaymada',                     p:90},{name:'Chicken Sandwich',              p:45},
      {name:'Croissant',                     p:110},{name:'Choco Banana',                  p:129},
      {name:'Banana Caramel Croffles',       p:139},{name:'Strawberry Cream Croffles',     p:119},
      {name:'S\'mores Croffles',             p:139},{name:'Choco Oreo Croffles',           p:139},
      {name:'Chocolate Strawberry Cream Croffles', p:129},{name:'Biscoff Croffles',              p:149},
    ]
  },
];

async function loadMenuFromServer(){
  try {
    const res = await fetch('/api/menu');
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    MENU = Array.isArray(data.menu) ? data.menu : MENU_FALLBACK;
  } catch(e) {
    console.warn('Could not load menu from server, using fallback:', e);
    MENU = MENU_FALLBACK;
  }
  renderMenu();
}

function renderMenu(){
  const tabsWrap = document.getElementById('menu-tabs-wrap');
  const grid     = document.getElementById('menu-grid');
  if(!tabsWrap || !grid) return;

  // Filter out categories with no items (avoids empty tabs)
  const displayMenu = MENU.filter(s => s.items && s.items.length > 0);

  if(displayMenu.length === 0){
    tabsWrap.innerHTML = '';
    grid.innerHTML = '<div class="text-paper/30 text-sm py-8 text-center">Menu coming soon.</div>';
    return;
  }

  // ── Tab nav (goes ABOVE the gold divider) ──────────────
  tabsWrap.innerHTML = `
  <div id="menu-tabs" role="tablist" aria-label="Menu categories" class="flex items-end gap-0 border-b border-paper/15 overflow-x-auto no-scrollbar mb-0">
    ${displayMenu.map((s,i)=>`
      <button data-tab="${i}" role="tab" id="tab-${i}" aria-selected="${i===0}" aria-controls="panel-${i}" tabindex="${i===0?0:-1}" class="menu-tab group relative flex flex-col items-start gap-1 px-6 py-4 cursor-pointer shrink-0" style="background:none;border:none;outline:none">
        <span class="tab-jp font-jp text-[9px] tracking-[.25em] transition-colors duration-300 ${i===0?'text-gold':'text-paper/20'}" lang="ja">${escHtml(s.ja)}</span>
        <span class="tab-label font-display text-[15px] font-light transition-colors duration-300 ${i===0?'text-paper':'text-paper/35'}">${escHtml(s.cat)}</span>
        <span class="tab-line absolute bottom-0 left-0 right-0 h-[1.5px] transition-all duration-300 ${i===0?'opacity-100':'opacity-0'}" style="background:${i===0?'#B8935A':'transparent'}"></span>
      </button>`).join('')}
  </div>`;

  // ── Panels (go below divider) ─────────────────────────
  grid.innerHTML = displayMenu.map((s,i)=>`
    <div id="panel-${i}" role="tabpanel" aria-labelledby="tab-${i}" tabindex="0" class="menu-panel ${i!==0?'hidden':''}">
      <div class="grid sm:grid-cols-2 gap-x-14 gap-y-0">
        ${s.items.map(it=>`
          <div class="menu-item flex items-center justify-between gap-6 py-3.5 border-b border-paper/8">
            <span class="font-sans text-[13px] font-light text-paper/75 leading-snug">${escHtml(it.name)}</span>
            <span class="font-display text-[17px] font-light text-gold shrink-0 tabular-nums">&#8369;${it.price ?? it.p}</span>
          </div>`).join('')}
      </div>
    </div>`).join('');

  // ── Tab switching with animation ────────────────────────
  let currentIdx = 0;
  let switching  = false;

  function switchTab(idx){
    if(idx===currentIdx || switching) return;
    switching = true;
    setTimeout(()=>{ switching = false; }, 1200);   // never get stuck if an animation event is missed

    // Update tab indicators
    document.querySelectorAll('.menu-tab').forEach((b,i)=>{
      const active = i===idx;
      b.setAttribute('aria-selected', String(active)); b.tabIndex = active ? 0 : -1;
      const jp     = b.querySelector('.tab-jp');
      const label  = b.querySelector('.tab-label');
      const line   = b.querySelector('.tab-line');
      if(jp)    jp.style.color    = active?'#B8935A':'rgba(244,239,230,0.5)';
      if(label) label.style.color = active?'#F4EFE6':'rgba(244,239,230,0.6)';
      if(line){ line.style.background=active?'#B8935A':'transparent'; line.style.opacity=active?'1':'0'; }
    });

    // Fade out current panel
    const outPanel = document.getElementById('panel-'+currentIdx);
    if(outPanel){
      outPanel.classList.remove('fade-in');
      outPanel.classList.add('fade-out');
      outPanel.addEventListener('animationend', ()=>{
        outPanel.classList.add('hidden');
        outPanel.classList.remove('fade-out');

        // Fade in new panel
        const inPanel = document.getElementById('panel-'+idx);
        if(inPanel){
          inPanel.classList.remove('hidden');
          // force reflow so animation triggers fresh
          void inPanel.offsetWidth;
          inPanel.classList.add('fade-in');
          inPanel.addEventListener('animationend', ()=>{
            switching = false;
          }, {once:true});
        }
        currentIdx = idx;
      }, {once:true});
    } else {
      switching = false;
    }
  }

  const tabBtns = [...document.querySelectorAll('.menu-tab')];
  tabBtns.forEach((btn,i)=>{
    btn.addEventListener('click',()=>switchTab(parseInt(btn.dataset.tab)));
    btn.addEventListener('keydown',e=>{
      const n = e.key==='ArrowRight' ? (i+1)%tabBtns.length
              : e.key==='ArrowLeft'  ? (i-1+tabBtns.length)%tabBtns.length
              : e.key==='Home' ? 0 : e.key==='End' ? tabBtns.length-1 : null;
      if(n===null) return;
      e.preventDefault(); tabBtns[n].focus(); switchTab(n);
    });
  });

  // Trigger fade-in on first panel immediately
  const firstPanel = document.getElementById('panel-0');
  if(firstPanel){ void firstPanel.offsetWidth; firstPanel.classList.add('fade-in'); }

  // Menu height changed — keep scroll triggers honest
}

/* ── Scroll reveal ─────────────────────────────────── */
function initReveal(){
  document.querySelectorAll('.reveal,.reveal-l,.reveal-r').forEach(el => el.classList.add('show'));
}

/* ── Nav stick ─────────────────────────────────────── */
function initNav(){
  const nav=document.getElementById('nav');
  const lnks=document.querySelectorAll('.nav-lnk');
  const logo=document.getElementById('logo-text');
  const cta=document.getElementById('nav-cta');
  const hamLines=document.querySelectorAll('.ham-line');

  let navStuck = null;
  function setNavMode(stuck){
    if(stuck === navStuck) return;      // 'scroll' fires constantly; only touch the DOM when the state flips
    navStuck = stuck;
    nav.classList.toggle('stuck',stuck);
    // Links
    lnks.forEach(l=>{
      l.style.color=stuck?'rgba(24,23,20,0.68)':'rgba(244,239,230,0.75)';
    });
    // Hover handled inline via mouseover
    lnks.forEach(l=>{
      l.onmouseenter=()=>{ l.style.color=stuck?'#181714':'#F4EFE6'; };
      l.onmouseleave=()=>{ l.style.color=stuck?'rgba(24,23,20,0.68)':'rgba(244,239,230,0.75)'; };
    });
    // Logo
    if(logo) logo.style.color=stuck?'#181714':'#F4EFE6';
    // CTA button
    if(cta){
      cta.style.borderColor=stuck?'rgba(24,23,20,0.3)':'rgba(244,239,230,0.35)';
      cta.style.color=stuck?'#181714':'#F4EFE6';
      cta.style.background='transparent';
      cta.onmouseenter=()=>{
        cta.style.background=stuck?'#181714':'rgba(244,239,230,0.1)';
        cta.style.color=stuck?'#F4EFE6':'#F4EFE6';
      };
      cta.onmouseleave=()=>{
        cta.style.background='transparent';
        cta.style.color=stuck?'#181714':'#F4EFE6';
      };
    }
    // Hamburger lines
    hamLines.forEach(l=>{ l.style.background=stuck?'#181714':'#F4EFE6'; });
  }

  setNavMode(false);
  window.addEventListener('scroll',()=>setNavMode(window.scrollY>70),{passive:true});
}

/* ── Active nav ────────────────────────────────────── */
function initActiveNav(){
  const secs=document.querySelectorAll('section[id]');
  const lnks=document.querySelectorAll('.nav-lnk');
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        const stuck=window.scrollY>70;
        lnks.forEach(l=>{
          const active=l.getAttribute('href')==='#'+e.target.id;
          if(active) l.setAttribute('aria-current','true'); else l.removeAttribute('aria-current');
          if(active){
            l.style.color=stuck?'#4D6B48':'#B8935A';
            l.style.fontWeight='500';
          } else {
            l.style.color=stuck?'rgba(24,23,20,0.68)':'rgba(244,239,230,0.75)';
            l.style.fontWeight='';
          }
        });
      }
    });
  },{rootMargin:'-35% 0px -60% 0px'});
  secs.forEach(s=>obs.observe(s));
}

/* ── Mobile drawer ─────────────────────────────────── */
function initDrawer(){
  const btn=document.getElementById('menu-btn');
  const drawer=document.getElementById('drawer');
  const overlay=document.getElementById('overlay');
  const close=document.getElementById('close-btn');
  const h1=document.getElementById('h1');
  const h2=document.getElementById('h2');
  const h3=document.getElementById('h3');
  if(!btn || !drawer) return;
  let lastFocus=null;

  const open=()=>{
    lastFocus=document.activeElement;
    drawer.classList.add('open');
    drawer.inert = false;
    overlay.classList.add('open');
    btn.setAttribute('aria-expanded','true');
    document.body.style.overflow='hidden';
    if(h1){h1.style.transform='rotate(45deg) translate(4px,4px)'}
    if(h2){h2.style.opacity='0'}
    if(h3){h3.style.transform='rotate(-45deg) translate(4px,-4px)';h3.style.width='22px'}
    setTimeout(()=>close&&close.focus(),60);
  };
  const shut=(restore=true)=>{
    drawer.classList.remove('open');
    drawer.inert = true;
    overlay.classList.remove('open');
    btn.setAttribute('aria-expanded','false');
    document.body.style.overflow='';
    if(h1){h1.style.transform=''}
    if(h2){h2.style.opacity=''}
    if(h3){h3.style.transform='';h3.style.width=''}
    if(restore && lastFocus && lastFocus.focus) lastFocus.focus();
  };

  btn.addEventListener('click',open);
  close&&close.addEventListener('click',()=>shut());
  overlay&&overlay.addEventListener('click',()=>shut());
  document.querySelectorAll('.mob-lnk').forEach(l=>l.addEventListener('click',()=>shut(false)));
  document.addEventListener('keydown',e=>{
    if(!drawer.classList.contains('open')) return;
    if(e.key==='Escape'){ shut(); return; }
    if(e.key!=='Tab') return;
    const f=[...drawer.querySelectorAll('a[href],button:not([disabled])')];
    if(!f.length) return;
    const first=f[0], last=f[f.length-1];
    if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
  });
}

/* ── Native smooth scrolling ───────────────────────── */
function initScroll(){
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      const href = a.getAttribute('href');
      if(!href || href === '#') return;
      const t = document.querySelector(href);
      if(!t) return;
      e.preventDefault();
      t.scrollIntoView({behavior:'smooth',block:'start'});
    });
  });
}

/* ── About photo loader — fetches from API ─────────────── */
async function loadAboutPhoto(){
  let photo = null;
  try {
    const res = await fetch('/api/about/photo');
    const data = await res.json();
    photo = data.photo;
  } catch(e) {
    console.warn('Could not load about photo:', e);
    return;
  }
  if(!photo || !photo.url) return;
  const wrap = document.getElementById('about-photo-wrap');
  const svg  = document.getElementById('about-photo-svg');
  if(!wrap) return;
  // Hide placeholder SVG
  if(svg) svg.style.display = 'none';
  // Insert real image
  const existing = wrap.querySelector('.about-real-img');
  if(existing){ existing.src = photo.url; return; }
  wrap.insertAdjacentHTML('beforeend', responsiveImageMarkup(photo.url, 'Interior of Erlbrew Cafe in Kawit, Cavite', 'about-real-img', 800, 1000, '(max-width: 700px) 90vw, 40vw'));
}

/* ── Hours loader — fetches from API ───────────────────── */
async function loadHours(){
  const container = document.getElementById('hours-container');
  if(!container) return;
  const fallback = () => {
    container.innerHTML = '<div class="hr-row"><span class="text-ink-40 font-sans font-light">Monday – Sunday</span><span class="text-ink font-sans font-medium">8:00 AM – 9:00 PM</span></div>';
  };
  let hours = [];
  try {
    const res = await fetch('/api/hours');
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    hours = data.hours || [];
  } catch(e) {
    console.warn('Could not load hours:', e);
    fallback(); return;
  }
  if(!hours.length){ fallback(); return; }
  container.innerHTML = hours.map(h => {
    const cls = h.is_highlighted
      ? 'text-rust font-sans font-light'
      : 'text-ink-40 font-sans font-light';
    const valCls = h.is_highlighted
      ? 'text-ink-40 font-sans text-xs'
      : 'text-ink font-sans font-medium';
    return `<div class="hr-row"><span class="${cls}">${escHtml(h.day_label)}</span><span class="${valCls}">${escHtml(h.hours_text)}</span></div>`;
  }).join('');
}
// escapes quotes too — it is used inside HTML attributes (alt="…") as well as text
function escHtml(s){ return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
// only plain http(s) / site-relative URLs may reach an src attribute
function safeUrl(u){ u = String(u ?? '').trim(); return (/^(https?:\/\/|\/(?!\/))/i.test(u)) ? escHtml(u) : ''; }
function responsiveImageMarkup(url, alt, className, width, height, sizes){
  const original = safeUrl(url);
  if(!original) return '';
  const pathname = String(url).split(/[?#]/, 1)[0];
  const match = pathname.match(/^(\/uploads\/.+)\.(jpe?g|png)$/i);
  const classAttr = className ? ` class="${escHtml(className)}"` : '';
  const dimensions = ` width="${width}" height="${height}"`;
  const imageAttrs = ` alt="${escHtml(alt)}"${dimensions} loading="lazy" decoding="async"${classAttr}`;
  if(!match) return `<img src="${original}"${imageAttrs}>`;
  const stem = match[1];
  const srcset = [480, 960].map(size => `${stem}-${size}.webp ${size}w`).join(', ');
  const avif = [480, 960].map(size => `${stem}-${size}.avif ${size}w`).join(', ');
  return `<picture><source type="image/avif" srcset="${avif}" sizes="${sizes}"><source type="image/webp" srcset="${srcset}" sizes="${sizes}"><img src="${stem}.webp" srcset="${srcset}" sizes="${sizes}" data-fallback-src="${original}" onerror="if(this.dataset.fallbackSrc){this.onerror=null;this.removeAttribute('srcset');this.closest('picture').querySelectorAll('source').forEach(source=>source.remove());this.src=this.dataset.fallbackSrc}"${imageAttrs}></picture>`;
}

/* ── Gallery loader — fetches from API ────────────────── */
async function loadGalleryPhotos(){
  let photos = {};
  try {
    const res = await fetch('/api/gallery');
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    photos = data.photos || {};
  } catch(e) {
    console.warn('Could not load gallery photos:', e);
    return;
  }

  for(let i=0;i<5;i++){
    const photo = photos[i];
    if(!photo || !photo.url) continue;
    const inner = document.getElementById('gal-inner-'+i);
    if(!inner) continue;
    // Remove placeholder SVG
    const ph = inner.querySelector('.gal-placeholder');
    if(ph) ph.remove();
    // Insert real image
    const existing = inner.querySelector('.gal-real-img');
    const slot = inner.closest('.gal-img');
    const caption = slot?.dataset.caption || 'Gallery photo ' + (i + 1);
    const alt = (typeof photo.alt === 'string' && photo.alt.trim()) || slot?.dataset.alt || (caption + ' at Erlbrew Cafe');
    const markup = responsiveImageMarkup(photo.url, alt, 'gal-real-img', 800, 600, '(max-width: 700px) 90vw, 30vw');
    if(existing){ existing.closest('picture').outerHTML = markup; continue; }
    inner.insertAdjacentHTML('beforeend', markup);
  }
}

/* ── Events form ────────────────────────────────────── */
(function initEventsForm(){
  const form = document.getElementById('ev-form');
  if(!form) return;
  const banner  = document.getElementById('ev-banner');
  const success = document.getElementById('ev-success');
  const btn     = document.getElementById('ev-submit');
  const btnLabel = document.getElementById('ev-submit-label') || btn;
  const dateEl  = document.getElementById('ev-date');
  if(dateEl) dateEl.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const fields = {
    name:    { el: document.getElementById('ev-name'),    test: v => v.trim().length > 1,                          msg: 'Please tell us your name.' },
    email:   { el: document.getElementById('ev-email'),   test: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: 'Please enter a valid email address.' },
    message: { el: document.getElementById('ev-message'), test: v => v.trim().length >= 3,                          msg: 'A few details about your event help us reply faster.' },
  };
  const setErr = (k, msg) => {
    const el = fields[k].el, p = document.getElementById(el.id + '-err');
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    el.classList.toggle('error', !!msg);
    if(p){ p.textContent = msg || ''; p.classList.toggle('show', !!msg); }
  };
  Object.keys(fields).forEach(k => fields[k].el.addEventListener('input', () => {
    if(fields[k].el.getAttribute('aria-invalid') === 'true' && fields[k].test(fields[k].el.value)) setErr(k, '');
  }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    banner.classList.remove('show'); banner.textContent = '';
    let first = null;
    for(const k in fields){
      const ok = fields[k].test(fields[k].el.value);
      setErr(k, ok ? '' : fields[k].msg);
      if(!ok && !first) first = fields[k].el;
    }
    if(first){ first.focus(); return; }
    if(btn.disabled) return;

    btnLabel.textContent = 'Sending…';
    btn.disabled = true;
    try {
      const res = await fetch('/api/events/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fields.name.el.value.trim(),
          email: fields.email.el.value.trim(),
          event_type: (form.querySelector('input[name="event_type"]:checked') || {}).value || '',
          event_date: dateEl.value || null,
          message: fields.message.el.value.trim(),
        }),
      });
      let data = null;
      try { data = await res.json(); } catch(_) {}
      if(!res.ok || !data || !data.success) throw new Error((data && data.message) || 'We could not send your inquiry just now.');
      form.style.display = 'none';
      success.classList.add('show');
      success.focus();
    } catch(err) {
      banner.textContent = ((err && err.message) || 'Something went wrong.') + ' You can also message us on Instagram @erlbrewcafe.';
      banner.classList.add('show');
    } finally {
      btnLabel.textContent = 'Send Inquiry';
      btn.disabled = false;
    }
  });
})();

/* ── Custom date picker (branded calendar for the event form) ── */
(function initDatePicker(){
  const wrap = document.querySelector('.ev-date-wrap');
  if(!wrap) return;
  const native = document.getElementById('ev-date');
  const display = document.getElementById('ev-date-display');
  const text   = document.getElementById('ev-date-text');
  const cal    = document.getElementById('ev-cal');
  const titleEl = document.getElementById('ev-cal-title');
  const daysEl  = document.getElementById('ev-cal-days');
  if(!native || !display || !cal || !daysEl) return;

  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const pad = n => String(n).padStart(2,'0');
  const fmt = d => d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate());
  const sameDay = (a,b) => a && b && a.getTime() === b.getTime();
  let view = null;   // {y, m} month shown in the panel
  let hideT = null;

  function minDate(){
    if(!native.min) return null;
    const p = native.min.split('-').map(Number);
    return new Date(p[0], p[1]-1, p[2]);
  }

  function render(){
    const y = view.y, m = view.m;
    titleEl.textContent = MONTHS[m] + ' ' + y;
    daysEl.innerHTML = '';
    const start = new Date(y, m, 1).getDay();
    const daysIn = new Date(y, m+1, 0).getDate();
    const daysInPrev = new Date(y, m, 0).getDate();
    const today = new Date(); today.setHours(0,0,0,0);
    const min = minDate();
    const sel = native.value ? native.value.split('-').map(Number) : null;
    const selDate = sel ? new Date(sel[0], sel[1]-1, sel[2]) : null;
    const total = Math.ceil((start + daysIn) / 7) * 7;
    for(let i = 0; i < total; i++){
      const n = i - start + 1;
      const d = n < 1 ? new Date(y, m-1, daysInPrev + n)
              : n > daysIn ? new Date(y, m+1, n - daysIn)
              : new Date(y, m, n);
      const out = n < 1 || n > daysIn;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ev-cal-day' + (out ? ' out' : '') + (sameDay(d, selDate) ? ' sel' : '') + (sameDay(d, today) ? ' today' : '');
      b.textContent = d.getDate();
      b.disabled = out || (min && d < min);
      b.setAttribute('aria-label', d.toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric', year:'numeric'}));
      if(sameDay(d, selDate)) b.setAttribute('aria-current', 'date');
      if(!b.disabled) b.addEventListener('click', () => pick(fmt(d)));
      daysEl.appendChild(b);
    }
  }

  function pick(ds){
    native.value = ds;
    syncText();
    close();
  }

  function syncText(){
    if(native.value){
      const p = native.value.split('-').map(Number);
      const dt = new Date(p[0], p[1]-1, p[2]);
      text.textContent = dt.toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric', year:'numeric'});
      text.classList.remove('ev-date-placeholder');
      display.classList.add('filled');
    } else {
      text.textContent = 'Select a date';
      text.classList.add('ev-date-placeholder');
      display.classList.remove('filled');
    }
  }

  function open(){
    if(hideT){ clearTimeout(hideT); hideT = null; }
    const sel = native.value ? native.value.split('-').map(Number) : null;
    const now = new Date();
    view = sel ? {y: sel[0], m: sel[1]-1} : {y: now.getFullYear(), m: now.getMonth()};
    cal.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => cal.classList.add('open')));
    display.setAttribute('aria-expanded', 'true');
    render();
  }

  function close(){
    cal.classList.remove('open');
    display.setAttribute('aria-expanded', 'false');
    hideT = setTimeout(() => { cal.hidden = true; hideT = null; }, 200);
  }

  display.addEventListener('click', () => { if(cal.hidden) open(); else close(); });
  document.getElementById('ev-cal-prev').addEventListener('click', () => { view.m--; if(view.m < 0){ view.m = 11; view.y--; } render(); });
  document.getElementById('ev-cal-next').addEventListener('click', () => { view.m++; if(view.m > 11){ view.m = 0; view.y++; } render(); });
  document.getElementById('ev-cal-clear').addEventListener('click', () => { native.value = ''; syncText(); close(); });
  document.getElementById('ev-cal-today').addEventListener('click', () => { pick(fmt(new Date())); });

  // close on outside click / Escape
  document.addEventListener('click', (e) => {
    if(cal.hidden || wrap.contains(e.target)) return;
    close();
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && !cal.hidden){ close(); display.focus(); }
  });

  // arrow-key navigation between enabled day buttons
  daysEl.addEventListener('keydown', (e) => {
    const k = e.key;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)) return;
    const btns = [...daysEl.querySelectorAll('button:not(:disabled)')];
    const i = btns.indexOf(document.activeElement);
    if(i < 0) return;
    e.preventDefault();
    const delta = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : k === 'ArrowUp' ? -7 : 7;
    const j = Math.min(btns.length - 1, Math.max(0, i + delta));
    btns[j].focus();
  });

  syncText();
})();

/* ── Load seasonal items ───────────────────────────── */
async function loadSeasonal(limit = 3){
  try {
    const res = await fetch('/api/recommendations?limit=' + encodeURIComponent(limit));
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const container = document.getElementById('seasonal-container');
    if(!container) return;
    const items = data.recommendations || [];
    if(items.length === 0){
      document.getElementById('seasonal')?.setAttribute('hidden', '');   // nothing seasonal → no empty section
      return;
    }

    // ── Single item: full-bleed editorial spotlight ──────────────
    if(items.length === 1){
      const it = items[0];
      container.innerHTML = `
        <div class="seasonal-spotlight">
          <div class="sp-media">
            <span class="sp-corner tl"></span>
            <span class="sp-corner tr"></span>
            ${safeUrl(it.image_url)
              ? responsiveImageMarkup(it.image_url, it.name + ' — seasonal item at Erlbrew Cafe', '', 800, 1000, '(max-width: 700px) 90vw, 40vw')
              : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:48px">🍰</div>`}
            <span class="sp-sweep"></span>
          </div>
          <div class="sp-content">
            <div class="sp-eyebrow sp-line"><span class="dot"></span><span>Seasonal pick</span></div>
            <h3 class="sp-title sp-line d1">${escHtml(it.name)}</h3>
            <div class="sp-rule sp-line d1"></div>
            <p class="sp-desc sp-line d2">${escHtml(it.description || '')}</p>
            <div class="sp-footer sp-line d3">
              ${it.price != null ? `<span class="sp-price">&#8369;${it.price}<sup>Limited time</sup></span>` : '<span></span>'}
              <a href="#menu" class="sp-cta">
                See it on the menu
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </a>
            </div>
          </div>
        </div>`;
      initSpotlightTilt();
      initSpotlightReveal();
      return;
    }

    // ── 2–3 items: evenly-filled card grid ────────────────────────
    container.style.display = 'grid';
    container.style.gap = '1.75rem';
    container.className = 'reveal grid seasonal-grid-even';
    container.style.setProperty('--sc', items.length);
    container.style.setProperty('--sc-tablet', Math.min(items.length, 2));

    container.innerHTML = items.map(it => `\
      <article class="seasonal-card">\
        <div class="seasonal-img">\
          <span class="seasonal-badge">Seasonal</span>\
          ${it.price != null ? `<span class="seasonal-price-tag">₱${it.price}</span>` : ''}\
          ${safeUrl(it.image_url) ? responsiveImageMarkup(it.image_url, it.name + ' — seasonal item at Erlbrew Cafe', '', 800, 600, '(max-width: 700px) 90vw, 30vw') : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:34px">🍰</div>`}\
        </div>\
        <div class="seasonal-body">\
          <h3 class="seasonal-title">${escHtml(it.name)}</h3>\
          <div class="seasonal-desc">${escHtml(it.description || '')}</div>\
        </div>\
      </article>\
    `).join('');
  } catch (e){
    console.warn('Could not load seasonal items', e);
    document.getElementById('seasonal')?.setAttribute('hidden', '');   // don't leave "Loading…" on screen
  }
}

/* ══════════════════════════════════════════════════════════
   CINEMATIC LAYER — JS
   ══════════════════════════════════════════════════════════ */

/* ── Scroll progress bar ───────────────────────────── */
function initScrollProgress(){
  const bar = document.getElementById('scroll-progress');
  if(!bar) return;
  let pending = false;
  const update = () => {
    if(pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
    const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const progress = max > 0 ? h.scrollTop / max : 0;
      bar.style.transform = `scaleX(${progress})`;
    });
  };
  update();
  window.addEventListener('scroll', update, { passive:true });
  window.addEventListener('resize', update);
}

/* ── Cursor: a precise dot that tracks the pointer with no lag ── */
function initCursor(){
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const dot = document.getElementById('cur-dot');
  if(!dot) return;
  document.documentElement.classList.add('has-cursor');
  let seen = false, pending = false, x = 0, y = 0;
  window.addEventListener('mousemove', e => {
    x = e.clientX;
    y = e.clientY;
    if(!seen){ seen = true; dot.style.opacity = '1'; }
    if(pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      dot.style.setProperty('--cursor-x', `${x}px`);
      dot.style.setProperty('--cursor-y', `${y}px`);
    });
  }, { passive:true });
  const grow = 'a, button, [role="button"], .menu-tab, .gal-img, .seasonal-card, label';
  document.addEventListener('mouseover', e => {
    dot.classList.toggle('big', !!e.target.closest(grow));
    dot.classList.toggle('hide', !!e.target.closest('input, textarea, select'));
  });
  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; seen = false; });
}

/* ── Hero pointer parallax ────────────────────────── */
function initHeroParallax(){
  const hero = document.getElementById('hero');
  if(!hero) return;
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = Array.from(hero.querySelectorAll('.parallax-el'));
  let pending = false, x = 0, y = 0;
  const apply = () => {
    pending = false;
    const bounds = hero.getBoundingClientRect();
    const mx = (x - bounds.left) / bounds.width - .5;
    const my = (y - bounds.top) / bounds.height - .5;
    els.forEach(el => {
      const depth = Number(el.dataset.depth || 10);
      el.style.transform = `translate3d(${(mx * depth).toFixed(2)}px,${(my * depth).toFixed(2)}px,0)`;
    });
  };
  hero.addEventListener('mousemove', e => {
    x = e.clientX;
    y = e.clientY;
    if(!pending){ pending = true; requestAnimationFrame(apply); }
  }, { passive:true });
  hero.addEventListener('mouseleave', () => {
    els.forEach(el => { el.style.transform = ''; });
  });
}

/* ── Seasonal spotlight entrance (stagger reveal on scroll) ── */
function initSpotlightReveal(){
  const el = document.querySelector('.seasonal-spotlight');
  if(!el) return;
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{ if(e.isIntersecting){ el.classList.add('sp-show'); obs.unobserve(e.target); } });
  }, { threshold:.25 });
  obs.observe(el);
}

/* ── Seasonal spotlight tilt ── */
function initSpotlightTilt(){
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const media = document.querySelector('.sp-media');
  const img = media?.querySelector('img');
  if(!media || !img) return;
  media.style.perspective = '900px';
  let pend = false, ex = 0, ey = 0;
  media.addEventListener('mousemove', e => {
    ex = e.clientX; ey = e.clientY;
    if(pend) return; pend = true;
    requestAnimationFrame(() => {
      pend = false;
      const r = media.getBoundingClientRect();
      const px = (ex - r.left) / r.width - 0.5;
      const py = (ey - r.top) / r.height - 0.5;
      img.style.transform = `scale(1.09) rotateX(${-py*4}deg) rotateY(${px*6}deg)`;
    });
  }, { passive:true });
  media.addEventListener('mouseleave', () => { img.style.transform = ''; });
}

/* ── Mask-reveal headings (cinematic unveil on scroll) ── */
function initMaskReveal(){
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('show'); obs.unobserve(e.target); } });
  }, { threshold:.2, rootMargin:'0px 0px -10% 0px' });
  document.querySelectorAll('.mask-reveal').forEach(el=>obs.observe(el));
}

/* ── Menu tab sliding underline ── */
function initTabIndicator(){
  const wrap = document.getElementById('menu-tabs');
  if(!wrap) return;
  let ind = document.getElementById('tab-indicator');
  if(!ind){
    ind = document.createElement('div');
    ind.id = 'tab-indicator';
    wrap.appendChild(ind);
  }
  const place = (btn) => {
    if(!btn) return;
    ind.style.transform = `translateX(${btn.offsetLeft}px) scaleX(${btn.offsetWidth})`;
  };
  const active = wrap.querySelector('.menu-tab .tab-label.text-paper')?.closest('.menu-tab') || wrap.querySelector('.menu-tab');
  requestAnimationFrame(() => place(active));

  wrap.querySelectorAll('.menu-tab').forEach(btn=>{
    btn.addEventListener('click', () => place(btn));
  });
  window.addEventListener('resize', () => place(wrap.querySelector('.menu-tab .tab-label.text-paper')?.closest('.menu-tab') || active));
}

/* ── Gallery lightbox ── */
function initLightbox(){
  const lb = document.getElementById('lightbox');
  const content = document.getElementById('lb-content');
  const cap = document.getElementById('lb-cap');
  const closeBtn = document.getElementById('lb-close');
  if(!lb || !content) return;
  let lastFocus = null;

  const open = (slot) => {
    const inner = slot.querySelector('.gal-img-inner');
    const img = inner?.querySelector('.gal-real-img');
    content.innerHTML = '';
    if(img){
      const clone = document.createElement('img');
      clone.src = img.src;
      clone.alt = img.alt;
      clone.setAttribute('width', img.getAttribute('width') || '800');
      clone.setAttribute('height', img.getAttribute('height') || '600');
      content.appendChild(clone);
    } else {
      const div = document.createElement('div');
      div.className = 'lb-fallback';
      div.style.cssText = 'aspect-ratio:4/3;background:#2a2620;display:flex;align-items:center;justify-content:center;color:rgba(244,239,230,.55);font-family:Inter,sans-serif;font-size:11px;letter-spacing:.2em;text-transform:uppercase;';
      div.textContent = slot.dataset.caption || 'Photo coming soon';
      content.appendChild(div);
    }
    cap.textContent = slot.dataset.caption || '';
    lastFocus = document.activeElement;
    lb.inert = false;
    lb.classList.add('open');
    lb.setAttribute('aria-label', (slot.dataset.caption || 'Gallery') + ' photo');
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeBtn && closeBtn.focus(), 50);
  };
  const close = () => {
    if(!lb.classList.contains('open')) return;
    lb.classList.remove('open');
    lb.inert = true;
    document.body.style.overflow = '';
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  };

  document.querySelectorAll('.gal-open').forEach(button=>{
    button.addEventListener('click', () => {
      const slot = button.closest('.gal-img');
      if(slot) open(slot);
    });
  });
  closeBtn?.addEventListener('click', close);
  lb.addEventListener('click', e => { if(e.target === lb) close(); });
  lb.addEventListener('keydown', e => { if(e.key === 'Tab'){ e.preventDefault(); closeBtn && closeBtn.focus(); } });   // the close button is the only control
  document.addEventListener('keydown', e => { if(e.key === 'Escape') close(); });
}

/* ── Magnetic buttons ── */
function initMagneticButtons(){
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('.btn-dark, .btn-ghost, .btn-outline-dark').forEach(btn=>{
    let pend = false, ex = 0, ey = 0;
    btn.addEventListener('mousemove', e=>{
      ex = e.clientX; ey = e.clientY;
      if(pend) return; pend = true;
      requestAnimationFrame(()=>{
        pend = false;
        const r = btn.getBoundingClientRect();
        const x = (ex - r.left - r.width/2) * 0.25;
        const y = (ey - r.top - r.height/2) * 0.35;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
    }, { passive:true });
    btn.addEventListener('mouseleave', ()=>{ btn.style.transform = 'translate(0,0)'; });
  });
}

/* ── Map: load the Google embed only when the visitor has arrived and stopped scrolling ── */
function initMap(){
  const wrap = document.getElementById('map-wrap');
  if(!wrap) return;
  const facade = document.getElementById('map-facade');
  const load = () => {
    if(wrap.dataset.loaded) return;
    wrap.dataset.loaded = '1';
    const f = document.createElement('iframe');
    f.className = 'map-frame';
    f.src = wrap.dataset.src;
    f.title = 'Erlbrew Cafe on Google Maps';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.style.opacity = '0';
    f.addEventListener('load', () => {
      f.style.transition = 'opacity .45s ease'; f.style.opacity = '1';
      setTimeout(() => facade && facade.remove(), 500);
    });
    wrap.appendChild(f);
  };
  facade && facade.addEventListener('click', () => { load(); wrap.classList.add('is-active'); });

  // click/tap the map to interact; leaving it (or tapping elsewhere) hands the wheel / swipe back to the page
  wrap.addEventListener('click', () => { if(wrap.dataset.loaded) wrap.classList.add('is-active'); });
  wrap.addEventListener('mouseleave', () => wrap.classList.remove('is-active'));
  document.addEventListener('pointerdown', e => { if(!wrap.contains(e.target)) wrap.classList.remove('is-active'); }, { passive:true });

  // auto-load: map at least half in view AND no scrolling for 2s (never on data-saver connections).
  // The Google embed keeps running once loaded and costs ~14 points of dropped frames on every
  // scroll past it, so only load it when the visitor has genuinely stopped to read this section —
  // not during a casual pause mid-scroll. The facade button stays as the instant path.
  if(!('IntersectionObserver' in window) || (navigator.connection && navigator.connection.saveData)) return;
  let inView = false, idleT = 0, armPending = false;
  const arm = () => {
    // one timer update per frame at most — a raw scroll handler churns timers on every event
    if(armPending) return;
    armPending = true;
    requestAnimationFrame(() => {
      armPending = false;
      if(wrap.dataset.loaded){ window.removeEventListener('scroll', arm); return; }
      clearTimeout(idleT);
      if(inView) idleT = setTimeout(load, 2000);
    });
  };
  new IntersectionObserver(es => { inView = es[0].intersectionRatio >= .5; arm(); }, { threshold:[0, .5] }).observe(wrap);
  window.addEventListener('scroll', arm, { passive:true });
}

/* ── Pause endless CSS loops while their section is off-screen ── */
function initOffscreenPause(){
  if(!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-offscreen', !e.isIntersecting)), { rootMargin: '120px 0px' });
  document.querySelectorAll('#seasonal').forEach(el => io.observe(el));
}

/* ── Cookie consent ─────────────────────────────── */
const CK_KEY = 'erlbrew_cookie_consent';

function ckRead(){ try{ return localStorage.getItem(CK_KEY); }catch(e){ return null; } }
function ckWrite(v){ try{ localStorage.setItem(CK_KEY, v); }catch(e){} }

function showCookieBar(force){
  const bar = document.getElementById('cookie-bar');
  if(!bar) return;
  if(!force && ckRead()) return;          // already answered — stay quiet
  bar.hidden = false;
  bar.inert = false;
  setTimeout(()=>bar.classList.add('show'), force ? 60 : 300);
}

function hideCookieBar(){
  const bar = document.getElementById('cookie-bar');
  if(!bar) return;
  bar.inert = true;
  bar.classList.remove('show');
  setTimeout(()=>{ bar.hidden = true; }, 600);
}

function setConsent(value){ ckWrite(value); hideCookieBar(); }

function initCookieBar(){
  const accept    = document.getElementById('ck-accept');
  const essential = document.getElementById('ck-essential');
  if(accept)    accept.addEventListener('click', ()=>setConsent('accepted'));
  if(essential) essential.addEventListener('click', ()=>setConsent('essential'));
  document.querySelectorAll('[data-cookie-settings]').forEach(btn=>{
    btn.addEventListener('click', ()=>showCookieBar(true));
  });
  showCookieBar(false);
}

/* ── Init ──────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded',()=>{
  initReveal();
  initNav();
  initActiveNav();
  initDrawer();
  initCookieBar();
  initScroll();
  initScrollProgress();
  initCursor();
  initHeroParallax();
  initMaskReveal();
  initLightbox();
  initMap();
  initMagneticButtons();
  initOffscreenPause();
  // Load all data from API
  loadMenuFromServer();
  loadAboutPhoto();
  loadGalleryPhotos();
  loadHours();
  // Load visible seasonal feature
  loadSeasonal();
});

let heroSceneScheduled = false;
function heroSceneUnavailable(){
  window.__hero3dReady = true;
  window.dispatchEvent(new Event('hero3d:failed'));
}
/* Software renderers (SwiftShader, llvmpipe, basic display adapters) cannot
   draw this scene at a usable frame rate. Keep the matching poster instead of
   downloading and running three.js on the CPU. */
function hasHardwareWebGL(){
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if(!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || '') : '';
    const lose = gl.getExtension('WEBGL_lose_context');
    if(lose) lose.loseContext();
    return !/swiftshader|llvmpipe|software|basic render|mesa offscreen/i.test(renderer);
  } catch {
    return false;
  }
}
function scheduleHeroScene(){
  if(heroSceneScheduled) return;
  heroSceneScheduled = true;
  const capture = new URLSearchParams(window.location.search).has('capture');
  if(!capture && (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !hasHardwareWebGL())){
    heroSceneUnavailable();
    return;
  }
  /* Start the lazy import immediately after the first paint instead of waiting
     for an idle period, which can arrive seconds later on a busy page. The
     module is parsed while the poster is on screen; scene setup is held until
     the page is interactive so shader compilation never blocks first input. */
  const start = () => import('./hero.js').then(module => {
    const capture = new URLSearchParams(window.location.search).has('capture');
    window.setTimeout(() => {
      try{ module.initHero3D(); }
      catch(error){ console.error('Could not start the hero scene:', error); heroSceneUnavailable(); }
    }, capture ? 0 : 4000);
  }).catch(error => {
    console.error('Could not start the hero scene:', error);
    heroSceneUnavailable();
  });
  requestAnimationFrame(() => requestAnimationFrame(start));
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleHeroScene, { once:true });
else scheduleHeroScene();

/* Transitions are armed only after load so nothing animates on the first paint. */
function enableUiTransitions(){
  document.documentElement.classList.add('ui-ready');
}
if(document.readyState === 'complete') enableUiTransitions();
else window.addEventListener('load', enableUiTransitions, { once:true });

/* ── Re-run tab indicator once menu tabs render (menu loads async) ── */
const _renderMenuOrig = renderMenu;
renderMenu = function(){
  _renderMenuOrig();
  requestAnimationFrame(initTabIndicator);
};

function escapeHtml(s){ if(!s) return ''; return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }


/* ── Animated Background (port of motion-primitives AnimatedBackground) ──
   animatedBackground(root, {items, cls, rest, pad, click})
   · one absolutely-positioned highlight lives in `root`
   · it glides to the hovered / keyboard-focused item, and returns to `rest()` (the active item) on leave */
function animatedBackground(root, o){
  if(!root || root._ab) return;
  root._ab = 1;
  const pad = o.pad || [0, 0];
  const bg = document.createElement('div');
  bg.className = 'ab-bg ' + o.cls;
  bg.setAttribute('aria-hidden', 'true');
  root.classList.add('ab-root');
  let cur = null, shown = false;

  const hide = () => { bg.classList.remove('is-on'); shown = false; cur = null; };
  const place = el => {
    if(!el || !el.isConnected) return hide();
    if(bg.parentNode !== root) root.insertBefore(bg, root.firstChild);   // survives innerHTML re-renders
    const a = el.getBoundingClientRect(), b = root.getBoundingClientRect();
    const x = a.left - b.left - root.clientLeft + root.scrollLeft - pad[0];
    const y = a.top  - b.top  - root.clientTop  + root.scrollTop  - pad[1];
    if(!shown) bg.classList.add('ab-snap');                       // first appearance: no slide-in from nowhere
    bg.style.width  = (a.width  + pad[0] * 2) + 'px';
    bg.style.height = (a.height + pad[1] * 2) + 'px';
    bg.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    if(!shown){ void bg.offsetWidth; bg.classList.remove('ab-snap'); bg.classList.add('is-on'); shown = true; }
    cur = el;
  };
  const rest = () => { const r = o.rest && o.rest(); r ? place(r) : hide(); };
  const pick = e => { const it = e.target.closest && e.target.closest(o.items); return it && root.contains(it) ? it : null; };

  root.addEventListener('pointerover', e => { if(e.pointerType === 'touch') return; const it = pick(e); if(it && it !== cur) place(it); });
  root.addEventListener('pointerleave', e => { if(e.pointerType !== 'touch') rest(); });
  root.addEventListener('focusin',  e => { const it = pick(e); if(it && e.target.matches(':focus-visible')) place(it); });
  root.addEventListener('focusout', e => { if(!root.contains(e.relatedTarget)) rest(); });
  if(o.click) root.addEventListener('click', e => { const it = pick(e); if(it) place(it); });
  if('ResizeObserver' in window) new ResizeObserver(() => cur && place(cur)).observe(root);
  if(o.rest) new MutationObserver(() => { if(!root.matches(':hover')) rest(); })
    .observe(root, { attributes:true, subtree:true, attributeFilter:['aria-selected', 'aria-current'] });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => cur && place(cur));
  rest();
}

function initAnimatedBackgrounds(){
  const $ = s => document.querySelector(s);
  // Desktop nav — the pill rests on the section you are reading
  animatedBackground($('nav[aria-label="Primary"]'), { items:'.nav-lnk', cls:'ab-nav', pad:[10, 6], rest:() => $('nav[aria-label="Primary"] .nav-lnk[aria-current]') });
  // Opening hours
  animatedBackground($('#hours-container'), { items:'.hr-row', cls:'ab-hours', pad:[12, 0] });
  // Social links + footer navigation
  animatedBackground($('#visit .flex.flex-col.gap-3'), { items:'a', cls:'ab-social', pad:[12, 6] });
  animatedBackground($('footer .grid > div:nth-child(2)'), { items:'a', cls:'ab-foot', pad:[12, 6] });
}

/* Menu is rendered asynchronously — attach once its tabs and panels exist */
function initMenuBackgrounds(){
  const tabs = document.getElementById('menu-tabs');
  if(tabs) animatedBackground(tabs, { items:'.menu-tab', cls:'ab-tab', click:true, rest:() => tabs.querySelector('.menu-tab[aria-selected="true"]') });
  document.querySelectorAll('.menu-panel').forEach(p => animatedBackground(p, { items:'.menu-item', cls:'ab-menu', pad:[14, 0] }));
}
const _renderMenuAB = renderMenu;
renderMenu = function(){ _renderMenuAB(); requestAnimationFrame(() => requestAnimationFrame(initMenuBackgrounds)); };
document.addEventListener('DOMContentLoaded', initAnimatedBackgrounds);
