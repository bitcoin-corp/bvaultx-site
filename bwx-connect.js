/* Connect bWalletX (client only, no server). Put <span data-bwx-connect></span> in the header and load this after
   @bwalletx/connect's global build (0.9.6 or later). Asks the wallet for your identity key over BRC-100: the bWalletX
   extension or the iPhone/Android app's in-app browser answer straight away; otherwise a QR pairs the phone app (or
   paste the link into web.bwalletx.com). Once connected, bWalletX wears this site's /.well-known/bwalletx-theme.json.
   It is a connection, not a sign-in: nothing here proves who you are to a server.
   Pages that seal to, prove or pay from the key must ask the wallet themselves.

   ONE script for every site (31 Dec 2026), from badvertisingx-site's and One-Shot Comics' versions and the site copies
   before them. A sleeping extension can take a few seconds to open, so the button wakes it when the pointer or focus
   arrives (bindPrewarm), says what is happening before anything is awaited, says "Still opening…" after 4 seconds
   with no answer, and offers Cancel.

   A phone can always be used (31 Dec 2026). On a computer with no bWalletX, Connect opens the QR straight away, with the
   web wallet and Get bWalletX under it. With one, Connect goes straight to it, and "Use my phone" is beside the button
   and again while it waits. On a phone nothing changes: Connect opens the app.

   Options on the slot, all optional:
     data-fg="#5ab8ff" data-on="#000"  brand colours (default gold)
     data-full                         keep "Connect bWalletX" whole on narrow screens (default: "Connect" there)
     data-plain                        the office apps' top row: a wallet icon (/wallet.svg) and the one word Connect,
                                       and only the phone's icon beside it
     data-ways                         a phone's sheet asks which way to connect (the app or the web wallet),
                                       remembering the last way used; a computer's QR gets "More ways to connect",
                                       which opens the same sheet
     data-signin="bdx"                 a site whose pages sign in together with Connect (bDriveX's js/phone.js): the
     data-signin-pages="^/(send)$"     sign-in that comes back with Connect is kept for that page as <prefix>:signed,
                                       and a sign-in started on one of those pages carries on there (<prefix>:where)
   Events: bwalletx:connected { identityKey, wallet } and bwalletx:disconnected, on document. */
