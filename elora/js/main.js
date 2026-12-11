/* ==========================================================================
   ÉLORA — main.js
   All JavaScript actions for the site live in this single file:
   1. Language switch (English / Arabic, RTL)      6. Sign up / Sign in
   2. Mobile navigation                            7. Contact form
   3. Toast messages                               8. Product sorting
   4. Shopping bag (cart)                          9. Image lightbox
   5. Password helpers                             10. Background music
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
    }
  };

  /* Messages used by JavaScript (page text uses data-en / data-ar in the HTML) */
  const MSG = {
    added:        { en: 'Added to your bag', ar: 'تمت الإضافة إلى حقيبتك' },
    bag:          { en: 'Your bag', ar: 'حقيبتك' },
    bagEmpty:     { en: 'Your bag is empty.', ar: 'حقيبتك فارغة.' },
    total:        { en: 'Total', ar: 'الإجمالي' },
    checkout:     { en: 'Checkout', ar: 'إتمام الشراء' },
    clear:        { en: 'Clear bag', ar: 'تفريغ الحقيبة' },
    remove:       { en: 'Remove', ar: 'حذف' },
    egp:          { en: 'EGP', ar: 'ج.م' },
    close:        { en: 'Close', ar: 'إغلاق' },
    needSignin:   { en: 'Please sign in to complete your order.', ar: 'من فضلك سجّلي الدخول لإتمام الطلب.' },
    orderDone:    { en: 'Thank you! Your order has been received.', ar: 'شكراً لكِ! تم استلام طلبك.' },
    show:         { en: 'Show', ar: 'إظهار' },
    hide:         { en: 'Hide', ar: 'إخفاء' },
    hi:           { en: 'Hi,', ar: 'أهلاً،' },
    signOut:      { en: 'Sign out', ar: 'تسجيل الخروج' },
    signedOut:    { en: 'You have been signed out.', ar: 'تم تسجيل خروجك.' },
    switchTo:     { en: 'العربية', ar: 'English' },
    musicOn:      { en: 'Pause music', ar: 'إيقاف الموسيقى' },
    musicOff:     { en: 'Play music', ar: 'تشغيل الموسيقى' },
    menu:         { en: 'Menu', ar: 'القائمة' },
    strengthLabel:{ en: ['Too weak', 'Weak', 'Good', 'Strong'], ar: ['ضعيفة جداً', 'ضعيفة', 'جيدة', 'قوية'] },
    errName:      { en: 'Please enter your full name (at least 3 letters).', ar: 'من فضلك اكتبي اسمك الكامل (3 أحرف على الأقل).' },
    errEmail:     { en: 'Please enter a valid email address.', ar: 'من فضلك أدخلي بريداً إلكترونياً صحيحاً.' },
    errPass:      { en: 'Use at least 8 characters with a letter and a number.', ar: 'استخدمي 8 أحرف على الأقل مع حرف ورقم.' },
    errPassEmpty: { en: 'Please enter your password.', ar: 'من فضلك أدخلي كلمة المرور.' },
    errConfirm:   { en: 'The passwords do not match.', ar: 'كلمتا المرور غير متطابقتين.' },
    errMessage:   { en: 'Please write a message (at least 10 characters).', ar: 'من فضلك اكتبي رسالة (10 أحرف على الأقل).' },
    errExists:    { en: 'An account with this email already exists. Try signing in.', ar: 'يوجد حساب بهذا البريد بالفعل. جرّبي تسجيل الدخول.' },
    errLogin:     { en: 'Email or password is incorrect.', ar: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' },
    errNoAccount: { en: 'No account found with this email. Please create one first.', ar: 'لا يوجد حساب بهذا البريد. من فضلك أنشئي حساباً أولاً.' },
    okSignup:     { en: 'Your account has been created. Welcome to ÉLORA!', ar: 'تم إنشاء حسابك. أهلاً بكِ في ÉLORA!' },
    okSignin:     { en: 'Welcome back! Taking you to the home page…', ar: 'أهلاً بعودتكِ! سننقلك إلى الصفحة الرئيسية…' },
    okContact:    { en: 'Thank you! Your message has been sent. We will get back to you soon.', ar: 'شكراً لكِ! تم إرسال رسالتك وسنرد عليكِ قريباً.' },
    pieces:       { en: 'pieces', ar: 'قطعة' }
  };

  let lang = store.get('elora_lang', 'en') === 'ar' ? 'ar' : 'en';
  const tr = (key) => MSG[key][lang];

  /* ======================================================================
     1. Language switch (English <-> Arabic)
     ====================================================================== */
  function applyLang() {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';

    $$('[data-en][data-ar]').forEach((el) => { el.textContent = el.dataset[lang]; });
    $$('[data-ph-en]').forEach((el) => { el.placeholder = lang === 'ar' ? el.dataset.phAr : el.dataset.phEn; });
    $$('[data-label-en]').forEach((el) => { el.setAttribute('aria-label', lang === 'ar' ? el.dataset.labelAr : el.dataset.labelEn); });
    $$('.lang-toggle').forEach((btn) => { btn.textContent = tr('switchTo'); });
    $$('.password-toggle').forEach((btn) => {
      const input = btn.parentElement.querySelector('input');
      btn.textContent = input && input.type === 'text' ? tr('hide') : tr('show');
    });

    $$('[data-key]').forEach((el) => { if (el.dataset.key) el.textContent = tr(el.dataset.key); });

    updateAuthUI();
    renderCart();
    updateMusicLabel();
    updateStrength();
    updateCounts();
  }

  function setLang(next) {
    lang = next;
    store.set('elora_lang', lang);
    applyLang();
  }

  function initLang() {
    $$('.lang-toggle').forEach((btn) => {
      btn.addEventListener('click', () => setLang(lang === 'en' ? 'ar' : 'en'));
    });
  }

  /* ======================================================================
     2. Mobile navigation
     ====================================================================== */
  function initNav() {
    const toggle = $('.nav-toggle');
    const nav = $('#site-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ======================================================================
     3. Toast messages
     ====================================================================== */
  let toastEl = null;
  let toastTimer = null;
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  /* ======================================================================
     4. Shopping bag (cart)
     ====================================================================== */
  let cart = store.get('elora_cart', []);
  let cartDialog = null;

  const money = (n) => Number(n).toLocaleString('en-US');

  function saveCart() {
    store.set('elora_cart', cart);
    renderCart();
  }

  function addToCart(item) {
    const found = cart.find((c) => c.id === item.id);
    if (found) { found.qty += 1; } else { cart.push(Object.assign({ qty: 1 }, item)); }
    saveCart();
    toast(tr('added'));
  }

  function buildCartDialog() {
    cartDialog = document.createElement('dialog');
    cartDialog.className = 'cart-dialog';
    cartDialog.setAttribute('aria-labelledby', 'cart-title');
    cartDialog.innerHTML =
      '<div class="cart-head"><h2 id="cart-title"></h2></div>' +
      '<button type="button" class="dialog-close" data-close></button>' +
      '<div class="cart-body"></div>' +
      '<div class="cart-foot">' +
        '<div class="cart-total"><span class="cart-total-label"></span><span class="cart-total-value"></span></div>' +
        '<button type="button" class="btn btn--block cart-checkout"></button>' +
        '<button type="button" class="cart-clear"></button>' +
      '</div>';
    document.body.appendChild(cartDialog);

    $('[data-close]', cartDialog).addEventListener('click', () => cartDialog.close());
    cartDialog.addEventListener('click', (e) => { if (e.target === cartDialog) cartDialog.close(); });
    $('.cart-clear', cartDialog).addEventListener('click', () => { cart = []; saveCart(); });
    $('.cart-checkout', cartDialog).addEventListener('click', checkout);
  }

  function renderCart() {
    const count = cart.reduce((sum, c) => sum + c.qty, 0);
    $$('.cart-count').forEach((badge) => {
      badge.textContent = count;
      badge.dataset.empty = count === 0 ? 'true' : 'false';
    });
    if (!cartDialog) return;

    $('#cart-title', cartDialog).textContent = tr('bag');
    const closeBtn = $('[data-close]', cartDialog);
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', tr('close'));
    $('.cart-total-label', cartDialog).textContent = tr('total');
    $('.cart-checkout', cartDialog).textContent = tr('checkout');
    $('.cart-clear', cartDialog).textContent = tr('clear');

    const body = $('.cart-body', cartDialog);
    body.textContent = '';
    if (cart.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'cart-empty';
      empty.textContent = tr('bagEmpty');
      body.appendChild(empty);
    }

    cart.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cart-item';

      const img = document.createElement('img');
      img.src = item.img;
      img.alt = item.name;

      const info = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = item.name;
      const price = document.createElement('small');
      price.textContent = money(item.price) + ' ' + tr('egp');

      const qty = document.createElement('div');
      qty.className = 'qty';
      const minus = document.createElement('button');
      minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', '−');
      const num = document.createElement('span');
      num.textContent = item.qty;
      const plus = document.createElement('button');
      plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', '+');
      minus.addEventListener('click', () => {
        item.qty -= 1;
        if (item.qty <= 0) cart = cart.filter((c) => c.id !== item.id);
        saveCart();
      });
      plus.addEventListener('click', () => { item.qty += 1; saveCart(); });
      qty.append(minus, num, plus);
      info.append(title, price, qty);

      const side = document.createElement('div');
      const line = document.createElement('strong');
      line.textContent = money(item.price * item.qty);
      const rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'cart-remove'; rm.textContent = tr('remove');
      rm.addEventListener('click', () => { cart = cart.filter((c) => c.id !== item.id); saveCart(); });
      side.append(line, document.createElement('br'), rm);

      row.append(img, info, side);
      body.appendChild(row);
    });

    const total = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
    $('.cart-total-value', cartDialog).textContent = money(total) + ' ' + tr('egp');
    $('.cart-checkout', cartDialog).disabled = cart.length === 0;
    $('.cart-clear', cartDialog).hidden = cart.length === 0;
  }

  function checkout() {
    if (cart.length === 0) return;
    if (!getSession()) {
      toast(tr('needSignin'));
      setTimeout(() => { window.location.href = 'signin.html'; }, 1300);
      return;
    }
    cart = [];
    saveCart();
    cartDialog.close();
    toast(tr('orderDone'));
  }

  function initCart() {
    buildCartDialog();
    renderCart();

    $$('.cart-btn').forEach((btn) => btn.addEventListener('click', () => cartDialog.showModal()));

    $$('.product').forEach((card) => {
      const btn = $('.add-to-cart', card);
      if (!btn) return;
      btn.addEventListener('click', () => {
        addToCart({
          id: card.dataset.id,
          name: card.dataset.name,
          price: Number(card.dataset.price),
          img: card.dataset.img
        });
      });
    });
  }

  /* ======================================================================
     5. Password helpers (show/hide + strength meter)
     ====================================================================== */
  function initPasswordToggles() {
    $$('.password-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = btn.parentElement.querySelector('input');
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? tr('hide') : tr('show');
        btn.setAttribute('aria-pressed', String(show));
      });
    });
  }

  function passwordScore(pw) {
    let score = 0;
    if (pw.length >= 8) score += 1;
    if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) score += 1;
    if (pw.length >= 12 || /[^A-Za-z0-9]/.test(pw)) score += 1;
    return pw.length === 0 ? -1 : score;
  }

  function updateStrength() {
    const meter = $('.strength');
    const input = $('#password');
    if (!meter || !input) return;
    const score = passwordScore(input.value);
    meter.dataset.level = score < 0 ? '0' : String(Math.max(score, 1));
    const label = $('.strength-label', meter);
    label.textContent = score < 0 ? '' : tr('strengthLabel')[score];
  }

  /* ======================================================================
     6. Sign up / Sign in  (demo only: data is kept in this browser)
     ====================================================================== */
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  async function hashPassword(pw) {
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) { /* fall through */ }
    return btoa(unescape(encodeURIComponent(pw)));
  }

  function getSession() {
    try {
      const raw = sessionStorage.getItem('elora_session') || localStorage.getItem('elora_session');
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function setSession(user, remember) {
    const data = JSON.stringify({ name: user.name, email: user.email });
    try {
      if (remember) { localStorage.setItem('elora_session', data); sessionStorage.removeItem('elora_session'); }
      else { sessionStorage.setItem('elora_session', data); localStorage.removeItem('elora_session'); }
    } catch (e) { /* ignore */ }
  }
  function clearSession() {
    try { sessionStorage.removeItem('elora_session'); localStorage.removeItem('elora_session'); } catch (e) { /* ignore */ }
  }

  function setError(input, key) {
    const holder = input.closest('.field');
    const slot = holder && $('.field-error', holder);
    if (slot) { slot.textContent = key ? tr(key) : ''; slot.dataset.key = key || ''; }
    if (key) { input.setAttribute('aria-invalid', 'true'); } else { input.removeAttribute('aria-invalid'); }
  }

  function showStatus(form, type, key) {
    const box = $('.form-status', form);
    if (!box) return;
    box.className = 'form-status is-visible ' + (type === 'ok' ? 'is-ok' : 'is-error');
    box.dataset.key = key;
    box.textContent = tr(key);
  }

  function updateAuthUI() {
    const session = getSession();
    $$('[data-auth-link]').forEach((link) => {
      if (session) {
        link.textContent = tr('signOut');
        link.setAttribute('href', '#');
        link.dataset.signedIn = 'true';
      } else {
        link.textContent = link.dataset[lang];
        link.setAttribute('href', 'signin.html');
        delete link.dataset.signedIn;
      }
    });
    $$('.hello').forEach((el) => {
      el.textContent = session ? tr('hi') + ' ' + session.name.split(' ')[0] : '';
    });
  }

  function initAuthLink() {
    $$('[data-auth-link]').forEach((link) => {
      link.addEventListener('click', (e) => {
        if (link.dataset.signedIn === 'true') {
          e.preventDefault();
          clearSession();
          updateAuthUI();
          toast(tr('signedOut'));
        }
      });
    });
  }

  function initSignup() {
    const form = $('#signupForm');
    if (!form) return;
    const name = $('#fullname', form);
    const email = $('#email', form);
    const pw = $('#password', form);
    const confirm = $('#confirm_password', form);

    pw.addEventListener('input', updateStrength);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let ok = true;
      const check = (input, bad, key) => { setError(input, bad ? key : ''); if (bad) ok = false; };

      check(name, name.value.trim().length < 3, 'errName');
      check(email, !emailOk(email.value.trim()), 'errEmail');
      check(pw, !(pw.value.length >= 8 && /[A-Za-z]/.test(pw.value) && /\d/.test(pw.value)), 'errPass');
      check(confirm, confirm.value !== pw.value || confirm.value === '', 'errConfirm');
      if (!ok) return;

      const users = store.get('elora_users', []);
      const mail = email.value.trim().toLowerCase();
      if (users.some((u) => u.email === mail)) { showStatus(form, 'error', 'errExists'); return; }

      const user = { name: name.value.trim(), email: mail, hash: await hashPassword(pw.value) };
      users.push(user);
      store.set('elora_users', users);
      setSession(user, true);
      showStatus(form, 'ok', 'okSignup');
      setTimeout(() => { window.location.href = 'index.html'; }, 1400);
    });
  }

  function initSignin() {
    const form = $('#loginForm');
    if (!form) return;
    const email = $('#email', form);
    const pw = $('#password', form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let ok = true;
      setError(email, emailOk(email.value.trim()) ? '' : 'errEmail');
      if (!emailOk(email.value.trim())) ok = false;
      setError(pw, pw.value ? '' : 'errPassEmpty');
      if (!pw.value) ok = false;
      if (!ok) return;

      const users = store.get('elora_users', []);
      const user = users.find((u) => u.email === email.value.trim().toLowerCase());
      if (!user) { showStatus(form, 'error', 'errNoAccount'); return; }
      if (user.hash !== (await hashPassword(pw.value))) { showStatus(form, 'error', 'errLogin'); return; }

      setSession(user, $('#remember', form).checked);
      showStatus(form, 'ok', 'okSignin');
      setTimeout(() => { window.location.href = 'index.html'; }, 1200);
    });
  }

  /* ======================================================================
     7. Contact form
     ====================================================================== */
  function initContact() {
    const form = $('#contactForm');
    if (!form) return;
    const name = $('#fullname', form);
    const email = $('#email', form);
    const msg = $('#message', form);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      const check = (input, bad, key) => { setError(input, bad ? key : ''); if (bad) ok = false; };
      check(name, name.value.trim().length < 3, 'errName');
      check(email, !emailOk(email.value.trim()), 'errEmail');
      check(msg, msg.value.trim().length < 10, 'errMessage');
      if (!ok) return;

      const inbox = store.get('elora_messages', []);
      inbox.push({ name: name.value.trim(), email: email.value.trim(), message: msg.value.trim(), date: new Date().toISOString() });
      store.set('elora_messages', inbox);
      form.reset();
      showStatus(form, 'ok', 'okContact');
    });
  }

  /* ======================================================================
     8. Product sorting + counters
     ====================================================================== */
  function updateCounts() {
    $$('[data-count-for]').forEach((el) => {
      const grid = $(el.dataset.countFor);
      if (grid) el.textContent = grid.children.length + ' ' + tr('pieces');
    });
  }

  function initSort() {
    const select = $('#sort');
    const grid = $('#productGrid');
    if (!select || !grid) return;
    Array.from(grid.children).forEach((card, i) => { card.dataset.order = i; });

    select.addEventListener('change', () => {
      const cards = Array.from(grid.children);
      const mode = select.value;
      cards.sort((a, b) => {
        if (mode === 'low') return a.dataset.price - b.dataset.price;
        if (mode === 'high') return b.dataset.price - a.dataset.price;
        return a.dataset.order - b.dataset.order;
      });
      cards.forEach((c) => grid.appendChild(c));
    });
  }

  /* ======================================================================
     9. Image lightbox (home page gallery)
     ====================================================================== */
  function initLightbox() {
    const items = $$('[data-lightbox]');
    if (!items.length) return;

    const box = document.createElement('dialog');
    box.className = 'lightbox';
    box.innerHTML = '<button type="button" class="lightbox-close">×</button><img alt="">';
    document.body.appendChild(box);
    const big = $('img', box);
    const closeBtn = $('.lightbox-close', box);

    closeBtn.addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });

    items.forEach((btn) => {
      btn.addEventListener('click', () => {
        const img = $('img', btn);
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        closeBtn.setAttribute('aria-label', tr('close'));
        box.showModal();
      });
    });
  }

  /* ======================================================================
     10. Background music (starts only when the visitor presses play)
     ====================================================================== */
  let music = null;
  let musicBtn = null;

  function updateMusicLabel() {
    if (!musicBtn) return;
    const label = $('span', musicBtn);
    const playing = !music.paused;
    label.textContent = playing ? tr('musicOn') : tr('musicOff');
    musicBtn.setAttribute('aria-pressed', String(playing));
  }

  function initMusic() {
    music = new Audio('audio/elora-ambient.mp3');
    music.loop = true;
    music.preload = 'none';
    music.volume = 0.5;

    musicBtn = document.createElement('button');
    musicBtn.type = 'button';
    musicBtn.className = 'music-btn';
    musicBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg><span></span>';
    document.body.appendChild(musicBtn);

    musicBtn.addEventListener('click', () => {
      if (music.paused) {
        const attempt = music.play();
        if (attempt && attempt.catch) attempt.catch(() => {});
      } else {
        music.pause();
      }
    });
    music.addEventListener('play', updateMusicLabel);
    music.addEventListener('pause', updateMusicLabel);
    updateMusicLabel();
  }

  /* ======================================================================
     Redirect helper for the old Arabic page (language.html)
     ====================================================================== */
  function initRedirect() {
    const target = document.body.dataset.redirectLang;
    if (!target) return;
    store.set('elora_lang', target);
    window.location.replace('index.html');
  }

  /* ---------- start ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.redirectLang) { initRedirect(); return; }
    initLang();
    initNav();
    initCart();
    initPasswordToggles();
    initAuthLink();
    initSignup();
    initSignin();
    initContact();
    initSort();
    initLightbox();
    initMusic();
    applyLang();
  });
})();
