/* =========================================================
   BLUMAQ DIAMONDS — store engine
   cart · wishlist · pop-ups · scroll effects · page renderers
   ========================================================= */
(function () {
  'use strict';
  var B = window.BQ, P = B.PRODUCTS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var inr = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
  var byCode = {}; P.forEach(function (p) { byCode[p.c] = p; });
  var catOf = {}; B.CATS.forEach(function (c) { catOf[c.id] = c; });
  var qs = new URLSearchParams(location.search);
  var page = document.body.getAttribute('data-page');
  var isD = function () { return matchMedia('(min-width:900px)').matches; };
  var WA = 'https://wa.me/' + B.WA + '?text=';

  /* ---------- storage (localStorage with memory fallback) ---------- */
  var mem = {};
  var S = {
    get: function (k, d) { try { var v = localStorage.getItem('bq_' + k); return v ? JSON.parse(v) : d; } catch (e) { return mem[k] || d; } },
    set: function (k, v) { mem[k] = v; try { localStorage.setItem('bq_' + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- icons ---------- */
  var IC = {
    heart: '<path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z"/>',
    bag: '<path d="M5 8h14l-1 12.5H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    wa: '<path class="f" d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.6 14.2c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.8-.1 1.5z"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/>',
    play: '<path class="f" d="M8 5.5v13l10.5-6.5z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arr: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arl: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    ship: '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    ret: '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.6"/><path d="M4 4v4.6h4.6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    gem: '<path d="M6 3h12l4 6-10 12L2 9l4-6z"/><path d="M2 9h20M12 21L8 9l4-6 4 6-4 12"/>',
    ex: '<path d="M4 7h13l-3-3M20 17H7l3 3"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 13h18M12 9v12M12 9S10.5 4 8 4.5 7 9 12 9zm0 0s1.5-5 4-4.5S17 9 12 9z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8" r="1.5"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/>',
    star: '<path class="f" d="M12 2.8l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4L2.7 9.5l6.5-.7z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };
  var ic = function (n, c) { return '<svg class="i ' + (c || '') + '" viewBox="0 0 24 24">' + IC[n] + '</svg>'; };
  B.ic = ic;

  /* ---------- pricing (placeholder logic — admin panel later) ---------- */
  var PUR = [{ k: '14 KT', f: 0.86 }, { k: '18 KT', f: 1 }, { k: '22 KT', f: 1.11 }];
  var mrp = function (p) { return Math.round(p.p * 1.12 / 10) * 10; };
  var sized = function (p) { return ['rings', 'bangles', 'bracelets'].indexOf(p.cat) > -1; };
  var link = function (p) { return 'product.html?code=' + encodeURIComponent(p.c); };

  /* ---------- state ---------- */
  var cart = S.get('cart', []), wish = S.get('wish', []), recent = S.get('recent', []);
  function saveCart() { S.set('cart', cart); badges(); }
  function badges() {
    var n = cart.reduce(function (a, i) { return a + i.q; }, 0);
    $$('[data-cartn]').forEach(function (e) { e.textContent = n; e.setAttribute('data-n', n); });
    $$('[data-wishn]').forEach(function (e) { e.textContent = wish.length; e.setAttribute('data-n', wish.length); });
  }
  function toggleWish(code, btn) {
    var i = wish.indexOf(code);
    if (i > -1) { wish.splice(i, 1); toast('Removed from wishlist'); }
    else { wish.unshift(code); toast('Added to wishlist', '<a href="#" data-open="wish">View</a>'); }
    S.set('wish', wish); badges();
    $$('[data-wish="' + code + '"]').forEach(function (b) { b.classList.toggle('on', i < 0); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
  }
  function addCart(code, opt, fromEl) {
    opt = opt || {};
    var p = byCode[code]; if (!p) return;
    var key = code + '|' + (opt.pur || '18 KT') + '|' + (opt.size || '') + '|' + (opt.col || 'Yellow');
    var ex = cart.filter(function (i) { return i.k === key; })[0];
    if (ex) ex.q++; else cart.push({ k: key, c: code, pur: opt.pur || '18 KT', size: opt.size || '', col: opt.col || 'Yellow', q: 1 });
    saveCart(); fly(fromEl);
    toast('Added to cart', '<a href="cart.html">View cart</a>');
  }
  function fly(el) {
    var img = el && (el.closest('.pc,.pdp') || document).querySelector('img');
    var tgt = $$('[data-carticon]').filter(function (t) { return t.offsetParent; })[0];
    if (!img || !tgt) return;
    var a = img.getBoundingClientRect(), b = tgt.getBoundingClientRect();
    var f = img.cloneNode(); f.className = 'fly';
    var w = Math.min(a.width, 160);
    f.style.cssText = 'left:' + (a.left + a.width / 2 - w / 2) + 'px;top:' + (a.top + a.height / 2 - w / 2) + 'px;width:' + w + 'px;height:' + w + 'px';
    document.body.appendChild(f);
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      f.style.left = (b.left + b.width / 2 - 12) + 'px'; f.style.top = (b.top + b.height / 2 - 12) + 'px';
      f.style.width = f.style.height = '24px'; f.style.opacity = '.3'; f.style.borderRadius = '50%';
    }); });
    setTimeout(function () { f.remove(); tgt.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 400 }); }, 820);
  }

  /* ---------- toast ---------- */
  var tEl, tT;
  function toast(msg, act) {
    if (!tEl) { tEl = document.createElement('div'); tEl.className = 'toast'; document.body.appendChild(tEl); }
    tEl.innerHTML = ic('check', 's') + '<span>' + msg + '</span>' + (act || '');
    tEl.classList.add('show'); clearTimeout(tT); tT = setTimeout(function () { tEl.classList.remove('show'); }, 2800);
  }
  B.toast = toast;

  /* ---------- product card ---------- */
  function card(p, i) {
    var w = wish.indexOf(p.c) > -1;
    var t = p.t ? '<span class="tag' + (p.t === 'New' ? ' new' : '') + '">' + p.t + '</span>' : '';
    var b = p.im[1] ? '<img class="b" loading="lazy" src="' + B.img(p.im[1], 560) + '" alt="">' : (B.LIFE[p.cat] ? '<img class="b" loading="lazy" src="' + B.img(B.LIFE[p.cat]) + '" alt="">' : '');
    return '<article class="pc" style="--d:' + ((i || 0) % 4) * 80 + 'ms">' +
      '<a class="im" href="' + link(p) + '"><img class="a" loading="lazy" src="' + B.img(p.im[0], 560) + '" alt="' + p.n + '">' + b + t + '</a>' +
      '<button class="wl' + (w ? ' on' : '') + '" data-wish="' + p.c + '" aria-label="Wishlist">' + ic('heart') + '</button>' +
      '<button class="pv" data-quick="' + p.c + '" aria-label="Quick view">' + ic('eye') + '</button>' +
      '<button class="vc" data-open="vcall" data-code="' + p.c + '">' + ic('video') + 'Video call</button>' +
      '<div class="bd"><h3><a href="' + link(p) + '">' + p.n + '</a></h3>' +
      '<div class="pr"><b>' + inr(p.p) + '</b><s>' + inr(mrp(p)) + '</s></div>' +
      '<div class="ac"><button class="ad" data-add="' + p.c + '">Add to cart</button><button class="en" data-enq="' + p.c + '" aria-label="Enquire">' + ic('wa') + '</button></div></div></article>';
  }
  B.card = card;

  /* ---------- reveal on scroll ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function watch(root) {
    $$('[data-up],[data-zoom],.lines,.lgrid .pc', root).forEach(function (e) {
      if (e.classList.contains('in')) return;
      if (io) io.observe(e); else e.classList.add('in');
    });
  }
  B.watch = watch;

  /* ---------- modal system ---------- */
  var ov = document.createElement('div'); ov.className = 'ov';
  var md = document.createElement('div'); md.className = 'modal'; md.setAttribute('role', 'dialog');
  document.body.appendChild(ov); document.body.appendChild(md);
  function openM(title, sub, body, cls) {
    md.className = 'modal ' + (cls || '');
    md.innerHTML = (title ? '<div class="mh"><div><h3>' + title + '</h3>' + (sub ? '<small>' + sub + '</small>' : '') + '</div><button class="mx" data-close aria-label="Close">' + ic('x', 's') + '</button></div>' : '') + '<div class="mb">' + body + '</div>';
    requestAnimationFrame(function () { ov.classList.add('open'); md.classList.add('open'); });
    document.documentElement.style.overflow = 'hidden'; if (B.lenis) B.lenis.stop();
  }
  function closeM() {
    ov.classList.remove('open'); md.classList.remove('open');
    document.documentElement.style.overflow = ''; if (B.lenis) B.lenis.start();
    var v = $('video', md); if (v) v.pause();
  }
  ov.addEventListener('click', closeM);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeM(); });
  B.openM = openM; B.closeM = closeM;

  function pv(p) { return p ? '<div class="pv"><img src="' + B.img(p.im[0], 560) + '" alt=""><div><b>' + p.n + '</b><small>' + p.c + ' · ' + inr(p.p) + '</small></div></div>' : ''; }
  function fld(id, label, type, ph, pre, extra) {
    return '<div class="fld" data-f="' + id + '"><label for="f-' + id + '">' + label + '</label><div class="in' + (type === 'ta' ? ' ta' : '') + '">' + (pre ? '<span class="pre">' + pre + '</span>' : '') +
      (type === 'ta' ? '<textarea id="f-' + id + '" name="' + id + '" placeholder="' + ph + '"></textarea>' : '<input id="f-' + id + '" name="' + id + '" type="' + type + '" placeholder="' + ph + '" ' + (extra || '') + '>') +
      '</div><div class="er"></div></div>';
  }
  var RX = { name: /^[A-Za-z][A-Za-z .']{1,48}$/, mobile: /^[6-9]\d{9}$/, email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, pin: /^[1-9]\d{5}$/ };
  var MSG = { name: 'Please enter your name', mobile: 'Enter a valid 10-digit Indian mobile number', email: 'Enter a valid email address', pin: 'Enter a valid 6-digit pincode', req: 'This field is required' };
  function validate(form, rules) {
    var ok = true, first;
    Object.keys(rules).forEach(function (k) {
      var w = form.querySelector('[data-f="' + k + '"]'), inp = w.querySelector('input,select,textarea'), v = inp.value.trim(), r = rules[k];
      var bad = r === 'req' ? !v : !RX[r].test(v);
      w.classList.toggle('bad', bad); w.querySelector('.er').textContent = bad ? MSG[r] : '';
      if (bad && ok) { ok = false; first = inp; }
    });
    if (first) first.focus();
    return ok;
  }
  document.addEventListener('input', function (e) {
    if (e.target.matches('input[name=mobile],input[name=pin],input[name=otp]')) e.target.value = e.target.value.replace(/\D/g, '').slice(0, e.target.name === 'otp' ? 4 : e.target.name === 'pin' ? 6 : 10);
    var w = e.target.closest('.fld.bad'); if (w) w.classList.remove('bad');
  });

  /* enquiry */
  function enquiry(code) {
    var p = byCode[code];
    openM('Enquire <b>Now</b>', 'Our diamond consultant will call you within 2 working hours', pv(p) +
      '<form id="enqf" novalidate>' + fld('name', 'Full name *', 'text', 'Your name') + fld('mobile', 'Mobile number *', 'tel', '10-digit mobile', '+91', 'inputmode="numeric"') +
      fld('email', 'Email *', 'email', 'you@email.com') + fld('loc', 'Location *', 'text', 'City / Area') +
      '<label class="chk"><input type="checkbox" checked> Send me updates on WhatsApp</label><button class="btn gold bl" type="submit">Submit enquiry</button></form>');
    $('#enqf').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(this, { name: 'name', mobile: 'mobile', email: 'email', loc: 'req' })) return;
      var f = this, v = function (n) { return f.elements[n].value.trim(); };
      var log = S.get('enq', []); log.push({ t: Date.now(), code: code || '', name: v('name'), mobile: v('mobile'), email: v('email'), loc: v('loc') }); S.set('enq', log);
      var msg = 'Hi Blumaq Diamonds, I would like to enquire' + (p ? ' about ' + p.n + ' (' + p.c + ')' : '') + '.\nName: ' + v('name') + '\nMobile: ' + v('mobile') + '\nEmail: ' + v('email') + '\nLocation: ' + v('loc');
      $('.mb', md).innerHTML = '<div class="ok"><div class="tick">' + ic('check') + '</div><h3>Thank you, ' + v('name').split(' ')[0] + '!</h3><p>Your enquiry has been sent. We\'ll call you on +91 ' + v('mobile') + ' shortly.</p><a class="btn wa bl" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(msg) + '">' + ic('wa', 's') + 'Also send on WhatsApp</a></div>';
    });
  }
  B.enquiry = enquiry;

  /* other pop-ups */
  var POP = {
    login: function () {
      openM('Welcome to <b>Blumaq</b>', 'Login or sign up with your mobile number',
        '<form id="lgf" novalidate>' + fld('mobile', 'Mobile number', 'tel', '10-digit mobile', '+91', 'inputmode="numeric"') +
        '<div id="otpw" hidden>' + fld('otp', 'Enter OTP (demo: any 4 digits)', 'tel', '• • • •', '', 'inputmode="numeric"') + '</div>' +
        '<button class="btn navy bl" type="submit">Get OTP</button><p class="mute" style="font-size:11.5px;text-align:center;margin:12px 0 0">By continuing you agree to our Terms &amp; Privacy Policy</p></form>');
      var step = 0;
      $('#lgf').addEventListener('submit', function (e) {
        e.preventDefault();
        if (!step) { if (!validate(this, { mobile: 'mobile' })) return; step = 1; $('#otpw').hidden = false; this.querySelector('button').textContent = 'Verify & continue'; $('#f-otp').focus(); toast('OTP sent to +91 ' + this.elements.mobile.value); return; }
        if (this.elements.otp.value.length !== 4) { var w = $('[data-f=otp]'); w.classList.add('bad'); w.querySelector('.er').textContent = 'Enter the 4-digit OTP'; return; }
        S.set('user', { m: this.elements.mobile.value }); closeM(); toast('You are logged in');
      });
    },
    pin: function () {
      openM('Check <b>delivery</b>', 'Enter your pincode for delivery date & try-at-home availability',
        '<form id="pinf" novalidate>' + fld('pin', 'Pincode', 'tel', 'e.g. 625020', '', 'inputmode="numeric"') + '<button class="btn navy bl">Check</button></form><div id="pinr" style="margin-top:12px;font-size:13px"></div>');
      $('#pinf').addEventListener('submit', function (e) { e.preventDefault(); if (!validate(this, { pin: 'pin' })) return; var v = this.elements.pin.value; S.set('pin', v); $('#pinr').innerHTML = pinMsg(v); $$('[data-pinlbl]').forEach(function (x) { x.textContent = v; }); });
    },
    sizer: function () {
      var rows = [[10, 15.9, 50], [12, 16.5, 52], [14, 17.2, 54], [16, 17.8, 56], [18, 18.5, 58], [20, 19.1, 60], [22, 19.8, 62], [24, 20.4, 64]];
      openM('Size <b>guide</b>', 'Find your ring size — or ask for a FREE ring sizer',
        '<p style="font-size:13px;color:var(--mute)">Wrap a strip of paper around your finger, mark the overlap and measure the length in mm. Match it to the circumference below.</p>' +
        '<table class="sgtable"><tr><th>Indian size</th><th>Diameter (mm)</th><th>Circumference (mm)</th></tr>' + rows.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</table>' +
        '<a class="btn gold bl" style="margin-top:16px" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Blumaq, please send me a FREE ring sizer.') + '">' + ic('wa', 's') + 'Request free ring sizer</a>', 'wide');
    },
    vcall: function (code) {
      var p = byCode[code];
      openM('Book a <b>video call</b>', 'See the design live with our expert — free, no obligation', pv(p) +
        '<form id="vcf" novalidate>' + fld('name', 'Full name *', 'text', 'Your name') + fld('mobile', 'Mobile number *', 'tel', '10-digit mobile', '+91', 'inputmode="numeric"') +
        '<div class="fld" data-f="slot"><label>Preferred slot *</label><div class="in"><select name="slot"><option value="">Choose a slot</option><option>Today · 11 AM – 1 PM</option><option>Today · 4 PM – 6 PM</option><option>Tomorrow · 11 AM – 1 PM</option><option>Tomorrow · 4 PM – 8 PM</option></select></div><div class="er"></div></div>' +
        '<button class="btn bl" style="background:var(--vid);color:#fff">' + ic('video', 's') + 'Book video call</button></form>');
      $('#vcf').addEventListener('submit', function (e) {
        e.preventDefault(); if (!validate(this, { name: 'name', mobile: 'mobile', slot: 'req' })) return;
        $('.mb', md).innerHTML = '<div class="ok"><div class="tick">' + ic('check') + '</div><h3>Video call booked</h3><p>' + this.elements.slot.value + '. We\'ll WhatsApp you a link on +91 ' + this.elements.mobile.value + '.</p><button class="btn navy bl" data-close>Done</button></div>';
      });
    },
    voucher: function () {
      var V = [['BLUMAQ5', '5% off on diamond value'], ['FIRST2K', '₹2,000 off on first order above ₹40,000'], ['GIFT1K', '₹1,000 off on gifts above ₹20,000']];
      openM('Apply <b>voucher</b>', 'Choose an offer or enter a code',
        '<form id="vof" novalidate>' + fld('code', 'Voucher code', 'text', 'Enter code', '', 'style="text-transform:uppercase"') + '<button class="btn navy bl">Apply</button></form><div class="vlist">' +
        V.map(function (v) { return '<div><span><b>' + v[0] + '</b><br><small class="mute">' + v[1] + '</small></span><button data-vapply="' + v[0] + '">Apply</button></div>'; }).join('') + '</div>');
      $('#vof').addEventListener('submit', function (e) { e.preventDefault(); applyV(this.elements.code.value.trim().toUpperCase(), this); });
    },
    gift: function () {
      var g = S.get('gift', {});
      openM('Add a <b>gift message</b>', 'Free gift wrap & hand-written card',
        '<form id="gff" novalidate>' + fld('to', 'To *', 'text', 'Recipient name') + fld('msg', 'Message', 'ta', 'Write something special (max 200 characters)') + fld('from', 'From *', 'text', 'Your name') + '<button class="btn gold bl">Save message</button></form>');
      var f = $('#gff'); f.elements.to.value = g.to || ''; f.elements.msg.value = g.msg || ''; f.elements.from.value = g.from || '';
      f.addEventListener('submit', function (e) { e.preventDefault(); if (!validate(this, { to: 'req', from: 'req' })) return; S.set('gift', { to: this.elements.to.value, msg: this.elements.msg.value.slice(0, 200), from: this.elements.from.value }); closeM(); toast('Gift message added'); if (page === 'cart') R.cart(); });
    },
    wish: function () {
      var list = wish.map(function (c) { return byCode[c]; }).filter(Boolean);
      openM('My <b>wishlist</b>', list.length + ' saved design' + (list.length === 1 ? '' : 's'),
        list.length ? '<div class="grid">' + list.map(card).join('') + '</div>' : '<div class="ok"><div class="tick">' + ic('heart') + '</div><h3>No favourites yet</h3><p>Tap the heart on any design to save it here.</p><a class="btn gold bl" href="shop.html">Start shopping</a></div>', 'wide');
      $$('.pc', md).forEach(function (e) { e.style.opacity = 1; });
    },
    video: function (src) {
      openM('', '', '<button class="mx" data-close style="position:absolute;z-index:3;top:10px;right:10px;background:rgba(0,0,0,.4)">' + ic('x', 's') + '</button><video src="' + src + '" autoplay loop playsinline controls></video>', 'vid');
    }
  };
  B.POP = POP;
  function pinMsg(v) {
    var local = /^62/.test(v), d = new Date(); d.setDate(d.getDate() + (local ? 2 : 5));
    return '<span style="color:var(--ok)">' + ic('check', 's') + ' Delivery by <b>' + d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + '</b>' + (local ? ' · Try at home available in Madurai' : ' · Free insured shipping') + '</span>';
  }
  function applyV(code, form) {
    var ok = ['BLUMAQ5', 'FIRST2K', 'GIFT1K'].indexOf(code) > -1;
    if (!ok) { if (form) { var w = $('[data-f=code]', form); w.classList.add('bad'); w.querySelector('.er').textContent = 'This voucher code is not valid'; } return; }
    S.set('voucher', code); closeM(); toast('Voucher ' + code + ' applied'); if (page === 'cart') R.cart();
  }

  /* quick view */
  function quick(code) {
    var p = byCode[code], c = catOf[p.cat];
    openM(c.name, p.c, '<div style="display:grid;gap:14px"><div style="border-radius:12px;overflow:hidden;background:var(--tile);aspect-ratio:1"><img src="' + B.img(p.im[0]) + '" alt="" style="width:100%;height:100%;object-fit:cover"></div>' +
      '<div><h3 class="serif" style="font-size:22px;color:var(--navy)">' + p.n + '</h3><p class="mute" style="margin:6px 0 10px;font-size:13px">' + p.d + '</p><div class="pr" style="display:flex;gap:10px;align-items:baseline"><b style="font-size:22px">' + inr(p.p) + '</b><s class="mute">' + inr(mrp(p)) + '</s></div>' +
      '<div class="buy" style="margin-top:14px"><button class="btn navy" data-add="' + p.c + '">' + ic('bag', 's') + 'Add to cart</button><a class="btn gold" href="' + link(p) + '">View details</a></div></div></div>');
  }

  /* share */
  function share(code) {
    var p = byCode[code], url = location.href.split('?')[0].replace(/[^/]*$/, '') + link(p);
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ title: p.n + ' | Blumaq Diamonds', text: p.n + ' — ' + inr(p.p), url: url }).catch(function () {}); return; }
    openM('Share this <b>design</b>', '', pv(p) + '<div class="buy2"><a target="_blank" rel="noopener" class="w" href="' + WA + encodeURIComponent(p.n + ' — ' + url) + '">' + ic('wa', 's') + 'WhatsApp</a>' +
      '<a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '">Facebook</a><button data-copy="' + url + '">' + ic('copy', 's') + 'Copy link</button></div>');
  }

  /* ---------- global click delegation ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-wish],[data-add],[data-enq],[data-quick],[data-open],[data-close],[data-share],[data-copy],[data-vapply],[data-reel]');
    if (!t) return;
    if (t.hasAttribute('data-close')) { e.preventDefault(); closeM(); return; }
    e.preventDefault();
    if (t.dataset.wish) toggleWish(t.dataset.wish, t);
    else if (t.dataset.add) addCart(t.dataset.add, null, t);
    else if (t.hasAttribute('data-enq')) enquiry(t.dataset.enq);
    else if (t.dataset.quick) quick(t.dataset.quick);
    else if (t.dataset.share) share(t.dataset.share);
    else if (t.dataset.copy) { (navigator.clipboard ? navigator.clipboard.writeText(t.dataset.copy) : Promise.reject()).then(function () { toast('Link copied'); }, function () { toast('Copy: ' + t.dataset.copy); }); }
    else if (t.dataset.vapply) applyV(t.dataset.vapply);
    else if (t.dataset.reel) POP.video(t.dataset.reel);
    else if (t.dataset.open && POP[t.dataset.open]) POP[t.dataset.open](t.dataset.code);
  });

  /* ---------- chrome: promo, header, footer, totop ---------- */
  (function () {
    var pis = $$('.promo .pi'), i = 0;
    if (pis.length > 1) setInterval(function () { var a = pis[i]; a.classList.remove('on'); a.classList.add('out'); setTimeout(function () { a.classList.remove('out'); }, 700); i = (i + 1) % pis.length; pis[i].classList.add('on'); }, 3800);
    var h = $('.hdr'), tt = $('.totop');
    var on = function () { var y = window.scrollY; if (h) h.classList.toggle('sc', y > 10); if (tt) tt.classList.toggle('show', y > 900); };
    addEventListener('scroll', on, { passive: true }); on();
    if (tt) tt.addEventListener('click', function () { B.lenis ? B.lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }); });
    $$('.fcol h5').forEach(function (h5) { h5.addEventListener('click', function () { if (!isD()) h5.parentNode.classList.toggle('open'); }); });
    $$('.bnav a').forEach(function (a) { if (a.dataset.p === page) a.classList.add('on'); });
    $$('.navbar a.nl').forEach(function (a) { if (qs.get('cat') && a.href.indexOf('cat=' + qs.get('cat')) > -1) a.classList.add('on'); });
    // header search dropdown (desktop)
    var hs = $('.hsearch input');
    if (hs) {
      var res = $('.sdrop .res');
      hs.addEventListener('input', function () {
        var q = hs.value.trim().toLowerCase();
        res.innerHTML = q.length < 2 ? '' : find(q).slice(0, 5).map(function (p) { return '<a href="' + link(p) + '"><img src="' + B.img(p.im[0], 560) + '" alt="">' + p.n + '<b style="margin-left:auto">' + inr(p.p) + '</b></a>'; }).join('') || '<p class="mute" style="font-size:12.5px">No matches — try "ring" or "jhumka"</p>';
      });
      hs.closest('form').addEventListener('submit', function (e) { e.preventDefault(); location.href = 'shop.html?q=' + encodeURIComponent(hs.value.trim()); });
    }
    badges();
  })();

  function find(q) {
    q = q.toLowerCase().replace(/s\b/g, '');
    return P.filter(function (p) { return (p.n + ' ' + p.c + ' ' + catOf[p.cat].name + ' ' + p.m + ' ' + p.t + (p.br ? ' bridal' : '')).toLowerCase().replace(/s\b/g, '').indexOf(q) > -1; });
  }

  /* ---------- motion: Lenis + GSAP ---------- */
  function motion() {
    var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (window.Lenis && !reduce && page !== 'cart') {
      B.lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      if (window.gsap) { gsap.ticker.add(function (t) { B.lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
      else (function raf(t) { B.lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    if (!window.gsap || !window.ScrollTrigger || reduce) return;
    gsap.registerPlugin(ScrollTrigger);
    if (B.lenis) B.lenis.on('scroll', ScrollTrigger.update);
    // generic parallax: data-par="-15" (percent of own height)
    $$('[data-par]').forEach(function (el) {
      gsap.fromTo(el, { yPercent: -parseFloat(el.dataset.par) }, { yPercent: parseFloat(el.dataset.par), ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // hero: content drift + fade
    var hero = $('.hero');
    if (hero) {
      gsap.to('.hero .hs', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero .hgem', { rotate: 40, scale: .8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }
    // rotate-on-scroll gems
    $$('[data-spin]').forEach(function (el) {
      gsap.fromTo(el, { rotate: -25, scale: .82 }, { rotate: 25, scale: 1.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // bento: tiles scale in with stagger
    var bento = $('.bento');
    if (bento) gsap.from($$('.bt', bento), { y: 60, opacity: 0, scale: .94, duration: 1, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: bento, start: 'top 85%' } });
    // posters: 3D tilt into view
    $$('.posters').forEach(function (r) { gsap.from($$('.poster', r), { rotateY: -25, x: 80, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: r, start: 'top 85%' } }); });
    // price tiles flip
    var pr = $('.prices'); if (pr) gsap.from($$('a', pr), { y: 40, scale: .9, opacity: 0, duration: .8, ease: 'back.out(1.6)', stagger: .07, scrollTrigger: { trigger: pr, start: 'top 88%' } });
    // band text slide
    var band = $('.band'); if (band) gsap.from($$('.band .tx > *'), { x: -40, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: band, start: 'top 75%' } });
    // section headings: letter-space settle
    $$('.sh h2').forEach(function (h) { gsap.from(h, { letterSpacing: '.12em', opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 90%' } }); });
    // reels: rise
    var reels = $('.reels'); if (reels) gsap.from($$('.reel', reels), { y: 80, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: reels, start: 'top 90%' } });
    addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* count-up */
  function counters() {
    $$('[data-count]').forEach(function (el) {
      var end = parseFloat(el.dataset.count), suf = el.dataset.suf || '', run = false;
      var o = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting || run) return; run = true; o.disconnect();
        var t0 = performance.now();
        (function step(t) { var k = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e).toLocaleString('en-IN') + suf; if (k < 1) requestAnimationFrame(step); })(t0);
      }); o.observe(el);
    });
  }

  /* ---------- reusable rails ---------- */
  function rail(el, list) {
    el.innerHTML = list.map(card).join('');
    var w = el.closest('.rail-w'); if (!w) return;
    $$('.rarr button', w.parentNode).forEach(function (b, i) { b.addEventListener('click', function () { el.scrollBy({ left: (i ? 1 : -1) * el.clientWidth * .8, behavior: 'smooth' }); }); });
  }
  function reelsPlay() {
    $$('.reel video').forEach(function (v) {
      var o = new IntersectionObserver(function (es) { es[0].isIntersecting ? v.play().catch(function () {}) : v.pause(); }, { threshold: .5 }); o.observe(v);
    });
  }

  /* =========================================================
     PAGE RENDERERS
     ========================================================= */
  var R = {};

  /* ---------- HOME ---------- */
  R.home = function () {
    // hero slider
    var sl = $$('.hslide'), dots = $$('.hdots button'), cur = 0, tm;
    function go(n) {
      sl[cur].classList.remove('on'); dots[cur].classList.remove('on');
      cur = (n + sl.length) % sl.length; sl[cur].classList.add('on');
      dots[cur].classList.remove('on'); void dots[cur].offsetWidth; dots[cur].classList.add('on');
      clearTimeout(tm); tm = setTimeout(function () { go(cur + 1); }, 6000);
    }
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    $$('.harr button').forEach(function (b, i) { b.addEventListener('click', function () { go(cur + (i ? 1 : -1)); }); });
    var hs = $('.hs'), x0 = null;
    if (hs) {
      hs.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      hs.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });
    }
    if (sl.length) go(0);

    // trending + bridal rails
    var tr = $('#trend'); if (tr) rail(tr, P.filter(function (p) { return p.t === 'Bestseller' || p.t === 'New'; }).slice(0, 14));
    var gi = $('#gifts'); if (gi) rail(gi, P.filter(function (p) { return p.p < 40000; }).sort(function (a, b) { return a.p - b.p; }).slice(0, 12));

    // recommended feed with sticky chips
    var feed = $('#feed'), more = $('#feedmore'), chips = $$('#fchips .chip'), cat = 'all', shown = 0, list = [];
    function build() {
      list = cat === 'all' ? interleave() : P.filter(function (p) { return p.cat === cat; });
      shown = 0; feed.innerHTML = ''; add();
    }
    function interleave() { var g = {}, o = []; P.forEach(function (p) { (g[p.cat] = g[p.cat] || []).push(p); }); var k = Object.keys(g), m = 0; while (o.length < P.length) { k.forEach(function (c) { if (g[c][m]) o.push(g[c][m]); }); m++; } return o; }
    function add() {
      var n = isD() ? 8 : 6, part = list.slice(shown, shown + n);
      feed.insertAdjacentHTML('beforeend', part.map(card).join('')); shown += part.length;
      $$('.pc', feed).forEach(function (e) { e.setAttribute('data-up', ''); }); watch(feed);
      more.style.display = shown < list.length ? '' : 'none';
      more.querySelector('small').textContent = shown + ' of ' + list.length;
    }
    if (feed) {
      chips.forEach(function (c) { c.addEventListener('click', function () {
        chips.forEach(function (x) { x.classList.remove('on'); }); c.classList.add('on'); cat = c.dataset.cat; build();
        var top = $('#recos').getBoundingClientRect().top + scrollY - 70; if (scrollY > top) (B.lenis ? B.lenis.scrollTo(top) : scrollTo({ top: top, behavior: 'smooth' }));
      }); });
      more.querySelector('button').addEventListener('click', add);
      build();
    }
    counters(); reelsPlay();
  };

  /* ---------- SHOP (listing) ---------- */
  R.shop = function () {
    var F = { cat: qs.getAll('cat'), price: qs.get('price') ? [qs.get('price')] : [], metal: qs.get('metal') ? [qs.get('metal')] : [], tag: qs.get('tag') ? [qs.get('tag')] : [], q: qs.get('q') || '' };
    var sort = 'pop', shown = 0, list = [];
    var RANGES = [['u25', 'Under ₹25,000', 0, 25000], ['25-50', '₹25,000 – ₹50,000', 25000, 50000], ['50-1l', '₹50,000 – ₹1 Lakh', 50000, 100000], ['1l-2l', '₹1 – 2 Lakh', 100000, 200000], ['2l', 'Above ₹2 Lakh', 200000, 1e9]];
    var METALS = ['18K Yellow Gold', '18K Rose Gold', '22K Gold'], TAGS = ['Bestseller', 'New', 'Bridal', 'Signature', 'Gift', 'For Him'];
    function cnt(fn) { return P.filter(fn).length; }
    function grp(key, title, items) {
      return '<div class="fgrp"><h5>' + title + '</h5>' + items.map(function (it) {
        return '<label><input type="checkbox" data-fk="' + key + '" value="' + it[0] + '"' + (F[key].indexOf(it[0]) > -1 ? ' checked' : '') + '>' + it[1] + ' <span>(' + it[2] + ')</span></label>';
      }).join('') + '</div>';
    }
    function sideHTML() {
      return grp('cat', 'Category', B.CATS.map(function (c) { return [c.id, c.name, c.count]; })) +
        grp('price', 'Price', RANGES.map(function (r) { return [r[0], r[1], cnt(function (p) { return p.p >= r[2] && p.p < r[3]; })]; })) +
        grp('metal', 'Metal', METALS.map(function (m) { return [m, m, cnt(function (p) { return p.m === m; })]; })) +
        grp('tag', 'Collection', TAGS.map(function (t) { return [t, t, cnt(function (p) { return t === 'Bridal' ? p.br : p.t === t; })]; }));
    }
    var side = $('#side');
    function bindSide(root) {
      $$('input[data-fk]', root).forEach(function (i) { i.addEventListener('change', function () {
        var a = F[i.dataset.fk], ix = a.indexOf(i.value);
        if (i.checked && ix < 0) a.push(i.value); if (!i.checked && ix > -1) a.splice(ix, 1);
        apply(); if (root !== side) side.innerHTML = '<div class="sh5">Filter by</div>' + sideHTML(), bindSide(side);
      }); });
    }
    side.innerHTML = '<div class="sh5">Filter by</div>' + sideHTML(); bindSide(side);
    $('#fbtn').addEventListener('click', function () {
      openM('Filter <b>by</b>', '', '<div id="mside">' + sideHTML() + '</div><div class="buy" style="position:sticky;bottom:-18px;background:#fff;padding:12px 0;margin:0"><button class="btn line" id="fclr">Clear all</button><button class="btn navy" data-close id="fshow">Show results</button></div>');
      bindSide($('#mside')); $('#fclr').addEventListener('click', function () { clearAll(); closeM(); });
      $('#fshow').textContent = 'Show ' + list.length + ' results';
    });
    $('#sort').addEventListener('change', function () { sort = this.value; apply(); });
    function clearAll() { F.cat = []; F.price = []; F.metal = []; F.tag = []; F.q = ''; side.innerHTML = '<div class="sh5">Filter by</div>' + sideHTML(); bindSide(side); apply(); }
    function apply() {
      list = P.filter(function (p) {
        if (F.cat.length && F.cat.indexOf(p.cat) < 0) return false;
        if (F.metal.length && F.metal.indexOf(p.m) < 0) return false;
        if (F.tag.length && !F.tag.some(function (t) { return t === 'Bridal' ? p.br : p.t === t; })) return false;
        if (F.price.length && !F.price.some(function (k) { var r = RANGES.filter(function (x) { return x[0] === k; })[0]; return r && p.p >= r[2] && p.p < r[3]; })) return false;
        if (F.q && find(F.q).indexOf(p) < 0) return false;
        return true;
      });
      if (sort === 'lo') list.sort(function (a, b) { return a.p - b.p; });
      if (sort === 'hi') list.sort(function (a, b) { return b.p - a.p; });
      if (sort === 'new') list.sort(function (a, b) { return (b.t === 'New') - (a.t === 'New'); });
      // title, banner
      var one = F.cat.length === 1 ? catOf[F.cat[0]] : null;
      $('#ltitle').textContent = F.q ? 'Results for “' + F.q + '”' : one ? one.name + ' Jewellery' : F.tag.length === 1 ? F.tag[0] + ' Jewellery' : 'Diamond Jewellery';
      $('#lcount').textContent = list.length + ' Designs';
      $('#bcur').textContent = one ? one.name : 'Shop';
      var bimg = one ? (one.img.indexOf('b:') === 0 ? one.img : (B.LIFE[one.id] || 'b:cut')) : 'b:model-blue3';
      $('#lbimg').src = B.img(bimg);
      $('#lbtitle').innerHTML = one ? 'Diamond <em>' + one.name + '</em>' : 'Every piece, <em>certified</em>';
      // chips
      var tags = [];
      F.cat.forEach(function (c) { tags.push(['cat', c, catOf[c].name]); });
      F.price.forEach(function (c) { tags.push(['price', c, RANGES.filter(function (r) { return r[0] === c; })[0][1]]); });
      F.metal.forEach(function (c) { tags.push(['metal', c, c]); });
      F.tag.forEach(function (c) { tags.push(['tag', c, c]); });
      if (F.q) tags.push(['q', F.q, '“' + F.q + '”']);
      $('#fby').innerHTML = tags.length ? 'Filtered by ' + tags.map(function (t) { return '<button class="x" data-rm="' + t[0] + '|' + t[1] + '">' + t[2] + ' <b>×</b></button>'; }).join('') + '<button class="x" data-rm="all">Clear all</button>' : '';
      $('#fbtn').classList.toggle('act', tags.length > 0);
      shown = 0; $('#grid').innerHTML = ''; more();
      if (B.lenis) setTimeout(function () { ScrollTrigger && ScrollTrigger.refresh(); }, 100);
    }
    $('#fby').addEventListener('click', function (e) {
      var b = e.target.closest('[data-rm]'); if (!b) return;
      if (b.dataset.rm === 'all') return clearAll();
      var s = b.dataset.rm.split('|'); if (s[0] === 'q') F.q = ''; else F[s[0]].splice(F[s[0]].indexOf(s[1]), 1);
      side.innerHTML = '<div class="sh5">Filter by</div>' + sideHTML(); bindSide(side); apply();
    });
    function more() {
      var g = $('#grid'), n = 12, part = list.slice(shown, shown + n), h = '';
      if (!list.length) { g.innerHTML = '<div class="empty"><h3>No designs match</h3><p>Try removing a filter — or tell us what you\'re looking for.</p><button class="btn gold" data-enq>Enquire for a custom design</button></div>'; $('#more').style.display = 'none'; return; }
      part.forEach(function (p, i) {
        h += card(p, i);
        if (shown === 0 && i === 4) h += '<a class="camp" href="#" data-enq><img loading="lazy" src="' + B.img('b:custom') + '" alt=""><div class="tx"><small style="letter-spacing:.2em;text-transform:uppercase;font-size:10px;color:var(--gold2)">Made for you</small><b>Design it <em>your way</em></b><span class="lnk" style="color:#fff;margin-top:6px">Book a consultation ' + ic('arr', 's') + '</span></div></a>';
      });
      g.insertAdjacentHTML('beforeend', h); shown += part.length; watch(g);
      $('#more').style.display = shown < list.length ? '' : 'none';
      $('#more small').textContent = 'Showing ' + shown + ' of ' + list.length;
    }
    $('#more button').addEventListener('click', more);
    // in-store toggle (visual)
    $$('.ltool .tb[data-mode]').forEach(function (b) { b.addEventListener('click', function () { $$('.ltool .tb[data-mode]').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); if (b.dataset.mode === 'store') toast('Showing designs available at our Anna Nagar store'); }); });
    apply();
  };

  /* ---------- PRODUCT ---------- */
  R.product = function () {
    var p = byCode[qs.get('code')] || P[0], c = catOf[p.cat];
    document.title = p.n + ' | ' + c.name + ' | Blumaq Diamonds';
    recent = [p.c].concat(recent.filter(function (x) { return x !== p.c; })).slice(0, 12); S.set('recent', recent);
    var sel = { pur: '18 KT', col: p.m.indexOf('Rose') > -1 ? 'Rose' : 'Yellow', q: 'GH-SI', size: '' };
    var imgs = p.im.slice(); if (B.LIFE[p.cat]) imgs.push(B.LIFE[p.cat]);
    var reel = { rings: 'reel-rings', earrings: 'reel-earrings', jhumkas: 'reel-jhumka', necklaces: 'reel-necklace', pendants: 'reel-diamond', bangles: 'reel-bridal', bracelets: 'reel-diamond', nosepins: 'reel-diamond' }[p.cat];
    var price = function () { var f = PUR.filter(function (x) { return x.k === sel.pur; })[0].f; return p.p * f * (sel.q === 'EF-VVS' ? 1.12 : 1); };
    var sizes = p.cat === 'rings' ? ['8', '10', '12', '14', '16', '18', '20', '22'] : p.cat === 'bangles' ? ['2.2', '2.4', '2.6', '2.8'] : ['6.5 in', '7 in', '7.5 in'];
    var pin = S.get('pin', '');
    var root = $('#pdp');
    root.innerHTML =
      '<div class="gal"><div class="gtrack" id="gt">' + imgs.map(function (im, i) { return '<div class="gslide"><img src="' + B.img(im) + '" alt="' + p.n + ' view ' + (i + 1) + '"' + (i ? ' loading="lazy"' : '') + '><div class="lens" style="background-image:url(' + B.img(im) + ')"></div></div>'; }).join('') +
      '<div class="gslide" data-v><video src="assets/v/' + reel + '.mp4" poster="assets/v/' + reel + '.jpg" muted loop playsinline></video></div></div>' +
      '<button class="wl' + (wish.indexOf(p.c) > -1 ? ' on' : '') + '" data-wish="' + p.c + '">' + ic('heart') + '</button><span class="gcount" id="gc">1 / ' + (imgs.length + 1) + '</span>' +
      '<div class="gthumbs" id="gth">' + imgs.map(function (im, i) { return '<button' + (i ? '' : ' class="on"') + '><img src="' + B.img(im, 560) + '" alt=""></button>'; }).join('') + '<button><img src="assets/v/' + reel + '.jpg" alt=""><span class="pl">' + ic('play', 's') + '</span></button></div>' +
      '<div class="certs">Certified by <span>IGI</span><span>BIS 916</span><span>Dosham-free</span></div></div>' +
      '<div class="pinfo" data-up><div class="bc"><a href="index.html">Home</a> / <a href="shop.html?cat=' + c.id + '">' + c.name + '</a></div>' +
      '<h1>' + p.n + '</h1><div class="code">Product code: ' + p.c + ' · ' + p.m + '</div>' +
      '<div class="pur" id="pur">' + PUR.map(function (x) { return '<button data-k="' + x.k + '"><small>' + x.k + '</small><b>' + inr(p.p * x.f) + '</b><em>Select</em></button>'; }).join('') + '</div>' +
      '<div class="pnote">Price inclusive of GST · Final value confirmed against today\'s gold rate (₹' + B.RATES.gold22.toLocaleString('en-IN') + '/g 22K)</div>' +
      '<div class="prow"><span class="vc">' + ic('video', 's') + '</span>Want a closer look? <button class="lk" data-open="vcall" data-code="' + p.c + '">Book a video call</button></div>' +
      '<div class="pbox"><form class="pin" id="pinf"><label>' + ic('pin', 's') + 'Deliver to</label><div class="ib"><input name="pin" inputmode="numeric" placeholder="Enter pincode" value="' + pin + '"><button>Check</button></div><div class="res" id="pinr">' + (pin ? pinMsg(pin) : '<span class="mute">Check delivery date & try-at-home availability</span>') + '</div></form></div>' +
      '<p class="summ">' + p.d + '</p>' +
      '<div class="cust open"><button type="button" id="custb">Customise this design ' + ic('plus', 's') + '</button><div class="cb"><div><div class="opts">' +
      '<div class="ogrp"><span>Metal</span>' + [['Yellow', '#e0b866'], ['Rose', '#e4a993'], ['White', '#e6e6e6']].map(function (m) { return '<button class="opt' + (sel.col === m[0] ? ' on' : '') + '" data-col="' + m[0] + '"><i style="background:' + m[1] + '"></i>' + m[0] + '</button>'; }).join('') + '</div>' +
      '<div class="ogrp"><span>Diamond</span><button class="opt on" data-dq="GH-SI">GH-SI</button><button class="opt" data-dq="EF-VVS">EF-VVS</button></div></div></div></div></div>' +
      (sized(p) ? '<div class="size"><b>Size</b><select id="sz"><option value="">Select size</option>' + sizes.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select><button class="lk" style="color:#2f6fb7;font-weight:500" data-open="sizer">Size guide · Free sizer</button></div>' : '') +
      '<div class="buy"><button class="btn navy" id="addc">' + ic('bag', 's') + 'Add to cart</button><button class="btn gold" id="buyn">Buy now</button></div>' +
      '<div class="buy2"><button data-enq="' + p.c + '">' + ic('mail', 's') + 'Enquire</button><a class="w" target="_blank" rel="noopener" href="' + WA + encodeURIComponent('Hi Blumaq Diamonds, I\'m interested in ' + p.n + ' (' + p.c + ') — ' + inr(p.p) + '. Please share more details.') + '">' + ic('wa', 's') + 'WhatsApp</a><button data-share="' + p.c + '">' + ic('share', 's') + 'Share</button></div>' +
      '<div class="assure"><div>' + ic('ex') + 'Lifetime exchange</div><div>' + ic('ret') + '15-day returns</div><div>' + ic('shield') + 'Certified & hallmarked</div></div></div>';

    // gallery behaviour
    var gt = $('#gt'), th = $$('#gth button'), slides = $$('.gslide', gt);
    th.forEach(function (b, i) { b.addEventListener('click', function () { gt.scrollTo({ left: gt.clientWidth * i, behavior: 'smooth' }); }); });
    gt.addEventListener('scroll', function () {
      var i = Math.round(gt.scrollLeft / gt.clientWidth); $('#gc').textContent = (i + 1) + ' / ' + slides.length;
      th.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      var v = $('video', gt); if (v) slides[i] === v.parentNode ? v.play().catch(function () {}) : v.pause();
    }, { passive: true });
    slides.forEach(function (s) {
      var l = $('.lens', s); if (!l) return;
      s.addEventListener('mousemove', function (e) { var r = s.getBoundingClientRect(); l.style.backgroundPosition = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; });
    });

    // options
    function refresh() {
      $$('#pur button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === sel.pur); $('b', b).textContent = inr(p.p * PUR.filter(function (x) { return x.k === b.dataset.k; })[0].f * (sel.q === 'EF-VVS' ? 1.12 : 1)); });
      $$('[data-pprice]').forEach(function (e) { e.textContent = inr(price()); });
      $$('[data-ppur]').forEach(function (e) { e.textContent = sel.pur + ' · ' + sel.col + ' Gold · ' + sel.q; });
    }
    $$('#pur button').forEach(function (b) { b.addEventListener('click', function () { sel.pur = b.dataset.k; refresh(); }); });
    $$('[data-col]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-col]').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); sel.col = b.dataset.col; refresh(); }); });
    $$('[data-dq]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-dq]').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); sel.q = b.dataset.dq; refresh(); }); });
    $('#custb').addEventListener('click', function () { this.parentNode.classList.toggle('open'); });
    $('#pinf').addEventListener('submit', function (e) { e.preventDefault(); var v = this.elements.pin.value; if (!RX.pin.test(v)) { $('#pinr').innerHTML = '<span style="color:var(--err)">Enter a valid 6-digit pincode</span>'; return; } S.set('pin', v); $('#pinr').innerHTML = pinMsg(v); });
    function needSize() {
      var sz = $('#sz'); if (!sz) return true;
      if (!sz.value) { sz.classList.remove('bad'); void sz.offsetWidth; sz.classList.add('bad'); sz.focus(); toast('Please select a size'); return false; }
      sel.size = sz.value; sz.classList.remove('bad'); return true;
    }
    function doAdd(el) { if (!needSize()) return false; addCart(p.c, sel, el); return true; }
    $('#addc').addEventListener('click', function () { doAdd(this); });
    $('#buyn').addEventListener('click', function () { if (doAdd(this)) setTimeout(function () { location.href = 'cart.html'; }, 600); });
    $$('[data-padd]').forEach(function (b) { b.addEventListener('click', function () { if ($('#sz') && !$('#sz').value) { (B.lenis ? B.lenis.scrollTo('#sz', { offset: -160 }) : $('#sz').scrollIntoView({ block: 'center' })); setTimeout(needSize, 500); return; } doAdd(b); }); });

    // details (no price breakup table, by design)
    $('#pdet').innerHTML =
      '<div class="tbl"><h4>Product details</h4><dl><dt>Product code</dt><dd>' + p.c + '</dd><dt>Category</dt><dd>' + c.name + '</dd><dt>Metal</dt><dd>' + p.m + '</dd><dt>Diamond</dt><dd>Natural · ' + 'GH colour · SI clarity</dd><dt>Certification</dt><dd>IGI certified · BIS hallmarked</dd><dt>Dosham</dt><dd>Dosham-free diamonds</dd>' + (p.br ? '<dt>Occasion</dt><dd>Bridal · Engagement</dd>' : '') + '</dl>' +
      '<p>Every Blumaq piece is crafted in-house in Madurai, hand-set and quality-checked under 10x magnification. Exact gross weight and diamond carat are shared on enquiry and printed on your certificate.</p></div>' +
      '<div><div class="promise"><h4>The Blumaq promise</h4><div class="pg"><div>' + ic('ex') + 'Lifetime exchange</div><div>' + ic('ret') + '15-day returns</div><div>' + ic('shield') + 'Certified jewellery</div><div>' + ic('ship') + 'Free insured shipping</div></div></div>' +
      '<div class="cert"><h4>Certified by IGI</h4><p>Every diamond comes with an independent International Gemological Institute certificate.</p></div></div>';

    // sticky bars
    $('#pbar').innerHTML = '<div class="pp"><small data-ppur></small><b data-pprice></b></div><button class="btn line sm" data-enq="' + p.c + '" style="height:44px">' + ic('mail', 's') + '</button><button class="btn gold" data-padd>Add to cart</button>';
    $('#pstick').innerHTML = '<div class="nm"><img src="' + B.img(p.im[0], 560) + '" alt="">' + p.n + '</div><div class="pu"><span data-ppur></span><b data-pprice></b></div><button class="btn gold" data-padd>Add to cart</button>';
    $$('#pbar [data-padd],#pstick [data-padd]').forEach(function (b) { b.addEventListener('click', function () { if ($('#sz') && !$('#sz').value) { (B.lenis ? B.lenis.scrollTo('#sz', { offset: -200 }) : $('#sz').scrollIntoView({ block: 'center' })); setTimeout(needSize, 600); return; } doAdd(b); }); });
    var buyEl = $('.buy');
    var sio = new IntersectionObserver(function (es) { var show = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; $('#pbar').classList.toggle('show', show); $('#pstick').classList.toggle('show', show); });
    sio.observe(buyEl);
    refresh();

    // similar + recent
    rail($('#similar'), P.filter(function (x) { return x.cat === p.cat && x.c !== p.c; }).slice(0, 12));
    var rv = recent.slice(1).map(function (x) { return byCode[x]; }).filter(Boolean);
    if (rv.length) rail($('#recent'), rv); else $('#recentw').remove();
  };

  /* ---------- CART / CHECKOUT ---------- */
  R.cart = function () {
    var step = (location.hash || '#cart').slice(1);
    var items = cart.map(function (i) { return { i: i, p: byCode[i.c] }; }).filter(function (x) { return x.p; });
    var unit = function (x) { return x.p.p * PUR.filter(function (k) { return k.k === x.i.pur; })[0].f; };
    var sub = items.reduce(function (a, x) { return a + unit(x) * x.i.q; }, 0);
    var mr = items.reduce(function (a, x) { return a + mrp(x.p) * PUR.filter(function (k) { return k.k === x.i.pur; })[0].f * x.i.q; }, 0);
    var v = S.get('voucher', ''), disc = 0;
    if (v === 'BLUMAQ5') disc = sub * .05; if (v === 'FIRST2K' && sub >= 40000) disc = 2000; if (v === 'GIFT1K' && sub >= 20000) disc = 1000;
    var total = sub - disc, gift = S.get('gift', null);
    var steps = ['cart', 'delivery', 'payment'];
    $$('.steps .st').forEach(function (s, i) { var k = steps.indexOf(step); s.classList.toggle('on', i === k || (step === 'done' && i === 2)); s.classList.toggle('done', i < k || step === 'done'); });
    var main = $('#ckmain'), side = $('#cksum'), bar = $('#ckbar');
    if (step === 'done') {
      var o = S.get('lastorder', {});
      $('#ck').style.display = 'block';
      main.innerHTML = '<div class="done"><div class="tick">' + ic('check') + '</div><h2 class="serif" style="font-size:30px;color:var(--navy)">Order placed!</h2><p class="mute">Order <b>' + (o.no || '') + '</b> · ' + (o.items || 0) + ' item(s) · ' + inr(o.total || 0) + '</p><p class="mute" style="max-width:44ch;margin:0 auto 20px">Our team will call you within 2 working hours to confirm today\'s gold rate, sizing and delivery. A confirmation has been prepared on WhatsApp.</p>' +
        '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn wa" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(o.msg || '') + '">' + ic('wa', 's') + 'Send on WhatsApp</a><a class="btn navy" href="shop.html">Continue shopping</a></div></div>';
      side.innerHTML = ''; bar.style.display = 'none'; return;
    }
    if (!items.length) {
      $('#ck').style.display = 'block';
      main.innerHTML = '<div class="done"><div class="tick">' + ic('bag') + '</div><h2 class="serif" style="font-size:28px;color:var(--navy)">Your cart is empty</h2><p class="mute">Discover certified diamond jewellery crafted in Madurai.</p><a class="btn gold" href="shop.html">Shop now</a></div>';
      side.innerHTML = ''; bar.style.display = 'none'; return;
    }
    $('#ck').style.display = '';
    var summary = '<div class="sum"><h4>Order summary</h4><div class="r"><span>Subtotal</span><span>' + inr(mr) + '</span></div><div class="r d"><span>You save</span><span>− ' + inr(mr - sub) + '</span></div>' +
      (disc ? '<div class="r d"><span>Voucher ' + v + ' <button style="color:var(--err);font-size:11px" id="vrm">remove</button></span><span>− ' + inr(disc) + '</span></div>' : '') +
      '<div class="r"><span>Shipping (insured)</span><span style="color:var(--ok)">FREE</span></div><div class="r t"><span>Total (incl. GST)</span><span>' + inr(total) + '</span></div>' +
      '<button class="vc" data-open="voucher">' + ic('tag', 's') + (v ? 'Change voucher' : 'Apply voucher') + '</button>' +
      '<div class="gm"><span>' + ic('gift', 's') + ' ' + (gift ? 'Gift message for ' + gift.to : 'Buying for a loved one?') + '</span><button data-open="gift">' + (gift ? 'Edit' : 'Add gift message') + '</button></div>' +
      '<div id="ckbtnslot"></div><p class="help">Need help? Call <a href="tel:+918807360600">+91 88073 60600</a> or <a target="_blank" rel="noopener" href="' + WA + 'Hi%20Blumaq%2C%20I%20need%20help%20with%20my%20order">WhatsApp us</a></p></div>';
    side.innerHTML = summary;
    var label = step === 'cart' ? 'Place order' : step === 'delivery' ? 'Continue to payment' : 'Confirm order';
    bar.innerHTML = '<div class="pp"><small>Total</small><b>' + inr(total) + '</b></div><button class="btn gold" id="cknext">' + label + ' ' + ic('arr', 's') + '</button>';
    bar.style.display = '';
    if (isD()) $('#ckbtnslot').appendChild(bar);
    var vrm = $('#vrm'); if (vrm) vrm.addEventListener('click', function () { S.set('voucher', ''); R.cart(); });

    if (step === 'cart') {
      main.innerHTML = '<h2 class="serif" style="font-size:22px;color:var(--navy);margin-bottom:12px">My cart <span class="mute" style="font:400 13px var(--sans)">(' + items.length + ' item' + (items.length > 1 ? 's' : '') + ')</span></h2>' +
        items.map(function (x, k) {
          return '<div class="ci" data-k="' + k + '"><a class="im" href="' + link(x.p) + '"><img src="' + B.img(x.p.im[0], 560) + '" alt=""></a><div><h3>' + x.p.n + '</h3><div class="code">' + x.p.c + ' · ' + x.i.pur + ' · ' + x.i.col + ' Gold' + (x.i.size ? ' · Size ' + x.i.size : '') + '</div>' +
            '<div class="rw"><label>Qty <select data-q="' + k + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<option' + (n === x.i.q ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><b>' + inr(unit(x) * x.i.q) + '</b></div>' +
            '<div class="lk"><button data-rmv="' + k + '">' + ic('trash', 's') + ' Remove</button><button data-mv="' + k + '">' + ic('heart', 's') + ' Move to wishlist</button></div></div></div>';
        }).join('') +
        '<div class="ticks"><span>' + ic('check') + 'Free try-at-home in Madurai</span><span>' + ic('check') + 'Lifetime exchange</span><span>' + ic('check') + 'IGI certificate included</span></div>';
      $$('[data-q]', main).forEach(function (s) { s.addEventListener('change', function () { cart[s.dataset.q].q = +s.value; saveCart(); R.cart(); }); });
      $$('[data-rmv],[data-mv]', main).forEach(function (b) { b.addEventListener('click', function () {
        var k = +(b.dataset.rmv || b.dataset.mv), row = b.closest('.ci');
        if (b.dataset.mv !== undefined && wish.indexOf(cart[k].c) < 0) { wish.unshift(cart[k].c); S.set('wish', wish); }
        row.classList.add('rm'); setTimeout(function () { cart.splice(k, 1); saveCart(); R.cart(); toast(b.dataset.mv !== undefined ? 'Moved to wishlist' : 'Removed from cart'); }, 350);
      }); });
      $('#cknext').onclick = function () { location.hash = 'delivery'; };
    }
    if (step === 'delivery') {
      var a = S.get('addr', {});
      main.innerHTML = '<h2 class="serif" style="font-size:22px;color:var(--navy);margin-bottom:4px">Delivery details</h2><p class="mute" style="margin:0 0 16px;font-size:13px">We deliver insured across India. Madurai customers can also pick up from our Anna Nagar store.</p>' +
        '<form id="adf" class="sum" novalidate>' + fld('name', 'Full name *', 'text', 'Your name') + '<div class="g2">' + fld('mobile', 'Mobile *', 'tel', '10-digit mobile', '+91', 'inputmode="numeric"') + fld('email', 'Email *', 'email', 'you@email.com') + '</div>' +
        fld('addr', 'Address *', 'text', 'House no, street, area') + '<div class="g2">' + fld('pin', 'Pincode *', 'tel', '6 digits', '', 'inputmode="numeric"') + fld('city', 'City *', 'text', 'City') + '</div>' +
        '<label class="chk"><input type="checkbox" name="store"> I\'ll pick up from the Blumaq store, Anna Nagar, Madurai</label></form>';
      var f = $('#adf'); ['name', 'mobile', 'email', 'addr', 'pin', 'city'].forEach(function (k) { if (a[k]) f.elements[k].value = a[k]; });
      if (!a.pin && S.get('pin', '')) f.elements.pin.value = S.get('pin', '');
      $('#cknext').onclick = function () {
        if (!validate(f, { name: 'name', mobile: 'mobile', email: 'email', addr: 'req', pin: 'pin', city: 'req' })) return;
        var o = {}; ['name', 'mobile', 'email', 'addr', 'pin', 'city'].forEach(function (k) { o[k] = f.elements[k].value.trim(); }); o.store = f.elements.store.checked; S.set('addr', o); location.hash = 'payment';
      };
    }
    if (step === 'payment') {
      var ad = S.get('addr', null); if (!ad) { location.hash = 'delivery'; return; }
      main.innerHTML = '<h2 class="serif" style="font-size:22px;color:var(--navy);margin-bottom:12px">Payment</h2>' +
        '<div class="sum" style="margin-bottom:14px;font-size:13px"><h4>Delivering to <button style="float:right;color:#2f6fb7;letter-spacing:0;text-transform:none" onclick="location.hash=\'delivery\'">Change</button></h4><b>' + ad.name + '</b> · +91 ' + ad.mobile + '<br><span class="mute">' + (ad.store ? 'Store pickup — 323, AK Towers, 80 Feet Road, Anna Nagar, Madurai' : ad.addr + ', ' + ad.city + ' – ' + ad.pin) + '</span></div>' +
        '<div class="payopt"><label><input type="radio" name="pay" value="Payment link (UPI / Card / Netbanking)" checked><span><b>Secure payment link</b><small>UPI, cards & netbanking — sent to your WhatsApp after rate confirmation</small></span></label>' +
        '<label><input type="radio" name="pay" value="Pay at store"><span><b>Pay at store</b><small>Visit Anna Nagar, Madurai — try on before you pay</small></span></label>' +
        '<label><input type="radio" name="pay" value="Bank transfer"><span><b>Bank transfer / RTGS</b><small>For high-value orders — details shared by our team</small></span></label>' +
        '<label><input type="radio" name="pay" value="Easy instalments"><span><b>Blumaq Gold Plan · easy instalments</b><small>Pay monthly, get the design you love</small></span></label></div>' +
        '<p class="mute" style="font-size:11.5px;margin-top:12px">' + ic('lock', 's') + ' Final value is confirmed against the day\'s gold rate before any payment is collected.</p>';
      $('#cknext').onclick = function () {
        var pay = $('input[name=pay]:checked').value, no = 'BQ' + Date.now().toString().slice(-7);
        var msg = 'Hi Blumaq Diamonds, I placed order ' + no + ':\n' + items.map(function (x) { return '• ' + x.p.n + ' (' + x.p.c + ', ' + x.i.pur + ', ' + x.i.col + (x.i.size ? ', size ' + x.i.size : '') + ') x' + x.i.q; }).join('\n') + '\nTotal: ' + inr(total) + '\nPayment: ' + pay + '\nName: ' + ad.name + ' · +91 ' + ad.mobile + (gift ? '\nGift message to ' + gift.to + ': ' + gift.msg : '');
        S.set('lastorder', { no: no, total: total, items: items.length, msg: msg });
        var orders = S.get('orders', []); orders.push({ no: no, t: Date.now(), cart: cart, total: total, addr: ad, pay: pay }); S.set('orders', orders);
        cart = []; saveCart(); S.set('voucher', ''); S.set('gift', null); location.hash = 'done';
      };
    }
    scrollTo(0, 0);
  };
  addEventListener('hashchange', function () { if (page === 'cart') R.cart(); });

  /* ---------- SEARCH ---------- */
  R.search = function () {
    var inp = $('#sq'), out = $('#sres'), idle = $('#sidle'), rec = S.get('recentq', []);
    function recents() {
      $('#srec').innerHTML = rec.length ? rec.map(function (q) { return '<button data-q="' + q + '">' + ic('clock', 's') + ' ' + q + '</button>'; }).join('') : '<span class="mute" style="font-size:12.5px">Your searches will show here</span>';
    }
    function run(q, save) {
      q = q.trim(); inp.value = q;
      if (q.length < 2) { out.innerHTML = ''; idle.style.display = ''; $('#scount').textContent = ''; return; }
      idle.style.display = 'none';
      var r = find(q);
      $('#scount').textContent = r.length + ' result' + (r.length === 1 ? '' : 's') + ' for “' + q + '”';
      out.innerHTML = r.length ? r.slice(0, 24).map(card).join('') : '<div class="empty"><h3>No designs found</h3><p>Try "ring", "jhumka", "bridal" or "rose gold" — or ask our experts.</p><button class="btn gold" data-enq>Enquire now</button></div>';
      $$('.pc', out).forEach(function (e) { e.setAttribute('data-up', ''); }); watch(out);
      if (save) { rec = [q].concat(rec.filter(function (x) { return x !== q; })).slice(0, 6); S.set('recentq', rec); recents(); }
    }
    var tm; inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { run(inp.value); }, 180); });
    $('#sform').addEventListener('submit', function (e) { e.preventDefault(); run(inp.value, true); inp.blur(); });
    $('#sclear').addEventListener('click', function () { run(''); inp.focus(); });
    document.addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) run(b.dataset.q, true); });
    $('#srecclr').addEventListener('click', function () { rec = []; S.set('recentq', rec); recents(); });
    recents();
    var pop = $('#spop'); if (pop) rail(pop, P.filter(function (p) { return p.t === 'Bestseller'; }).concat(P.filter(function (p) { return p.t === 'Signature'; })).slice(0, 10));
    if (qs.get('q')) run(qs.get('q'), true); else if (isD()) inp.focus();
  };

  /* ---------- CATEGORY ---------- */
  R.category = function () {
    var steps = [['u25', 'Under 25K'], ['25-50', '25K–50K'], ['50-1l', '50K–1L'], ['1l-2l', '1L–2L']];
    $('#catlist').innerHTML = B.CATS.map(function (c, i) {
      return '<a class="catrow" data-up style="--d:' + (i % 2) * 90 + 'ms" href="shop.html?cat=' + c.id + '"><div class="im"><img loading="lazy" src="' + B.img(c.thumb, 560) + '" alt="' + c.name + '"></div><div class="tx"><h3>' + c.name + '</h3><small>' + c.count + ' designs · from ' + inr(c.min) + '</small>' +
        '<div class="pl">' + steps.map(function (s) { return '<span onclick="event.preventDefault();location.href=\'shop.html?cat=' + c.id + '&price=' + s[0] + '\'" style="font-size:11px;padding:4px 9px;border-radius:12px;background:var(--bg);color:var(--navy)">' + s[1] + '</span>'; }).join('') + '</div></div></a>';
    }).join('');
    watch($('#catlist'));
  };

  /* ---------- CONTACT ---------- */
  R.contact = function () {
    var f = $('#cf');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(f, { name: 'name', mobile: 'mobile', email: 'email', loc: 'req' })) return;
      var v = function (n) { return f.elements[n].value.trim(); };
      var msg = 'Hi Blumaq Diamonds,\nName: ' + v('name') + '\nMobile: ' + v('mobile') + '\nEmail: ' + v('email') + '\nLocation: ' + v('loc') + (v('msg') ? '\nMessage: ' + v('msg') : '');
      var log = S.get('enq', []); log.push({ t: Date.now(), name: v('name'), mobile: v('mobile'), email: v('email'), loc: v('loc'), msg: v('msg') }); S.set('enq', log);
      openM('', '', '<div class="ok" style="padding:20px 0"><div class="tick">' + ic('check') + '</div><h3>Thank you, ' + v('name').split(' ')[0] + '!</h3><p>We\'ll call you on +91 ' + v('mobile') + ' within 2 working hours.</p><a class="btn wa bl" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(msg) + '">' + ic('wa', 's') + 'Also send on WhatsApp</a></div>');
      f.reset();
    });
    counters(); reelsPlay();
  };

  /* ---------- boot ---------- */
  if (R[page]) R[page]();
  watch(document);
  motion();
})();