// The connect library and this file may load independently (bMusicX is a Next.js app), so wait for both, up to 12 s.
(function boot(n) {
  if (!window.bWalletXConnect || !document.querySelector('[data-bwx-connect]')) { if (n < 60) setTimeout(() => boot(n + 1), 200); return; }
  const C = window.bWalletXConnect;
  const slots = [...document.querySelectorAll('[data-bwx-connect]')];
  const opt = (name) => slots.some((s) => name in s.dataset);
  const optVal = (name) => (slots.find((s) => s.dataset[name]) || { dataset: {} }).dataset[name] || '';
  const STORE = 'bwx:connected';
  const get = () => { try { return localStorage.getItem(STORE); } catch { return null; } };
  const set = (v) => { try { v ? localStorage.setItem(STORE, v) : localStorage.removeItem(STORE); } catch {} };
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const short = (k) => k.slice(0, 6) + '…' + k.slice(-4);
  const css = document.createElement('style');
  css.textContent = `.bwxc{text-decoration:none;display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:0 16px;border-radius:999px;border:1px solid var(--bwxc-edge,rgba(255,210,77,.45));background:var(--bwxc-bg,#0b0b0c);color:var(--bwxc-fg,#ffd24d);font-family:inherit;font-size:14px;font-weight:600;line-height:1;cursor:pointer;white-space:nowrap}
  .bwxc:hover{border-color:var(--bwxc-fg,#ffd24d)}.bwxc:focus-visible{outline:2px solid var(--bwxc-fg,#ffd24d);outline-offset:2px}
  .bwxc.on{background:var(--bwxc-fg,#ffd24d);color:var(--bwxc-on,#000);border-color:transparent}
  .bwxc i{width:8px;height:8px;border-radius:50%;background:currentColor;display:block;flex:none}
  .bwxc{max-width:min(46vw,260px);overflow:hidden;text-overflow:ellipsis}@media(max-width:520px){.bwxc{padding:0 12px}[data-bwx-connect]:not([data-full]) .bwxc .w{display:none}}
  .bwxc-x{margin-left:6px;padding:0 6px;border:0;background:none;color:inherit;opacity:.75;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}.bwxc-x:hover{opacity:1}
  .bwxc-wait{position:absolute;top:calc(100% + 6px);right:0;z-index:60;width:max-content;max-width:260px;padding:8px 10px;border-radius:10px;border:1px solid var(--bwxc-edge,rgba(255,210,77,.45));background:var(--bwxc-bg,#0b0b0c);color:var(--bwxc-fg,#ffd24d);font-size:12px;font-weight:500;line-height:1.35;white-space:normal;text-align:left}
  .bwxc-wait div{display:flex;gap:16px;justify-content:flex-end}.bwxc-wait div+p,.bwxc-wait p+div{margin:8px 0 0}.bwxc-wait p{margin:0}.bwxc-wait .bwxc-x{margin:0;padding:4px 0;opacity:1}
  .bwxc-ph{display:inline-flex;align-items:center;justify-content:center;gap:6px;vertical-align:middle;min-width:38px;min-height:38px;margin-left:4px;padding:0 6px;border:0;border-radius:999px;background:none;color:var(--bwxc-fg,#ffd24d);font:inherit;font-size:13px;line-height:1;white-space:nowrap;cursor:pointer}
  .bwxc-ph:hover span{text-decoration:underline}.bwxc-ph:focus-visible,.bwxc-x:focus-visible{outline:2px solid var(--bwxc-fg,#ffd24d);outline-offset:2px}.bwxc-ph svg{flex:none}
  @media(max-width:1099px){.bwxc-ph span{display:none}}[data-plain] .bwxc-ph span{display:none}
  .bwxc-more{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 18px;margin:12px 0 0;font-size:13px}.bwxc-more a,.bwxc-more button{padding:4px 0;border:0;background:none;color:#e8c766;font:inherit;text-decoration:underline;cursor:pointer}
  .bwx-box p.bwxc-still{margin:10px 0 0;font-size:12.5px;text-align:center}
  @media(max-height:700px){.bwx-ov.bwxc-sheet{padding:10px 16px}.bwxc-sheet .bwx-box{padding:14px 16px}.bwxc-sheet .bwx-box p{margin-bottom:8px}.bwxc-sheet .bwx-qr{padding:8px}.bwxc-sheet .bwx-qr svg{max-width:min(260px,calc(100vh - 340px))}.bwxc-sheet .bwx-code{margin-top:8px;font-size:24px}.bwxc-sheet .bwx-row,.bwxc-sheet .bwxc-more{margin-top:8px}}`;
  document.head.appendChild(css);
  slots.forEach((s) => { if (s.dataset.fg) s.style.setProperty('--bwxc-fg', s.dataset.fg); if (s.dataset.on) s.style.setProperty('--bwxc-on', s.dataset.on); if (s.dataset.fg) s.style.setProperty('--bwxc-edge', s.dataset.fg + '73'); });

  // What this browser remembers of the connection: "<identity key> <pairing>". The pairing is '' for a wallet in this
  // browser; the key is '?' for a phone that hasn't said it yet. (Before 29 Dec 2026: the key alone.)
  const PAIR = 'bwalletx.connect.pairing.v1', SEEN = 'bwx:seen', BACK = 'bwx:back', DAY = 864e5, SETTLE = 1500;
  const paired = () => { try { return JSON.parse(localStorage.getItem(PAIR)).c || ''; } catch { return ''; } };
  const saved = () => { const [k, via = null] = (get() || '').split(' '); return k ? { key: /^0[23][0-9a-f]{64}$/i.test(k) ? k : null, via } : null; };
  const touch = !!window.matchMedia && matchMedia('(pointer: coarse)').matches;

  // ONE wallet control in the nav: Connect, or the name chip once connected. Never "Get bWalletX" in its place: someone
  // with bWalletX only on their phone could not connect then. It is inside the sheet.
  const ua = navigator.userAgent, phone = /iPhone|iPad|Android/i.test(ua);
  const getUrl = /iPhone|iPad|iPod/i.test(ua) ? 'https://bwalletx.com/iphone' : /Android/i.test(ua) ? 'https://bwalletx.com/android'
    : /Chrome\//.test(ua) && !/Edg\/|OPR\//.test(ua) ? 'https://bwalletx.com/extension' : 'https://bwalletx.com/get';
  const hand = touch || phone; // this device is the phone
  const SIGNIN = optVal('signin'), SIGNIN_PAGES = optVal('signinPages');
  const SCAN = 'Scan the QR…', SLOW = 4000, SLOW_TEXT = 'Still opening. If nothing appears, open bWalletX and unlock it.';
  let key = null, handle = null, busy = false, here = false, label = 'Opening your wallet…';
  // here: the bWalletX extension is in this computer's browser, so Connect goes to it and the phone needs its own way in.
  let slow = false, slowTimer = 0, cancel = null; // cancel: ends the wait for the Connect in progress
  let wallet = null, via = null; // via: null when not connected, else as above
  let bad = ''; // a pairing that was refused here
  let turn = 0; // goes up whenever the connection changes: an answer to an older question is not used
  const draw = () => slots.forEach((s) => {
    s.innerHTML = '';
    const plain = 'plain' in s.dataset;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bwxc' + (via !== null ? ' on' : '');
    b.innerHTML = via !== null ? `<i></i>${key ? esc(handle || short(key)) : 'Connected'}` : busy ? esc(label)
      : plain ? '<img src="/wallet.svg" width="17" height="17" alt="">Connect' : 'full' in s.dataset ? 'Connect bWalletX' : 'Connect<span class="w"> bWalletX</span>';
    b.title = via !== null ? 'Connected to bWalletX. Click to disconnect.' : 'Connect your bWalletX';
    b.disabled = busy;
    // A page's own click() on the button (it wants the wallet) never disconnects a phone that hasn't said its name yet.
    b.onclick = via === null ? () => connect() : (e) => (key || e.isTrusted ? disconnect() : learn(wallet, via));
    if (via === null && C.bindPrewarm) C.bindPrewarm(b); // wakes a sleeping extension on hover, focus or touch, before the click
    s.appendChild(b);
    const small = (text, on) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'bwxc-x'; x.textContent = text; x.onclick = on; return x; };
    if (via === null && !busy && here) {
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'bwxc-ph'; x.title = 'Use my phone'; x.setAttribute('aria-label', 'Use my phone');
      x.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg><span>Use my phone</span>';
      x.onclick = usePhone;
      s.appendChild(x);
    }
    const hang = busy && !hand && here && cancel && label !== SCAN; // on a computer the choices hang under the button: the row doesn't move
    if (busy && cancel && !hang) s.appendChild(small('Cancel', () => cancel && cancel()));
    if (hang || (busy && slow)) {
      const w = document.createElement('span');
      w.className = 'bwxc-wait';
      if (slow) { const p = document.createElement('p'); p.setAttribute('role', 'status'); p.textContent = SLOW_TEXT; w.appendChild(p); }
      if (hang) { const d = document.createElement('div'); d.append(small('Use my phone', usePhone), small('Cancel', () => cancel && cancel())); w.appendChild(d); }
      if (getComputedStyle(s).position === 'static') s.style.position = 'relative'; // it hangs under the button
      s.appendChild(w);
    }
  });
  // Public, CORS-open lookup of the bWalletX name (paymail) for an identity key. Shown as the plain name, no $.
  const lookup = async (k) => {
    try {
      const r = await fetch(`https://pay.bwallet.space/api/paymail/lookup?key=${encodeURIComponent(k)}`);
      const j = r.ok ? await r.json() : null;
      if (j && typeof j.paymail === 'string' && key === k) { handle = j.paymail.split('@')[0]; draw(); }
    } catch {}
  };

  function connected(w, v, k = null) {
    const news = k && (k !== key || w !== wallet);
    if (k !== key) handle = null;
    turn++; wallet = w; via = v; key = k;
    const now = `${k || '?'} ${v}`;
    if (get() !== now) set(now);
    draw();
    if (!news) return;
    lookup(k);
    // The wallet rides along for pages that ask it for more (bIdentityX's proof, bRecordX's seal and open).
    document.dispatchEvent(new CustomEvent('bwalletx:connected', { detail: { identityKey: k, wallet: w } }));
  }
  // keep: what is remembered now belongs to a newer connection, made in another tab.
  function off(keep) {
    const was = via !== null;
    turn++; wallet = null; via = null; key = null; handle = null;
    if (!keep) set(null);
    draw();
    if (was) document.dispatchEvent(new CustomEvent('bwalletx:disconnected'));
  }

  // Ask a wallet for its identity key, without holding up the page. Nothing is shown until it answers, unless the page
  // says connected already. NO_ANSWER is a phone that is asleep; anything else (refused, unpaired, ANOTHER_WALLET) ends it.
  let learning = -1; // the turn a question is out for
  async function learn(w, v, after = 0) {
    const t = turn;
    if (learning === t) return;
    learning = t;
    try {
      if (after) await new Promise((r) => setTimeout(r, after));
      if (t !== turn) return;
      const { publicKey } = await w.getPublicKey({ identityKey: true });
      if (t !== turn) return;
      if (!v) seen();
      connected(w, v, publicKey);
    } catch (e) {
      if (t === turn && (v || via !== null) && !(e && e.code === 'NO_ANSWER')) { bad = v; off(); }
    } finally {
      if (learning === t) learning = -1;
    }
  }
  const seen = () => { try { localStorage.setItem(SEEN, Date.now()); } catch {} };
  const lately = () => { try { return Date.now() - localStorage.getItem(SEEN) < DAY - 36e5; } catch { return false; } };

  // The QR's sheet: the library's, with the web wallet and Get bWalletX under it. A phone's is left as it is.
  function qrSheet(asked) {
    const m = C.pairingModal({ title: 'Connect bWalletX' });
    if (hand) return m;
    const onLink = m.onLink;
    // stop() ends the pairing itself, not only its sheet, so a phone that scans late connects nothing. The sheet's own
    // Cancel ends it the same way.
    const end = new AbortController();
    if (m.signal) m.signal.addEventListener('abort', () => end.abort());
    m.signal = end.signal;
    m.stop = () => { end.abort(); m.close(); };
    m.onLink = (link) => {
      onLink(link);
      const box = [...document.querySelectorAll('.bwx-ov > .bwx-box')].pop();
      if (end.signal.aborted) return m.close(); // given up before the QR was ready
      if (!box || !box.querySelector('.bwx-qr')) return;
      box.parentNode.classList.add('bwxc-sheet');
      const p = box.querySelector('p');
      if (p) p.textContent = 'Scan this with bWalletX on your phone.';
      const more = document.createElement('div');
      more.className = 'bwxc-more';
      const a = (text, href) => { const x = document.createElement('a'); x.href = href; x.target = '_blank'; x.rel = 'noopener'; x.textContent = text; more.appendChild(x); };
      a('Use the web wallet', C.webWalletPairUrl ? C.webWalletPairUrl(link) : 'https://web.bwalletx.com');
      if (!here) a('Get bWalletX', getUrl);
      if (opt('ways') && C.chooseWallet) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = 'More ways to connect';
        b.onclick = () => { if (cancel) cancel(); connect('ways'); };
        more.appendChild(b);
      }
      box.appendChild(more);
      if (asked) { // a site can't take back what bWalletX is already showing
        const n = document.createElement('p');
        n.className = 'bwxc-still'; n.textContent = 'If bWalletX is still asking on this computer, close it there.';
        box.appendChild(n);
      }
    };
    return m;
  }

  // "Use my phone": the QR, whatever is on this computer. What this computer's wallet was asked is given up first.
  function usePhone() {
    const asked = busy;
    if (cancel) cancel();
    connect('phone', asked);
  }

  // This computer's bWalletX said yes to a request that was given up. Nothing here uses the answer, so bWalletX is told
  // the site isn't connected to it, unless the person has asked it again since.
  // A phone that had paired is forgotten, unless another pairing has taken its place.
  function tooLate(w, v) {
    if (v) { if (paired() === v && via !== v && w.forget) Promise.resolve(w.forget()).catch(() => {}); return; }
    if (busy || via === '') return;
    try { window.postMessage({ type: 'bwallet:disconnect' }, location.origin); } catch {}
  }

  // The person clicked. A wallet in this browser connects at once; otherwise a QR (or a link, on a phone) pairs one.
  // how: 'phone' always pairs, 'ways' asks which way (data-ways; a phone always asks there).
  async function connect(how, asked) {
    let modal = null, cancelled = false;
    const before = get();
    const mine = ++turn;
    // No answer for SLOW ms: say so. Any word from the connector starts the count again.
    const quiet = () => { clearTimeout(slowTimer); slowTimer = setTimeout(() => { if (busy && turn === mine && !slow && label !== SCAN) { slow = true; draw(); } }, SLOW); };
    const say = (t) => { quiet(); if (busy && turn === mine && (t !== label || slow)) { label = t; slow = false; draw(); } };
    cancel = () => { cancelled = true; turn++; try { modal && (modal.stop || modal.close)(); } catch {} busy = false; slow = false; cancel = null; clearTimeout(slowTimer); draw(); };
    busy = true; slow = false; label = 'Opening your wallet…'; draw(); quiet(); // says something at once, before any await
    const onStatus = (st) => say(st === 'pairing' ? SCAN : st === 'finding' ? 'Opening your wallet…' : 'Approve in bWalletX…');
    // A sign-in on another page that was given up: this one stays here. Nor is one kept from a wallet connected before.
    if (SIGNIN) try { localStorage.removeItem(`${SIGNIN}:where`); sessionStorage.removeItem(`${SIGNIN}:signed`); } catch {}
    try {
      // A phone paired before that never answered: a new link opens bWalletX, the old pairing would only wait for it.
      const p = paired(), s = saved();
      if (touch && p && (p === bad || (s && !s.key && s.via === p)) && C.clearPairing) await C.clearPairing();
      let w, v;
      if (!hand) look(); // alongside, never in front of the wallet
      if (how === 'phone') {
        if (p && C.clearPairing) await C.clearPairing(); // a new QR, not a wait for the phone used before
        if (cancelled) return;
        say(SCAN);
        ({ wallet: w } = await C.pairingOption(() => (modal = qrSheet(asked))).connect({ identity: false }));
        v = paired();
      } else if (opt('ways') && (hand || how === 'ways') && C.discoverWallets && C.chooseWallet) {
        const list = await C.discoverWallets({ pairing: () => (modal = qrSheet()) });
        if (cancelled) return;
        const present = how !== 'ways' && list.find(C.isPresentBwalletX);
        if (!present) { clearTimeout(slowTimer); label = 'Choose a way…'; draw(); } // the sheet is the person's turn, not a wait
        const pick = present || (await C.chooseWallet(list, { title: 'Connect bWalletX' }));
        if (cancelled || !pick) return;
        say(pick.kind === 'pairing' ? SCAN : 'Approve in bWalletX…');
        ({ wallet: w } = await pick.connect({ identity: false }));
        v = pick.kind === 'pairing' ? paired() : '';
      } else {
        modal = qrSheet();
        const r = await C.connectBwalletX({ pairing: modal, onStatus });
        w = r.wallet; v = r.method === 'pairing' ? paired() : '';
      }
      if (cancelled) return v ? tooLate(w, v) : undefined; // a wallet on this computer hasn't been asked anything yet
      if (v && touch) { connected(w, v); learn(w, v, SETTLE); return; } // its bWalletX is behind this page now, and can't answer
      say('Approve in bWalletX…');
      const { publicKey } = await w.getPublicKey({ identityKey: true });
      if (cancelled) return tooLate(w, v);
      if (!v) seen();
      connected(w, v, publicKey);
    } catch (e) {
      if (cancelled) { /* the person cancelled: nothing to say */ }
      else if (e && e.code === 'NOT_FOUND') location.href = getUrl;
      else if (e && e.code === 'RETURNED_IN_ANOTHER_TAB') { /* bWalletX opened a new tab, and it is connected there: see below */ }
      else if (!(e && e.name === 'AbortError')) console.warn('bWalletX connect:', e);
    } finally {
      clearTimeout(slowTimer);
      if (!cancelled) {
        try { modal && modal.close(); } catch {}
        busy = false; slow = false; cancel = null; draw();
        if (via === null && get() && get() !== before) follow(true); // another tab connected meanwhile
      }
    }
  }

  // Take up the connection this browser remembers. Never opens a sheet or a QR, and never asks what a wallet would show
  // a prompt for. fresh: it was made a moment ago (in another tab, or bWalletX has just come back here), so say so at once.
  async function follow(fresh) {
    const s = saved(), p = paired();
    if (!s && !(fresh && p)) { if (via !== null) off(); return; }
    if (s && s.key && via !== null && s.via === via) return connected(wallet, via, s.key);
    const t = ++turn;
    if (!s || s.via) {
      const w = p && C.restorePairing ? await C.restorePairing().catch(() => null) : null;
      if (t !== turn) return;
      if (!w) return off();
      if (s && s.key && s.via === p) return connected(w, p, s.key);
      if (fresh) connected(w, p);
      return learn(w, p, fresh ? SETTLE : 0);
    }
    const f = await C.discoverBwalletX(800).catch(() => null);
    if (t !== turn) return;
    if (f) {
      const a = await Promise.resolve(f.wallet.isAuthenticated({})).catch(() => null);
      if (t !== turn || !a || !a.authenticated) return; // locked: asking would open it
      // bWalletX asks "Reconnect?" when a site it hasn't heard from for a day wants the key: use the one we have.
      return lately() || !s.key ? learn(f.wallet, '') : connected(f.wallet, '', s.key);
    }
    if (s.via === null && p && C.restorePairing) { // remembered before pairings were: it may have been a phone
      const w = await C.restorePairing().catch(() => null);
      if (w && t === turn) learn(w, p);
    }
  }

  function disconnect() {
    const w = wallet, v = via, s = saved();
    // Only this pairing: another tab may have made a newer one, and forget() removes whatever is stored.
    if (v && paired() === v) Promise.resolve(w.forget()).catch(() => { if (paired() === v) C.clearPairing(); });
    else if (v && w.close) w.close();
    // Tell the bWalletX extension this site disconnected, so it stops wearing the site's theme.
    try { window.postMessage({ type: 'bwallet:disconnect' }, location.origin); } catch {}
    off(!!s && s.via !== v);
  }

  // Another tab connected, learned the key, or disconnected.
  addEventListener('storage', (e) => {
    if (busy || (e.key !== STORE && e.key !== null)) return;
    const s = saved();
    if (!s) { if (via !== null) off(); return; } // its pairing may still be stored, while that tab says goodbye to the wallet
    if (s.via !== via || (s.key && s.key !== key)) follow(true);
  });
  // Back on this page, perhaps from bWalletX: a phone that hasn't said its key can answer now.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && via && !key) learn(wallet, via, SETTLE); });

  // bWalletX on a phone comes back after Connect: either through the site's /bwx-phone.js (window.bwxPhone), or to the
  // front page in a new tab with #bwx=… (which the connector takes off the address as it loads). The tab it left may
  // have finished the connection already: then there is nothing here to finish.
  async function returned() {
    const ph = window.bwxPhone;
    if (ph && ph.returning) {
      busy = true; draw();
      const r = await Promise.resolve(ph.returned).catch(() => null);
      busy = false; draw();
      if (r && r.wallet) { connected(r.wallet, paired()); learn(r.wallet, via, SETTLE); return 'done'; }
      return 'fresh';
    }
    if (!(C.hasReturnFragment && C.hasReturnFragment())) return null;
    busy = true; draw();
    const r = await C.resumeReturnedPairing().catch(() => null);
    busy = false; draw();
    if (r) {
      // A page that signs in together with Connect (data-signin): it finishes with this.
      if (r.login && SIGNIN) try { sessionStorage.setItem(`${SIGNIN}:signed`, JSON.stringify(r.login)); } catch {}
      connected(r.wallet, paired(), r.login ? r.login.identityKey : null);
      if (r.page && r.page !== location.origin + location.pathname) { // where Connect was pressed
        try { sessionStorage.setItem(BACK, '1'); } catch {}
        location.replace(r.page);
        return 'done';
      }
      if (!r.login) learn(r.wallet, via, SETTLE);
      return 'done';
    }
    // The tab it left was awake and finished the connection by itself, or bWalletX didn't answer. The person is here
    // now, so a sign-in they started goes on here, on its own page.
    if (SIGNIN && SIGNIN_PAGES) {
      try {
        const w = JSON.parse(localStorage.getItem(`${SIGNIN}:where`));
        localStorage.removeItem(`${SIGNIN}:where`);
        if (w && typeof w.page === 'string' && w.page[0] === '/' && w.page[1] !== '/' && w.page[1] !== '\\' // this site only: a second "/" or a backslash would leave it
          && Date.now() - w.at < 6e5 && new RegExp(SIGNIN_PAGES).test(w.page)) {
          sessionStorage.setItem(BACK, '1');
          location.replace(w.page);
          return 'done';
        }
      } catch {}
    }
    return 'fresh';
  }

  // Is the bWalletX extension in this browser? It answers at once, so "Use my phone" is there from the start.
  function look() {
    return C.discoverBwalletX(800).then((f) => {
      const was = here;
      here = !!f && f.method === 'extension';
      if (here !== was) draw();
    }).catch(() => {});
  }

  draw();
  if (!hand) look();
  (async () => {
    let fresh = false;
    try { fresh = !!sessionStorage.getItem(BACK); sessionStorage.removeItem(BACK); } catch {}
    const r = await returned();
    if (r === 'done') return;
    if (r === 'fresh') fresh = true;
    follow(fresh);
  })();
})(0);
