import { useEffect, useMemo, useRef, useState } from 'react';
import { PRODUCTS, CATS, SLIDES, INSIDE, BUNDLE_GROUPS, BUNDLE_RATE, FREE_SHIPPING, SHIPPING_FEE, DISCOUNT_CODES } from '../data/products.js';

const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const CATN = Object.fromEntries(CATS);
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
};
const NAV = [['shop', 'Shop'], ['inside', 'Inside'], ['bundle', 'Bundles'], ['support', 'Support']];
const ease = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

/* ---------- small pieces ---------- */
const Icon = {
  search: <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>,
  sun: <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>,
  moon: <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>,
  x: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>,
  bag: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>,
  check: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  chev: (d) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={d === 'l' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} /></svg>
};

function PImg({ p, ci = 0, h, eager = false, alt }) {
  const c = p.colors[ci] || p.colors[0];
  const src = `/products/${p.img}.webp`;
  return (
    <span className="pimg" style={{ height: h }}>
      <img src={src} alt={alt ?? `${p.name} in ${c.name}`} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      <span className="ptint" aria-hidden="true" style={{ backgroundColor: c.tint || 'transparent', WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` }} />
    </span>
  );
}

/* ---------- app ---------- */
export default function StoreApp() {
  const [dark, setDark] = useState(false);
  const [slide, setSlide] = useState(0);
  const [cat, setCat] = useState('all');
  const [colors, setColors] = useState({});
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [code, setCode] = useState('');
  const [codeOk, setCodeOk] = useState(false);
  const [codeMsg, setCodeMsg] = useState('');
  const [done, setDone] = useState(false);
  const [sh, setSh] = useState('phone');
  const [anim, setAnim] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [compact, setCompact] = useState(false);
  const [fly, setFly] = useState(null);
  const [toast, setToast] = useState(null);
  const [bumpKey, setBumpKey] = useState(0);
  const [added, setAdded] = useState(null);
  const [bundleAdded, setBundleAdded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [bundle, setBundle] = useState({ phone: 'x2pro', audio: 'budsair', watch: null });
  const [bundleErr, setBundleErr] = useState('');
  const [ready, setReady] = useState(false);

  const timers = useRef([]);
  const raf = useRef(0);
  const autoRef = useRef(0);
  const cartOpenRef = useRef(false);
  cartOpenRef.current = cartOpen;

  /* restore saved state */
  useEffect(() => {
    const savedDark = store.get('story:dark', null);
    setDark(savedDark === null ? window.matchMedia('(prefers-color-scheme: dark)').matches : savedDark);
    setCart(store.get('story:cart', []));
    setReady(true);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('th-dark', dark);
    document.documentElement.classList.toggle('th-light', !dark);
    if (ready) store.set('story:dark', dark);
  }, [dark, ready]);
  useEffect(() => { if (ready) store.set('story:cart', cart); }, [cart, ready]);

  /* hero autoplay */
  const startAuto = () => {
    clearInterval(autoRef.current);
    autoRef.current = setInterval(() => { if (!cartOpenRef.current) setSlide((s) => (s + 1) % SLIDES.length); }, 7000);
  };
  const goSlide = (i) => { setSlide((i + SLIDES.length) % SLIDES.length); startAuto(); };

  /* scroll + resize listeners, first exploded-view play */
  useEffect(() => {
    startAuto();
    const t = setTimeout(() => setAnim(true), 900);
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      let act = '';
      NAV.forEach(([id]) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < 160) act = id; });
      setActive(act);
    };
    const onResize = () => setCompact(window.innerWidth < 1000);
    onScroll(); onResize();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      clearInterval(autoRef.current); clearTimeout(t); cancelAnimationFrame(raf.current);
      timers.current.forEach(clearTimeout);
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize);
    };
  }, []);

  /* lock page scroll behind the open cart */
  useEffect(() => { document.body.style.overflow = cartOpen ? 'hidden' : ''; }, [cartOpen]);

  /* eased scroll to a section */
  const smoothTo = (id, delay = 0, settle = true) => {
    setTimeout(() => {
      const el = id === 'top' ? null : document.getElementById(id);
      const target = () => (el ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - 96) : 0);
      const start = window.scrollY;
      const dist = target() - start;
      if (Math.abs(dist) < 2) return;
      const dur = settle ? Math.min(1400, Math.max(700, Math.abs(dist) * 0.4)) : 280;
      let t0 = null;
      cancelAnimationFrame(raf.current);
      const step = (ts) => {
        if (t0 === null) t0 = ts;
        const p = Math.min(1, (ts - t0) / dur);
        window.scrollTo(0, start + dist * ease(p));
        if (p < 1) raf.current = requestAnimationFrame(step);
        else if (settle && Math.abs(target() - window.scrollY) > 3) smoothTo(id, 0, false); /* layout moved while scrolling: glide the last few px */
      };
      raf.current = requestAnimationFrame(step);
    }, delay);
  };
  const go = (id) => (e) => { e?.preventDefault(); const wasOpen = menuOpen; setMenuOpen(false); setSearchOpen(false); smoothTo(id, wasOpen ? 280 : 0); };

  const ci = (id) => colors[id] || 0;
  const fillOf = (id) => byId[id].colors[ci(id)].hex;
  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms));

  /* add to cart with the fly-to-cart animation */
  const addMany = (items, e, toastData, isBundle, addedId) => {
    setCart((prev) => {
      let next = prev.slice();
      items.forEach((it) => {
        const f = next.find((x) => x.id === it.id && x.ci === it.ci && !!x.bundle === !!isBundle);
        next = f ? next.map((x) => (x === f ? { ...x, qty: x.qty + 1 } : x)) : [...next, { id: it.id, ci: it.ci, qty: 1, bundle: !!isBundle }];
      });
      return next;
    });
    timers.current.forEach(clearTimeout); timers.current = [];
    setDone(false); setAdded(addedId || null); setBundleAdded(!!isBundle); setBundleErr(''); setToast(null);
    const t = e?.currentTarget;
    const c = document.querySelector(window.innerWidth <= 820 ? '[data-cart-btn-m]' : '[data-cart-btn]');
    let flew = false;
    if (t && c) {
      const a = t.getBoundingClientRect(), b = c.getBoundingClientRect();
      const x = a.left + a.width / 2, y = a.top + a.height / 2;
      setFly({ x, y, dx: b.left + b.width / 2 - x, dy: b.top + b.height / 2 - y, fill: toastData.fill, go: false, k: Date.now() });
      later(30, () => setFly((f) => (f ? { ...f, go: true } : f)));
      flew = true;
    }
    later(flew ? 830 : 0, () => { setFly(null); setBumpKey((k) => k + 1); setToast(toastData); });
    later(1900, () => { setAdded(null); setBundleAdded(false); });
    later(4800, () => setToast(null));
  };
  const add = (id, e) => { const p = byId[id], c = p.colors[ci(id)]; addMany([{ id, ci: ci(id) }], e, { name: p.name, color: c.name, fill: c.hex }, false, id); };

  /* inside: pick a device and replay its animation */
  const pickSh = (k) => { setSh(k); setAnim(false); setTimeout(() => setAnim(true), 120); };

  /* search */
  const openSearch = () => {
    setSearchOpen(true); setQ(''); setToast(null); setMenuOpen(false);
    setTimeout(() => document.getElementById(window.innerWidth <= 820 ? 'story-search-m' : 'story-search')?.focus(), 320);
  };
  const ql = q.trim().toLowerCase();
  const results = (ql ? PRODUCTS.filter((p) => `${p.name} ${p.cat} ${p.type}`.toLowerCase().includes(ql)) : ['x2pro', 'budsair', 'watch3'].map((id) => byId[id])).slice(0, 6);
  const pickResult = (p) => { setSearchOpen(false); setCat(p.cat); setQ(''); smoothTo('shop', 80); };

  /* cart math */
  const sub = cart.reduce((a, it) => a + byId[it.id].price * it.qty, 0);
  const bDisc = Math.round(cart.reduce((a, it) => a + (it.bundle ? byId[it.id].price * it.qty : 0), 0) * BUNDLE_RATE);
  const disc = codeOk ? Math.round((sub - bDisc) * (DISCOUNT_CODES[code.trim().toUpperCase()] || 0)) : 0;
  const ship = sub === 0 || sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  const count = cart.reduce((a, it) => a + it.qty, 0);
  const applyCode = () => {
    const c = code.trim().toUpperCase();
    if (!c) { setCodeOk(false); setCodeMsg('Enter a code first.'); }
    else if (DISCOUNT_CODES[c]) { setCodeOk(true); setCodeMsg(`${c} applied: ${Math.round(DISCOUNT_CODES[c] * 100)}% off.`); }
    else { setCodeOk(false); setCodeMsg('That code isn’t valid. Try STORY10.'); }
  };
  const changeQty = (idx, d) => setCart((prev) => {
    const next = prev.slice(); const it = next[idx];
    if (it.qty + d <= 0) next.splice(idx, 1); else next[idx] = { ...it, qty: it.qty + d };
    return next;
  });

  /* bundle math */
  const bIds = BUNDLE_GROUPS.map((g) => bundle[g.key]).filter(Boolean);
  const bSub = bIds.reduce((a, id) => a + byId[id].price, 0);
  const bOk = bIds.length >= 2;
  const bSave = bOk ? Math.round(bSub * BUNDLE_RATE) : 0;
  const addBundle = (e) => {
    if (!bOk) { setBundleErr('Pick at least two devices to make a bundle.'); return; }
    addMany(bIds.map((id) => ({ id, ci: ci(id) })), e, { name: `Bundle of ${bIds.length} devices`, color: `You save ${money(bSave)}`, fill: 'var(--btn)' }, true, null);
  };

  const sd = SLIDES[slide];
  const shownProducts = PRODUCTS.filter((p) => cat === 'all' || p.cat === cat);
  const navShadow = scrolled ? 'var(--navsh2)' : 'var(--navsh)';
  const searchClip = searchOpen ? 'inset(0 0 0 0 round 999px)' : 'inset(0 0 0 calc(100% - 48px) round 999px)';
  const navFade = { opacity: searchOpen ? 0 : 1, transform: searchOpen ? 'translateY(-6px) scale(.98)' : 'none', filter: searchOpen ? 'blur(6px)' : 'none', pointerEvents: searchOpen ? 'none' : 'auto', transition: 'opacity .35s ease, transform .5s cubic-bezier(.22,1,.36,1), filter .35s ease' };
  const searchFormStyle = { clipPath: searchClip, visibility: searchOpen ? 'visible' : 'hidden', transition: `clip-path .6s cubic-bezier(.22,1,.36,1), visibility 0s linear ${searchOpen ? '0s' : '.6s'}` };
  const inputStyle = { flex: 1, minWidth: 0, height: 40, border: 0, background: 'transparent', outline: 'none', fontSize: 16, opacity: searchOpen ? 1 : 0, transform: searchOpen ? 'none' : 'translateX(28px)', transition: 'opacity .35s ease .2s, transform .45s cubic-bezier(.22,1,.36,1) .15s' };
  const closeXStyle = { width: 40, height: 40, borderRadius: '50%', border: 0, background: 'var(--tx)', color: 'var(--solid)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', transform: searchOpen ? 'scale(1) rotate(0deg)' : 'scale(.4) rotate(-90deg)', transition: 'transform .5s cubic-bezier(.34,1.56,.64,1) .1s' };
  const onQKey = (e) => { if (e.key === 'Escape') setSearchOpen(false); };
  const submitSearch = (e) => { e.preventDefault(); if (results[0]) pickResult(results[0]); };
  const themeBtn = <button className="icon-btn" onClick={() => setDark((d) => !d)} aria-label="Toggle dark mode">{dark ? Icon.sun : Icon.moon}</button>;
  const cartLabel = `Open cart, ${count} ${count === 1 ? 'item' : 'items'}`;

  return (
    <div style={{ minHeight: '100vh' }}>
      <div style={{ background: 'var(--tx)', color: 'var(--solid)', fontSize: 13, textAlign: 'center', padding: '9px 16px' }}>Free shipping on orders over ${FREE_SHIPPING}</div>

      {/* ---------- header ---------- */}
      <header style={{ position: 'sticky', top: 0, zIndex: 30, padding: '12px 16px' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', position: 'relative' }}>
          {/* phone: one capsule with a slide-down menu */}
          <div className="show-m" style={{ borderRadius: 28, background: 'var(--nav)', border: '1px solid var(--bd)', boxShadow: navShadow, backdropFilter: 'blur(18px) saturate(1.4)', WebkitBackdropFilter: 'blur(18px) saturate(1.4)', overflow: 'hidden' }}>
            <div style={{ height: 56, display: 'flex', alignItems: 'center', padding: '0 6px 0 20px', gap: 8 }}>
              <a href="#top" onClick={go('top')} className="disp" style={{ fontSize: 19, letterSpacing: '.06em', textDecoration: 'none', flex: 'none' }}>STO<span className="gt">RY</span></a>
              <div style={{ position: 'relative', flex: 1, minWidth: 0, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', alignItems: 'center', ...navFade }}>
                  <button className="icon-btn" onClick={openSearch} aria-label="Search products">{Icon.search}</button>
                  {themeBtn}
                  <button key={'m' + bumpKey} data-cart-btn-m="1" className={bumpKey ? 'bump' : ''} onClick={() => { setCartOpen(true); setToast(null); setSearchOpen(false); setMenuOpen(false); }} aria-label={cartLabel} style={{ width: 38, height: 38, borderRadius: '50%', border: 0, background: 'var(--tx)', color: 'var(--solid)', fontSize: 13, fontWeight: 500, margin: '0 4px' }}>{count}</button>
                  <button onClick={() => { setMenuOpen((m) => !m); setSearchOpen(false); }} aria-label="Menu" aria-expanded={menuOpen} style={{ width: 44, height: 44, borderRadius: '50%', border: 0, background: 'transparent', position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 13, right: 13, top: '50%', height: 1.8, borderRadius: 2, background: 'currentColor', transform: menuOpen ? 'translateY(-50%) rotate(45deg)' : 'translateY(-4px)', transition: 'transform .45s cubic-bezier(.22,1,.36,1)' }} />
                    <span style={{ position: 'absolute', left: 13, right: 13, top: '50%', height: 1.8, borderRadius: 2, background: 'currentColor', transform: menuOpen ? 'translateY(-50%) rotate(-45deg)' : 'translateY(3px)', transition: 'transform .45s cubic-bezier(.22,1,.36,1)' }} />
                  </button>
                </div>
                <form role="search" onSubmit={submitSearch} style={{ position: 'absolute', top: 6, bottom: 6, left: 0, right: 0, display: 'flex', alignItems: 'center', gap: 6, padding: '0 0 0 14px', borderRadius: 999, background: 'var(--sf)', border: '1px solid var(--bd)', ...searchFormStyle }}>
                  <input id="story-search-m" type="text" enterKeyHint="search" aria-label="Search products" placeholder="Search devices" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onQKey} autoComplete="off" style={{ ...inputStyle, height: 36 }} />
                  <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" style={closeXStyle}>{Icon.x}</button>
                </form>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateRows: menuOpen ? '1fr' : '0fr', transition: 'grid-template-rows .55s cubic-bezier(.22,1,.36,1)' }}>
              <div style={{ overflow: 'hidden', minHeight: 0 }}>
                <nav aria-label="Main" style={{ padding: '4px 10px 12px', display: 'flex', flexDirection: 'column', gap: 2, borderTop: '1px solid var(--bd)', margin: '0 10px' }}>
                  {NAV.map(([id, label], i) => (
                    <a key={id} href={'#' + id} onClick={go(id)} className="disp" tabIndex={menuOpen ? 0 : -1} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 10px', borderRadius: 16, textDecoration: 'none', fontSize: 17, opacity: menuOpen ? 1 : 0, transform: menuOpen ? 'none' : 'translateY(-10px)', transition: `opacity .35s ease ${menuOpen ? 0.08 + i * 0.05 : 0}s, transform .5s cubic-bezier(.22,1,.36,1) ${menuOpen ? 0.08 + i * 0.05 : 0}s` }}>
                      {label}<span style={{ color: 'var(--mu)', display: 'flex' }}>{Icon.chev('r')}</span>
                    </a>
                  ))}
                </nav>
              </div>
            </div>
          </div>

          {/* desktop: one capsule */}
          <div className="hide-m" style={{ height: 64, boxSizing: 'border-box', padding: '0 8px 0 26px', display: 'flex', alignItems: 'center', gap: 16, borderRadius: 999, background: 'var(--nav)', border: '1px solid var(--bd)', boxShadow: navShadow, backdropFilter: 'blur(18px) saturate(1.4)', WebkitBackdropFilter: 'blur(18px) saturate(1.4)', transition: 'box-shadow .3s' }}>
            <a href="#top" onClick={go('top')} className="disp" style={{ fontSize: 20, letterSpacing: '.06em', textDecoration: 'none', flex: 'none' }}>STO<span className="gt">RY</span></a>
            <div style={{ position: 'relative', flex: 1, minWidth: 0, height: '100%', display: 'flex', alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, ...navFade }}>
                <nav aria-label="Main" style={{ display: 'flex', gap: 2, margin: '0 auto', fontSize: 15 }}>
                  {NAV.map(([id, label]) => (
                    <a key={id} href={'#' + id} onClick={go(id)} className="navlink" aria-current={active === id ? 'true' : undefined} style={{ background: active === id ? 'var(--tx)' : 'transparent', color: active === id ? 'var(--solid)' : 'var(--mu)' }}>{label}</a>
                  ))}
                </nav>
                <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <button className="icon-btn" onClick={openSearch} aria-label="Search products" aria-expanded={searchOpen}>{Icon.search}</button>
                  {themeBtn}
                  <button key={'d' + bumpKey} data-cart-btn="1" className={bumpKey ? 'bump' : ''} onClick={() => { setCartOpen(true); setToast(null); setSearchOpen(false); }} aria-label={cartLabel} style={{ width: 44, height: 44, borderRadius: '50%', border: 0, background: 'var(--tx)', color: 'var(--solid)', fontSize: 14, fontWeight: 500, marginLeft: 4 }}>{count}</button>
                </div>
              </div>
              <form role="search" onSubmit={submitSearch} style={{ position: 'absolute', top: 8, bottom: 8, left: 0, right: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '0 4px 0 18px', borderRadius: 999, background: 'var(--sf)', border: '1px solid var(--bd)', ...searchFormStyle }}>
                <span style={{ color: 'var(--mu)', display: 'flex' }}>{Icon.search}</span>
                <input id="story-search" type="text" enterKeyHint="search" aria-label="Search products" placeholder="Search phones, buds, watches" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onQKey} autoComplete="off" style={inputStyle} />
                <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" style={closeXStyle}>{Icon.x}</button>
              </form>
            </div>
          </div>

          {searchOpen && (
            <div className="toast" style={{ position: 'absolute', top: 76, left: 0, right: 0, background: 'var(--drawer)', border: '1px solid var(--bd)', borderRadius: 24, padding: 12, boxShadow: 'var(--navsh2)' }}>
              {!ql && <div style={{ padding: '6px 8px 4px', fontSize: 13, color: 'var(--mu)' }}>Popular right now</div>}
              {results.map((p, i) => (
                <button key={p.id + ql} className="result" onClick={() => pickResult(p)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '10px 8px', border: 0, background: 'transparent', borderRadius: 14, textAlign: 'left', animationDelay: `${i * 0.04}s` }}>
                  <span style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--sf)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><PImg p={p} ci={ci(p.id)} h={36} alt="" /></span>
                  <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', fontWeight: 500 }}>{p.name}</span><span style={{ display: 'block', fontSize: 13, color: 'var(--mu)' }}>{CATN[p.cat]}</span></span>
                  <span style={{ fontSize: 14 }}>{money(p.price)}</span>
                </button>
              ))}
              {ql && results.length === 0 && <p style={{ margin: 0, padding: '12px 8px', color: 'var(--mu)' }}>No devices match “{q}”. Try “buds” or “watch”.</p>}
            </div>
          )}
        </div>
      </header>

      <main>
        {/* ---------- hero ---------- */}
        <section id="top" style={{ position: 'relative', overflow: 'hidden' }} aria-roledescription="carousel" aria-label="New and best-selling">
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px 56px', position: 'relative', minHeight: 620 }}>
            <div key={slide} className="rise" style={{ position: 'relative' }}>
              <div aria-hidden="true" className="disp" style={{ position: 'absolute', left: '-2%', right: '-2%', top: 150, textAlign: 'center', fontSize: 'var(--ghostfs)', lineHeight: 1, color: 'var(--ghost)', whiteSpace: 'nowrap', pointerEvents: 'none' }}>{sd.ghost}</div>
              <div style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 32 }}>
                <div style={{ flex: '1 1 380px', minWidth: 0 }}>
                  <p className="eyebrow" style={{ marginBottom: 16 }}>{sd.eyebrow}</p>
                  <h1 className="disp" style={{ margin: 0, fontSize: 'var(--h1)', lineHeight: 1.08 }}>{sd.title} <span className="gt">{sd.accent}</span></h1>
                  <p style={{ margin: '20px 0 0', fontSize: 18, lineHeight: 1.6, color: 'var(--mu)', maxWidth: 440 }}>{sd.sub}</p>
                  <div style={{ display: 'flex', gap: 12, marginTop: 32, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button className="btn-primary" onClick={(e) => add(sd.id, e)} style={{ height: 52, padding: '0 28px', fontSize: 16 }}>Buy · {money(byId[sd.id].price)}</button>
                    <a href="#inside" onClick={go('inside')} style={{ height: 52, padding: '0 24px', borderRadius: 999, border: '1px solid var(--bd)', display: 'flex', alignItems: 'center', textDecoration: 'none', fontSize: 16 }}>See inside</a>
                  </div>
                </div>
                <div style={{ flex: '1 1 360px', minWidth: 0, height: 'min(460px, 92vw)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ position: 'absolute', width: 'min(340px, 70vw)', height: 'min(340px, 70vw)', borderRadius: '50%', background: 'var(--glow)', opacity: 'var(--glowop)', filter: 'blur(50px)' }} />
                  <div className="floaty" style={{ position: 'relative' }}>
                    <PImg p={byId[sd.id]} ci={ci(sd.id)} h={`min(${sd.h}px, ${Math.round((sd.h / 440) * 78)}vw)`} eager={slide === 0} />
                  </div>
                </div>
                <div className="hspecs">
                  {sd.specs.map(([k, v, d]) => (
                    <div key={k} className="hspec">
                      <div className="k" style={{ fontSize: 13, color: 'var(--mu)' }}>{k}</div>
                      <div className="v disp" style={{ marginTop: 2, whiteSpace: 'nowrap' }}>{v}</div>
                      <div className="d" style={{ fontSize: 13, color: 'var(--mu)' }}>{d}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 32, position: 'relative', flexWrap: 'wrap' }}>
              <button onClick={() => goSlide(slide - 1)} aria-label="Previous slide" style={{ width: 44, height: 44, borderRadius: '50%', border: '1px solid var(--bd)', background: 'var(--solid)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.chev('l')}</button>
              <button onClick={() => goSlide(slide + 1)} aria-label="Next slide" style={{ width: 44, height: 44, borderRadius: '50%', border: '1px solid var(--bd)', background: 'var(--solid)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>{Icon.chev('r')}</button>
              {SLIDES.map((x, i) => (
                <button key={x.id} onClick={() => goSlide(i)} aria-label={'Show ' + x.name} aria-current={i === slide ? 'true' : undefined} style={{ height: 44, padding: '0 3px', border: 0, background: 'transparent', display: 'flex', alignItems: 'center' }}>
                  <span style={{ display: 'block', position: 'relative', overflow: 'hidden', height: 4, width: i === slide ? 48 : 14, borderRadius: 4, background: i === slide ? 'var(--bd)' : 'var(--line)', transition: 'width .4s' }}>
                    {i === slide && <span key={'p' + slide} className="prog" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, background: 'var(--tx)', borderRadius: 4 }} />}
                  </span>
                </button>
              ))}
              <span style={{ fontSize: 13, color: 'var(--mu)', marginLeft: 10 }}>0{slide + 1} / 0{SLIDES.length}</span>
              <span style={{ fontSize: 13, color: 'var(--mu)', marginLeft: 'auto' }}>{sd.name}</span>
            </div>
          </div>
        </section>

        {/* ---------- shop ---------- */}
        <section id="shop" className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
            <div><p className="eyebrow">SHOP</p><h2 className="h2">Every Story device</h2></div>
            <p style={{ margin: 0, fontSize: 15, color: 'var(--mu)' }}>{shownProducts.length} devices</p>
          </div>
          <div role="group" aria-label="Filter by type" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '24px 0 32px' }}>
            {CATS.map(([id, label]) => {
              const on = cat === id; const n = id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.cat === id).length;
              return <button key={id} className="pill" onClick={() => setCat(id)} aria-pressed={on} style={{ background: on ? 'var(--tx)' : 'transparent', color: on ? 'var(--solid)' : 'var(--tx)' }}>{label} <span style={{ opacity: .6 }}>{n}</span></button>;
            })}
          </div>
          <div className="grid-cards">
            {shownProducts.map((p, i) => {
              const c = ci(p.id); const isAdded = added === p.id;
              return (
                <article key={cat + p.id} className="rise" style={{ animationDelay: `${i * 0.05}s`, background: 'var(--sf)', border: '1px solid var(--bd)', borderRadius: 24, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ height: 220, borderRadius: 18, background: 'var(--sf2)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                    {p.tag && <span style={{ position: 'absolute', top: 12, left: 12, fontSize: 12, padding: '4px 10px', borderRadius: 999, border: '1px solid var(--bd)', color: 'var(--mu)' }}>{p.tag}</span>}
                    <PImg p={p} ci={c} h={p.type === 'phone' ? 180 : p.type === 'laptop' || p.type === 'tablet' ? 130 : 150} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                    <h3 className="disp" style={{ margin: 0, fontSize: 17 }}>{p.name}</h3>
                    <span style={{ fontSize: 16, fontWeight: 500 }}>{money(p.price)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {p.colors.map((col, j) => (
                      <button key={col.name} onClick={() => setColors((o) => ({ ...o, [p.id]: j }))} aria-label={'Color ' + col.name} aria-pressed={j === c} style={{ width: 30, height: 30, borderRadius: '50%', border: 0, padding: 0, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ width: 20, height: 20, borderRadius: '50%', background: col.hex, boxShadow: j === c ? '0 0 0 2px var(--solid), 0 0 0 4px var(--tx)' : '0 0 0 1px var(--line)', transition: 'box-shadow .2s' }} />
                      </button>
                    ))}
                    <span style={{ fontSize: 13, color: 'var(--mu)', marginLeft: 4 }}>{p.colors[c].name}</span>
                  </div>
                  <button onClick={(e) => add(p.id, e)} style={{ height: 44, borderRadius: 999, border: `1px solid ${isAdded ? 'var(--tx)' : 'var(--bd)'}`, background: isAdded ? 'var(--tx)' : 'var(--solid)', color: isAdded ? 'var(--solid)' : 'var(--tx)', fontSize: 14, fontWeight: 500, transition: 'background .3s, color .3s, border-color .3s' }}>{isAdded ? 'Added ✓' : 'Add to cart'}</button>
                </article>
              );
            })}
          </div>
        </section>

        <Inside sh={sh} anim={anim} compact={compact} pickSh={pickSh} setAnim={setAnim} />

        {/* ---------- bundles ---------- */}
        <section id="bundle" className="wrap">
          <div><p className="eyebrow">BUNDLES</p><h2 className="h2">Better <span className="gt">together</span></h2><p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.6, color: 'var(--mu)', maxWidth: 520 }}>Build your own set. Pick two or more devices and the whole bundle is {Math.round(BUNDLE_RATE * 100)}% off.</p></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, marginTop: 32, alignItems: 'flex-start' }}>
            <div style={{ flex: '999 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 28 }}>
              {BUNDLE_GROUPS.map((g) => (
                <div key={g.key} role="group" aria-label={g.title}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 12 }}><span className="disp" style={{ fontSize: 13, color: 'var(--mu)' }}>{g.step}</span><h3 style={{ margin: 0, fontSize: 18, fontWeight: 500 }}>{g.title}</h3></div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 12 }}>
                    {[...g.ids, null].map((id) => {
                      const on = bundle[g.key] === id; const p = id && byId[id];
                      return (
                        <button key={id || 'skip'} onClick={() => { setBundle((b) => ({ ...b, [g.key]: id })); setBundleErr(''); }} aria-pressed={on} style={{ position: 'relative', textAlign: 'left', padding: 14, borderRadius: 20, border: '1px solid var(--bd)', background: 'var(--sf)', display: 'flex', flexDirection: 'column', gap: 6, boxShadow: on ? '0 0 0 2px var(--tx)' : '0 0 0 0 transparent', transform: on ? 'translateY(-3px)' : 'none', transition: 'box-shadow .3s ease, transform .4s cubic-bezier(.34,1.56,.64,1)' }}>
                          <span style={{ position: 'absolute', top: 10, right: 10, width: 24, height: 24, borderRadius: '50%', background: 'var(--btn)', color: 'var(--btntx)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: on ? 'scale(1)' : 'scale(.3)', opacity: on ? 1 : 0, transition: 'transform .45s cubic-bezier(.34,1.56,.64,1), opacity .2s' }}>{Icon.check}</span>
                          <span style={{ height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {p ? <PImg p={p} ci={ci(id)} h={p.type === 'phone' ? 80 : 64} alt="" /> : <span style={{ width: 52, height: 52, borderRadius: '50%', border: '1.5px dashed var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mu)' }}>–</span>}
                          </span>
                          <span style={{ fontWeight: 500, fontSize: 15 }}>{p ? p.name : 'No thanks'}</span>
                          <span style={{ fontSize: 13, color: 'var(--mu)' }}>{p ? money(p.price) : 'Skip this step'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <aside aria-label="Your bundle" style={{ flex: '1 1 340px', minWidth: 0, position: 'sticky', top: 96, background: 'var(--sf2)', border: '1px solid var(--bd)', borderRadius: 28, padding: 24, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: 'var(--navsh)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h3 className="disp" style={{ margin: 0, fontSize: 18 }}>Your bundle</h3><span style={{ fontSize: 13, color: 'var(--mu)' }}>{bIds.length} {bIds.length === 1 ? 'device' : 'devices'}</span></div>
              <div style={{ height: 160, borderRadius: 20, background: 'var(--sf)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%', background: 'var(--glow)', opacity: .3, filter: 'blur(36px)' }} />
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
                  {bIds.map((id) => <span key={id} className="rise" style={{ display: 'flex' }}><PImg p={byId[id]} ci={ci(id)} h={byId[id].type === 'phone' ? 110 : 76} alt="" /></span>)}
                </div>
                {bIds.length === 0 && <span style={{ position: 'relative', fontSize: 14, color: 'var(--mu)' }}>Nothing picked yet</span>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {bIds.map((id) => <div key={id} className="rise" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}><span>{byId[id].name}</span><span>{money(byId[id].price)}</span></div>)}
              </div>
              <div style={{ fontSize: 14, color: bOk ? 'var(--ok)' : 'var(--mu)' }} aria-live="polite">{bIds.length === 0 ? 'Pick devices to start your bundle.' : bIds.length === 1 ? `Add one more device to unlock ${Math.round(BUNDLE_RATE * 100)}% off.` : `Bundle unlocked. You save ${money(bSave)}.`}</div>
              <div style={{ borderTop: '1px solid var(--bd)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <Row k="Subtotal" v={money(bSub)} />
                <Row k="Bundle savings" v={bSave ? '−' + money(bSave) : '$0'} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}><span style={{ fontWeight: 500 }}>Total</span><span className="disp" style={{ fontSize: 24 }}>{money(bSub - bSave)}</span></div>
              </div>
              {bundleErr && <div role="alert" style={{ fontSize: 13, color: '#D0453A' }}>{bundleErr}</div>}
              <button className="btn-primary" onClick={addBundle} style={{ height: 52, fontSize: 16 }}>{bundleAdded ? 'Bundle added ✓' : `Add bundle · ${money(bSub - bSave)}`}</button>
            </aside>
          </div>
        </section>
      </main>

      <footer id="support" style={{ borderTop: '1px solid var(--bd)', marginTop: 40 }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '48px 24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 32, fontSize: 14, color: 'var(--mu)' }}>
          <div><div className="disp" style={{ fontSize: 22, color: 'var(--tx)' }}>STO<span className="gt">RY</span></div><p style={{ margin: '10px 0 0', lineHeight: 1.6 }}>Phones, audio and wearables, designed as one family.</p></div>
          <div><div style={{ color: 'var(--tx)', fontWeight: 500, marginBottom: 8 }}>Shipping</div><p style={{ margin: 0, lineHeight: 1.6 }}>Free shipping on orders over ${FREE_SHIPPING}. [YOUR DELIVERY TIMES]</p></div>
          <div><div style={{ color: 'var(--tx)', fontWeight: 500, marginBottom: 8 }}>Returns</div><p style={{ margin: 0, lineHeight: 1.6 }}>[YOUR RETURN WINDOW] to return, in original condition.</p></div>
          <div><div style={{ color: 'var(--tx)', fontWeight: 500, marginBottom: 8 }}>About this site</div><p style={{ margin: 0, lineHeight: 1.6 }}>Concept project by MATRYX. STORY is a fictional brand; product images are AI renders and checkout runs in test mode.</p></div>
        </div>
      </footer>

      {/* ---------- cart drawer ---------- */}
      <div aria-hidden={!cartOpen} style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', justifyContent: 'flex-end', pointerEvents: cartOpen ? 'auto' : 'none', visibility: cartOpen ? 'visible' : 'hidden', transition: `visibility 0s linear ${cartOpen ? '0s' : '.6s'}` }}>
        <button onClick={() => setCartOpen(false)} aria-label="Close cart" tabIndex={-1} style={{ position: 'absolute', inset: 0, border: 0, background: 'rgba(4,5,11,.5)', backdropFilter: 'blur(3px)', WebkitBackdropFilter: 'blur(3px)', opacity: cartOpen ? 1 : 0, transition: 'opacity .45s ease' }} />
        <aside aria-label="Cart" style={{ position: 'relative', width: 'min(420px,100%)', height: '100%', background: 'var(--drawer)', color: 'var(--tx)', borderLeft: '1px solid var(--bd)', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', transform: cartOpen ? 'translateX(0)' : 'translateX(105%)', transition: 'transform .6s cubic-bezier(.22,1,.36,1)', boxShadow: '-24px 0 60px rgba(4,5,11,.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--bd)' }}>
            <h2 className="disp" style={{ margin: 0, fontSize: 20 }}>Your cart</h2>
            <button onClick={() => setCartOpen(false)} aria-label="Close cart" style={{ width: 44, height: 44, borderRadius: '50%', border: '1px solid var(--bd)', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.x}</button>
          </div>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--bd)' }}>
            <div style={{ fontSize: 13, color: 'var(--mu)' }}>{sub >= FREE_SHIPPING ? 'You get free shipping.' : sub === 0 ? `Free shipping on orders over $${FREE_SHIPPING}.` : `Add ${money(FREE_SHIPPING - sub)} more for free shipping.`}</div>
            <div style={{ height: 6, borderRadius: 6, background: 'var(--sf)', marginTop: 8, overflow: 'hidden' }}><div style={{ height: '100%', width: Math.min(100, Math.round((sub / FREE_SHIPPING) * 100)) + '%', background: 'var(--btn)', transition: 'width .5s' }} /></div>
          </div>
          <div style={{ flex: '1 1 auto', minHeight: 180, overflowY: 'auto', overflowX: 'hidden', padding: '8px 24px' }}>
            {cart.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12, padding: '40px 0', opacity: cartOpen ? 1 : 0, transform: cartOpen ? 'none' : 'translateX(40px)', transition: 'opacity .5s ease .2s, transform .6s cubic-bezier(.22,1,.36,1) .2s' }}>
                <span style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--sf)', border: '1px solid var(--bd)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.bag}</span>
                <div style={{ fontWeight: 500 }}>Your cart is empty</div>
                <a href="#shop" onClick={(e) => { setCartOpen(false); go('shop')(e); }} style={{ fontSize: 14, color: 'var(--mu)' }}>Browse every device</a>
              </div>
            )}
            {cart.map((it, idx) => {
              const p = byId[it.id]; const c = p.colors[it.ci]; const dl = (0.12 + idx * 0.06).toFixed(2) + 's';
              return (
                <div key={it.id + it.ci + (it.bundle ? 'b' : '')} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '14px 0', borderBottom: '1px solid var(--bd)', opacity: cartOpen ? 1 : 0, transform: cartOpen ? 'none' : 'translateX(48px)', transition: `opacity .45s ease ${dl}, transform .6s cubic-bezier(.22,1,.36,1) ${dl}` }}>
                  <span style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--sf)', border: '1px solid var(--bd)', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><PImg p={p} ci={it.ci} h={44} alt="" /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500 }}>{p.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--mu)' }}>{c.name} · {money(p.price)}{it.bundle && <> · <span style={{ color: 'var(--ok)' }}>Bundle</span></>}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                      <button onClick={() => changeQty(idx, -1)} aria-label={`Decrease ${p.name} quantity`} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--bd)', background: 'transparent' }}>−</button>
                      <span style={{ minWidth: 20, textAlign: 'center' }}>{it.qty}</span>
                      <button onClick={() => changeQty(idx, 1)} aria-label={`Increase ${p.name} quantity`} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--bd)', background: 'transparent' }}>+</button>
                    </div>
                  </div>
                  <div style={{ fontWeight: 500 }}>{money(p.price * it.qty)}</div>
                </div>
              );
            })}
          </div>
          <div style={{ padding: '20px 24px', borderTop: '1px solid var(--bd)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label htmlFor="code" style={{ fontSize: 13, color: 'var(--mu)' }}>Discount code (try STORY10)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input id="code" value={code} onChange={(e) => { setCode(e.target.value); setCodeMsg(''); }} placeholder="STORY10" style={{ flex: 1, height: 44, borderRadius: 12, border: '1px solid var(--bd)', background: 'var(--sf)', padding: '0 12px', fontSize: 15, minWidth: 0 }} />
              <button onClick={applyCode} style={{ height: 44, padding: '0 16px', borderRadius: 12, border: '1px solid var(--bd)', background: 'transparent' }}>Apply</button>
            </div>
            {codeMsg && <div style={{ fontSize: 13, color: codeOk ? 'var(--ok)' : '#D0453A' }} aria-live="polite">{codeMsg}</div>}
            <Row k="Subtotal" v={money(sub)} />
            {bDisc > 0 && <Row k="Bundle savings" v={'−' + money(bDisc)} color="var(--ok)" />}
            <Row k="Discount" v={disc ? '−' + money(disc) : '$0'} />
            <Row k="Shipping" v={ship ? money(ship) : 'Free'} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 600 }}><span>Total</span><span>{money(sub - bDisc - disc + ship)}</span></div>
            {done && <div role="status" style={{ fontSize: 14, padding: 12, borderRadius: 12, background: 'var(--sf)', border: '1px solid var(--bd)' }}>Test order STORY-1024 placed. In the live store this step opens Stripe checkout.</div>}
            <button className="btn-primary" onClick={() => cart.length && setDone(true)} style={{ height: 52, fontSize: 16 }}>Checkout (test mode)</button>
          </div>
        </aside>
      </div>

      {/* ---------- added-to-cart toast ---------- */}
      {toast && (
        <div className="toast" role="status" style={{ position: 'fixed', top: 96, right: 24, zIndex: 40, width: 'min(320px, calc(100% - 32px))', boxSizing: 'border-box', background: 'var(--drawer)', color: 'var(--tx)', border: '1px solid var(--bd)', borderRadius: 20, padding: 14, boxShadow: 'var(--navsh2)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ width: 44, height: 44, borderRadius: 12, background: toast.fill, border: '1px solid var(--bd)', flex: 'none' }} />
            <div style={{ minWidth: 0 }}><div style={{ fontSize: 13, color: 'var(--mu)' }}>Added to cart</div><div style={{ fontWeight: 500 }}>{toast.name}</div><div style={{ fontSize: 13, color: 'var(--mu)' }}>{toast.color}</div></div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-primary" onClick={() => { setCartOpen(true); setToast(null); }} style={{ flex: 1, height: 44 }}>View cart</button>
            <button onClick={() => setToast(null)} style={{ flex: 1, height: 44, borderRadius: 999, border: '1px solid var(--bd)', background: 'transparent' }}>Keep shopping</button>
          </div>
        </div>
      )}

      {/* ---------- flying item ---------- */}
      {fly && (
        <div aria-hidden="true" style={{ position: 'fixed', left: fly.x, top: fly.y, zIndex: 60, pointerEvents: 'none', transform: fly.go ? `translateX(${Math.round(fly.dx)}px)` : 'translateX(0)', transition: 'transform .8s cubic-bezier(.3,0,.6,1)' }}>
          <div style={{ transform: fly.go ? `translateY(${Math.round(fly.dy)}px)` : 'translateY(0)', transition: 'transform .8s cubic-bezier(.45,-0.9,.75,1)' }}>
            <div style={{ width: 48, height: 48, margin: '-24px 0 0 -24px', borderRadius: 14, background: fly.fill, border: '2px solid #FFFFFF', boxShadow: '0 12px 30px rgba(42,31,120,.35)', transform: fly.go ? 'scale(.35)' : 'scale(1)', transition: 'transform .8s ease-in' }} />
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ k, v, color }) {
  return <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: color || 'var(--mu)' }}><span>{k}</span><span>{v}</span></div>;
}

/* ---------- inside: per-device animation ---------- */
function Inside({ sh, anim, compact: C, pickSh, setAnim }) {
  const d = INSIDE[sh];
  const asV = d.mode === 'v' || (d.mode === 'h' && C);
  const labelOp = anim ? 1 : 0;
  const art = { display: 'flex', alignItems: 'center', gap: C ? 28 : 64, flexDirection: C ? 'column' : 'row' };
  const Points = ({ delay }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, opacity: labelOp, transition: `opacity .5s ${delay}s` }}>
      {d.points.map(([k, v]) => <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 14 }}><span style={{ width: 50, height: 1.5, background: '#8FA3FF' }} /><span className="disp" style={{ fontSize: 15 }}>{k}</span><span style={{ fontSize: 14, color: 'var(--mu)' }}>{v}</span></div>)}
    </div>
  );
  const layers = (d.layers || []).map((l, i) => {
    const off = 2 - i;
    let { w, h, r } = l;
    if (C && d.mode === 'h') { w = 120; h = 60; r = 20; }
    else if (C) { w = Math.round(l.w * 0.55); h = Math.round(l.h * 0.55); r = r === '50%' ? r : Math.round(r * 0.55); }
    const tf = anim ? 'translate(0,0)' : !asV ? `translate(${off * 175}px,${off * -6}px)` : `translate(0,${off * (C ? (d.mode === 'h' ? 74 : 60) : 100)}px)`;
    return { ...l, w, h, r: typeof r === 'number' ? r + 'px' : r, tf, z: 10 - i };
  });
  const Kind = ({ l, small }) => (
    <>
      {l.k === 'glass' && <span style={{ position: 'absolute', top: 12, left: 20, width: 50, height: 2, borderRadius: 2, background: 'var(--line)' }} />}
      {l.k === 'display' && <span className="disp" style={{ fontSize: small ? 18 : 24, color: '#8FA3FF' }}>10:09</span>}
      {l.k === 'chip' && <span style={{ width: small ? 30 : 46, height: small ? 30 : 46, borderRadius: 10, background: 'var(--glow)' }} />}
      {l.k === 'battery' && <span style={{ width: '60%', height: '42%', borderRadius: 12, background: '#8A8FA0' }} />}
      {l.k === 'cams' && (small
        ? <span style={{ position: 'absolute', top: 9, left: 10, width: 52, height: 34, borderRadius: 12, border: '1.5px solid rgba(255,255,255,.6)', display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}><span style={{ width: 14, height: 14, borderRadius: '50%', background: '#0B0D14' }} /><span style={{ width: 14, height: 14, borderRadius: '50%', background: '#0B0D14' }} /></span>
        : <span style={{ position: 'absolute', top: 16, left: 16, width: 56, height: 96, borderRadius: 24, border: '1.5px solid rgba(255,255,255,.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-around' }}><span style={{ width: 22, height: 22, borderRadius: '50%', background: '#0B0D14' }} /><span style={{ width: 22, height: 22, borderRadius: '50%', background: '#0B0D14' }} /><span style={{ width: 22, height: 22, borderRadius: '50%', background: '#0B0D14' }} /></span>)}
      {l.k === 'crown' && <><span style={{ position: 'absolute', inset: 7, borderRadius: 40, border: '1.5px solid #8FA3FF' }} /><span style={{ position: 'absolute', right: -16, top: '50%', marginTop: -16, width: 12, height: 32, borderRadius: 6, border: '1.5px solid var(--line)', background: 'var(--sf2)' }} /></>}
      {l.k === 'sensor' && <span style={{ width: '62%', height: '56%', borderRadius: '50%', border: '1.5px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#8FA3FF' }} /><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#8FA3FF' }} /></span>}
    </>
  );
  const shape = (l, small) => (
    <div style={{ width: l.w, height: l.h, borderRadius: l.r, background: l.bg, border: '1.5px solid var(--line)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', flex: 'none' }}><Kind l={l} small={small} /></div>
  );
  const hd = { size: C ? 260 : 340, ring: C ? 70 : 90, ringX: C ? 24 : 32, ringY: C ? 138 : 180 };
  const lap = { w: C ? 236 : 420, h: C ? 152 : 270, base: C ? 268 : 480, fs: C ? 18 : 32 };

  return (
    <section id="inside" className="wrap">
      <div style={{ background: 'var(--sf)', border: '1px solid var(--bd)', borderRadius: 32, padding: 'clamp(20px,4vw,48px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div><p className="eyebrow">INSIDE</p><h2 className="h2">{d.title}</h2><p style={{ margin: '8px 0 0', fontSize: 16, color: 'var(--mu)' }}>{d.sub}</p></div>
          <button className="btn-primary" onClick={() => setAnim((a) => !a)} style={{ height: 48, padding: '0 24px' }}>{anim ? 'Reset' : 'Play animation'}</button>
        </div>
        <div role="group" aria-label="Device animation" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '24px 0' }}>
          {Object.entries(INSIDE).map(([k, v]) => <button key={k} className="pill" onClick={() => pickSh(k)} aria-pressed={k === sh} style={{ background: k === sh ? 'var(--tx)' : 'transparent', color: k === sh ? 'var(--solid)' : 'var(--tx)' }}>{v.label}</button>)}
        </div>
        <div style={{ borderRadius: 24, background: 'var(--sf2)', border: '1px solid var(--bd)', overflow: 'hidden' }}>
          <div style={{ minHeight: C ? 0 : 520, padding: C ? '36px 16px' : 0, boxSizing: 'border-box', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {(d.mode === 'h' && !C) && (
              <div style={{ display: 'flex', gap: 25, alignItems: 'flex-start' }}>
                {layers.map((l) => (
                  <div key={l.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, transform: l.tf, transition: 'transform .9s cubic-bezier(.2,.8,.2,1)', zIndex: l.z, position: 'relative' }}>
                    {shape(l, false)}
                    <div style={{ textAlign: 'center', opacity: labelOp, transition: 'opacity .5s .5s', width: 150 }}><div className="disp" style={{ fontSize: 14 }}>{l.name}</div><div style={{ fontSize: 13, color: 'var(--mu)' }}>{l.sub}</div></div>
                  </div>
                ))}
              </div>
            )}
            {asV && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: C ? '100%' : 'auto' }}>
                {layers.map((l) => (
                  <div key={l.name} style={{ display: 'flex', alignItems: 'center', gap: C ? 12 : 28, width: C ? '100%' : 'auto', transform: l.tf, transition: 'transform .9s cubic-bezier(.2,.8,.2,1)', zIndex: l.z, position: 'relative' }}>
                    <div style={{ width: C ? 128 : 240, display: 'flex', justifyContent: 'center', flex: 'none' }}>{shape(l, C)}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: labelOp, transition: 'opacity .5s .5s', width: C ? 'auto' : 400, minWidth: 0, flex: C ? '1 1 0' : 'none' }}>
                      <span style={{ width: C ? 12 : 60, height: 1.5, background: '#8FA3FF', flex: 'none' }} />
                      <span style={{ display: 'flex', flexWrap: 'wrap', columnGap: 12, alignItems: 'baseline', minWidth: 0 }}><span className="disp" style={{ fontSize: C ? 14 : 15 }}>{l.name}</span><span style={{ fontSize: 14, color: 'var(--mu)' }}>{l.sub}</span></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {d.mode === 'buds' && (
              <div style={art}>
                <div style={{ position: 'relative', width: 300, height: 340 }}>
                  {[[-1, 84], [1, 160]].map(([s, left], i) => (
                    <div key={i} style={{ position: 'absolute', left, top: 160, width: 56, height: 110, borderRadius: 30, background: '#EEF0F5', border: '1.5px solid var(--line)', transform: anim ? `translate(${s * 112}px,-70px) rotate(${s * 18}deg)` : 'translate(0,0)', transition: `transform 1s cubic-bezier(.2,.8,.2,1) ${0.3 + i * 0.1}s` }} />
                  ))}
                  <div style={{ position: 'absolute', left: 40, top: 150, width: 220, height: 60, borderRadius: '60px 60px 0 0', background: '#EEF0F5', border: '1.5px solid var(--line)', transformOrigin: '12px 100%', transform: anim ? 'translate(0,-130px) rotate(-5deg)' : 'translate(0,0)', transition: 'transform .8s cubic-bezier(.2,.8,.2,1)' }} />
                  <div style={{ position: 'absolute', left: 40, top: 210, width: 220, height: 110, borderRadius: '0 0 70px 70px', background: '#EEF0F5', border: '1.5px solid var(--line)' }} />
                  <span style={{ position: 'absolute', left: 144, top: 290, width: 12, height: 12, borderRadius: '50%', background: '#8FA3FF' }} />
                </div>
                <Points delay={0.6} />
              </div>
            )}
            {d.mode === 'head' && (
              <div style={art}>
                <div style={{ position: 'relative', width: hd.size, height: hd.size }}>
                  <span className={anim ? 'ring-on' : ''} style={{ position: 'absolute', left: hd.ringX, top: hd.ringY, width: hd.ring, height: hd.ring, borderRadius: '50%', border: '1.5px solid #8FA3FF', opacity: 0 }} />
                  <span className={anim ? 'ring-on' : ''} style={{ position: 'absolute', right: hd.ringX, top: hd.ringY, width: hd.ring, height: hd.ring, borderRadius: '50%', border: '1.5px solid #8FA3FF', opacity: 0, animationDelay: '.6s' }} />
                  <svg width={hd.size} height={hd.size} viewBox="0 0 120 120" aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
                    <path d="M28 72V56a32 32 0 0 1 64 0v16" fill="none" stroke="#3A3F55" strokeWidth="7" strokeLinecap="round" />
                    <rect x="16" y="62" width="22" height="38" rx="10" fill="#3A3F55" style={{ stroke: 'var(--line)', strokeWidth: 0.8 }} />
                    <rect x="82" y="62" width="22" height="38" rx="10" fill="#3A3F55" style={{ stroke: 'var(--line)', strokeWidth: 0.8 }} />
                  </svg>
                </div>
                <Points delay={0.4} />
              </div>
            )}
            {d.mode === 'laptop' && (
              <div style={art}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: lap.w, height: lap.h, borderRadius: '16px 16px 4px 4px', background: '#3A3E4A', border: '1.5px solid var(--line)', padding: 12, boxSizing: 'border-box', transformOrigin: '50% 100%', transform: anim ? 'scaleY(1)' : 'scaleY(.05)', transition: 'transform 1s cubic-bezier(.2,.8,.2,1)' }}>
                    <div style={{ width: '100%', height: '100%', borderRadius: 8, background: '#0B0D14', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: labelOp, transition: 'opacity .6s .7s' }}><span className="disp" style={{ fontSize: lap.fs, letterSpacing: '.06em', color: '#EEF0F6' }}>STO<span style={{ color: '#8FA3FF' }}>RY</span></span></div>
                  </div>
                  <div style={{ width: lap.base, height: 16, borderRadius: '0 0 14px 14px', background: '#3A3E4A', border: '1.5px solid var(--line)' }} />
                </div>
                <Points delay={0.8} />
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12, marginTop: 20 }}>
          {d.specs.map(([k, v]) => <div key={k} style={{ border: '1px solid var(--bd)', borderRadius: 18, padding: '14px 16px' }}><div style={{ fontSize: 13, color: 'var(--mu)' }}>{k}</div><div style={{ fontSize: 16, fontWeight: 500, marginTop: 2 }}>{v}</div></div>)}
        </div>
      </div>
    </section>
  );
}
