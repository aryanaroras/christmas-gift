(() => {
  const $ = s => document.querySelector(s), cfg = window.SITE || {};
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 60) : ms));
  const OUT = 'cubic-bezier(.16,1,.3,1)', DROP = 'cubic-bezier(.5,0,.75,.4)';
  const anim = (el, frames, o) => el.animate(frames, { fill: 'forwards', easing: OUT, ...o, duration: calm ? 1 : o.duration, delay: calm ? 0 : o.delay || 0 }).finished.catch(() => {});

  // ---------- what people can choose
  const WRAPS = {
    denim: 'My jacket: black denim, two pink stripes.',
    velvet: "Santa's coat, minus the Santa.",
    knit: 'My cream turtleneck, ribbed and warm.',
    gold: 'Gold foil. Loud when you open it.',
    spruce: 'Forest green with little gold stars.'
  };
  const ITEMS = {
    coffee: ['Coffee', 'Hot, foamy, with a heart on top.', "How should I drink it? And what are we talking about over this coffee?"],
    song: ['A song', 'The one that makes you think of me.', 'Which song, and why that one?'],
    secret: ['A secret', 'Sealed with wax. I tell no one.', "Something you've never told me."],
    hug: ['A hug', 'The long kind. No patting.', 'Say the thing you would say mid-hug.'],
    wish: ['A wish', 'Hang it on my tree.', 'What do you wish for me next year?']
  };

  // ---------- what I text back
  const WISHES = [
    ['{n}, next year is going to be gentle with you. Let it.', '🤍🕊️'],
    ['Somebody is really glad you exist. Hi, it\'s me.', '🫶❤️'],
    ['Slow mornings, loud laughs, people who stay. That\'s your year, {n}.', '🌅💛'],
    ['Be as kind to yourself as you just were to me.', '🧣❤️'],
    ['Take the trip. Wear the jacket. Say the thing. It\'s your turn now.', '✨🧡'],
    ['Whatever felt heavy this year, you can put it down here.', '🕯️🤍'],
    ['Good things are already walking towards you. Leave the door open.', '🏡✨'],
    ['You deserve the kind of love that texts back. Like this.', '💌❤️'],
    ['{n}, you make ordinary days feel warm. Keep some of that for yourself.', '☀️🧡'],
    ['Stay soft, stay loud, stay a little dramatic. It suits you.', '💃💖'],
    ['May your people be close and your heart be light, all year long.', '🫂💛'],
    ['One day you\'ll look back and be so proud of how you kept going.', '🌟🤍']
  ];
  const WISH_FOR = {
    coffee: ['Next coffee is on me, {n}. Come with stories, stay till they close.', '☕❤️'],
    song: ['Playing it right now, {n}. May your whole year sound this good.', '🎶💛'],
    secret: ['Safe with me, {n}. You never have to carry things alone.', '🤫🤍'],
    hug: ['Got it, {n}. Holding on for ten extra seconds. This one\'s back for you.', '🫂❤️'],
    wish: ['It\'s on my tree, {n}. I made one for you too, and I think it comes true.', '🎄💫']
  };

  // ---------- gift box made of stacked photos
  const src = (k, p) => `img/box-${k}-${p}.webp`;
  const pic = (cls, s) => { const i = new Image(); i.className = cls; i.alt = ''; i.decoding = 'async'; if (s) i.src = s; return i; };
  function Gift(el) {
    const g = { el, back: pic('g-back'), item: pic('g-item'), front: pic('g-front'), lid: pic('g-lid'), closed: pic('g-closed') };
    const steam = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    steam.setAttribute('class', 'steam'); steam.setAttribute('viewBox', '0 0 200 200');
    steam.innerHTML = '<path d="M86 34q-12-12 0-24t0-24"/><path d="M102 30q12-12 0-24t0-26"/><path d="M118 36q-10-12 2-24t-2-22"/>';
    el.append(g.back, g.item, steam, g.front, g.lid, g.closed);
    g.wrap = k => { g.k = k; g.front.src = src(k, 'front'); g.lid.src = src(k, 'lid'); g.closed.src = src(k, 'closed'); g.back.src = 'img/box-back.webp'; return Promise.all([g.front, g.lid, g.closed, g.back].map(i => i.decode().catch(() => {}))); };
    g.put = i => { g.i = i; g.item.src = `img/item-${i}.webp`; return g.item.decode().catch(() => {}); };
    g.steam = on => steam.classList.toggle('on', on);
    g.open = async fast => { el.classList.add('open'); g.item.style.opacity = 0; await anim(g.lid, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-43%) rotate(-7deg)', opacity: 1 }], { duration: fast ? 1 : 340 }); };
    g.drop = async (ms = 560) => {
      g.item.getAnimations().forEach(a => a.cancel());
      await anim(g.item, [{ opacity: 0, transform: 'translateY(-95%) scale(.8) rotate(-10deg)' }, { opacity: 1, transform: 'translateY(-58%) scale(1.06) rotate(3deg)', offset: .55, easing: DROP }, { opacity: 1, transform: 'none' }], { duration: ms });
    };
    g.close = async () => {
      g.steam(false);
      anim(g.item, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(24%) scale(.9)', opacity: 1 }], { duration: 170 });
      await anim(g.lid, [{ transform: 'translateY(-43%) rotate(-7deg)' }, { transform: 'none' }], { duration: 190, easing: DROP });
      el.classList.remove('open');
      anim(el, [{ transform: 'scale(1.05,.93)' }, { transform: 'scale(.98,1.03)', offset: .45 }, { transform: 'none' }], { duration: 340 });
      const r = el.getBoundingClientRect(); Snow.puff(r.left + r.width / 2, r.top + r.height * .45, 18);
    };
    return g;
  }

  const state = { wrap: 'denim', item: '' };
  const stage = Gift($('#stageGift')), sendBox = Gift($('#sendGift'));

  // ---------- pickers
  const radio = (name, v, img, label) => {
    const l = document.createElement('label'); l.className = 'pick';
    l.innerHTML = `<input type="radio" name="${name}" value="${v}"><img src="${img}" width="120" height="120" alt="" loading="lazy">`;
    if (label) { const s = document.createElement('span'); s.textContent = label; l.append(s); } else l.firstChild.setAttribute('aria-label', WRAPS[v]);
    return l;
  };
  for (const k in WRAPS) $('.wraps').append(radio('wrap', k, src(k, 'closed')));
  for (const k in ITEMS) $('.items').append(radio('item', k, `img/item-${k}.webp`, ITEMS[k][0]));

  let turn = 0;
  async function setWrap(k) {
    state.wrap = k; $('#wrapName').textContent = WRAPS[k];
    const my = ++turn; await stage.wrap(k); if (my !== turn) return;
    stage.el.classList.remove('open'); stage.steam(false);
    anim(stage.el, [{ transform: 'translateY(-26px) rotate(-3deg)' }, { transform: 'none' }], { duration: 700 });
  }
  async function setItem(k) {
    state.item = k; $('#itemLine').textContent = ITEMS[k][1]; $('#msg').placeholder = ITEMS[k][2]; $('#toNote').classList.add('next');
    const my = ++turn; await Promise.all([stage.put(k), stage.wrap(state.wrap)]); if (my !== turn) return;
    if (!stage.el.classList.contains('open')) await stage.open();
    if (my !== turn) return;
    stage.steam(false); await stage.drop(); if (my !== turn) return;
    stage.steam(k === 'coffee');
  }
  $('.wraps').addEventListener('change', e => setWrap(e.target.value));
  $('.items').addEventListener('change', e => setItem(e.target.value));
  $('input[name=wrap][value=denim]').checked = true;
  $('#wrapName').textContent = WRAPS.denim;

  // ---------- moving between pages
  const go = id => { Snow.gust(Math.random() < .5 ? -1 : 1); document.getElementById(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
  document.addEventListener('click', e => {
    const b = e.target.closest('.btn'); if (b && e.clientX) Snow.puff(e.clientX, e.clientY, 14);
    const a = e.target.closest('[data-go]'); if (!a) return;
    e.preventDefault();
    if (a.dataset.go === 'letter') { if (!state.item) { $('input[name=item][value=coffee]').checked = true; setItem('coffee'); } stage.steam(false); }
    go(a.dataset.go);
  });
  // open smoothly: start only once the photo and lettering are ready (or after 2.5s on a slow line)
  const fonts = document.fonts ? [document.fonts.load('600 40px Bodoni', 'Aryan'), document.fonts.load('italic 500 24px Bodoni', 'Your')] : [];
  Promise.race([Promise.allSettled([$('#photo').decode(), ...fonts]), new Promise(r => setTimeout(r, 2500))])
    .then(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));

  // headings slide in when their page arrives
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  document.querySelectorAll('.box, .letter').forEach(e => io.observe(e));
  const boxIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { boxIO.disconnect(); setWrap(state.wrap); } }, { rootMargin: '60% 0px' });
  boxIO.observe($('#box'));

  // ---------- the note
  const msg = $('#msg'), who = $('#who');
  const grow = () => { msg.style.height = 'auto'; msg.style.height = Math.max(252, Math.ceil(msg.scrollHeight / 36) * 36) + 'px'; };
  msg.addEventListener('input', () => { grow(); $('#msgErr').textContent = ''; });
  who.addEventListener('input', () => { $('#whoErr').textContent = ''; });

  // ---------- sending
  const timed = (url, o = {}, ms = 2500) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(url, { ...o, signal: c.signal }).finally(() => clearTimeout(t)); };
  async function whereFrom() {
    try { const d = await (await timed('https://get.geojs.io/v1/ip/geo.json')).json(); if (d.ip) return { ip: d.ip, city: d.city || '', region: d.region || '', country: d.country || '', network: d.organization_name || '' }; } catch {}
    try { const d = await (await timed('https://api.ipify.org?format=json')).json(); if (d.ip) return { ip: d.ip }; } catch {}
    return { ip: '' };
  }
  let giftId = '';
  async function deliver(data) {
    const body = JSON.stringify({ ...data, ...(await whereFrom()) });
    const r = await timed(cfg.sheetUrl, { method: 'POST', body }, 25000);   // plain text body: no CORS preflight
    const j = await r.json(); if (!j.ok) throw new Error(j.error || 'not saved');
  }

  $('#gift').addEventListener('submit', async e => {
    e.preventDefault();
    const text = msg.value.trim(), name = who.value.trim();
    $('#msgErr').textContent = text ? '' : 'The note is empty. Even one word is fine.';
    $('#whoErr').textContent = name ? '' : 'Add your name so I know who to thank.';
    if (!text) return msg.focus(); if (!name) return who.focus();
    if (!state.item) state.item = 'wish';
    giftId = giftId || (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2));
    const live = /^https:\/\/script\.google\.com\/.+\/exec$/.test(cfg.sheetUrl || '');
    const job = (live ? deliver({ id: giftId, name, message: text, gift: ITEMS[state.item][0], box: state.wrap, website: $('.trap').value, page: location.href.split('?')[0], device: navigator.userAgent, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '' }) : Promise.resolve())
      .then(() => null, err => err || new Error('failed'));
    $('#send').disabled = true; $('#failed').hidden = true;
    const err = await wrapAndSend(text, name, job);
    $('#send').disabled = false;
    if (err) {
      closeWrapping(); $('#failed').textContent = "That didn't reach me. Your note is still here, so check your internet and press send again."; $('#failed').hidden = false;
      return $('#failed').scrollIntoView({ block: 'center' });
    }
    giftId = ''; outro(name, live);
  });

  const W = $('#wrapping'), note = $('#note'), tag = $('#tag'), say = t => { $('#status').textContent = t; };
  function closeWrapping() { W.hidden = true; document.body.classList.remove('busy'); [note, tag, sendBox.el, sendBox.lid, sendBox.item, W].forEach(x => x.getAnimations().forEach(a => a.cancel())); }

  async function wrapAndSend(text, name, job) {
    note.firstChild.textContent = text; tag.querySelector('.t2').textContent = 'from ' + name;
    await Promise.all([sendBox.wrap(state.wrap), sendBox.put(state.item)]);
    document.activeElement?.blur(); document.body.classList.add('busy'); W.hidden = false; Snow.gust(1, 500);
    anim(W, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    say('Wrapping it up');
    await sendBox.open(true);                       // the lid is already up: straight to the good part
    sendBox.drop(420); await wait(170);
    await anim(note, [{ opacity: 0, transform: 'translateY(-40%) rotate(-4deg)' }, { opacity: 1, transform: 'none' }], { duration: 190 });
    await wait(150);
    // folds in half, then slips in behind the front wall
    await anim(note, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'translateY(8%) scale(.8,.46) rotate(2deg)', offset: .5 }, { opacity: 0, transform: 'translateY(74%) scale(.5,.24)' }], { duration: 300, easing: 'ease-in' });
    await sendBox.close();
    await anim(tag, [{ opacity: 0, transform: 'rotate(-50deg) scale(.6)' }, { opacity: 1, transform: 'rotate(15deg)', offset: .6 }, { opacity: 1, transform: 'rotate(9deg)' }], { duration: 340 });
    // still saving? let the box breathe so it never looks stuck
    say('Sending it to Aryan');
    const bob = calm ? null : sendBox.el.animate([{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 1100, iterations: Infinity, easing: 'ease-in-out' });
    const err = await job; bob?.cancel(); if (err) return err;
    Snow.gust(1, 700);
    anim(tag, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 });
    await anim(sendBox.el, [{ transform: 'none' }, { transform: 'translate(46vw,-85vh) rotate(-24deg) scale(.22)' }], { duration: 430, easing: 'cubic-bezier(.6,-.2,.7,.4)' });
    return null;
  }

  // ---------- outro
  const pool = []; let lastName = '';
  const O = $('#outro'), bubble = $('#bubble'), wishEl = $('#wish');
  const nextWish = () => { if (!pool.length) pool.push(...WISHES.map(w => [w, Math.random()]).sort((a, b) => a[1] - b[1]).map(w => w[0])); return pool.pop(); };

  async function outro(name, live) {
    lastName = name.split(/\s+/)[0].slice(0, 24);
    $('#page').hidden = true; O.hidden = false; scrollTo({ top: 0, behavior: 'instant' }); closeWrapping();
    $('#preview').hidden = live; $('#landed').src = src(state.wrap, 'closed');
    const link = /^(https?:|upi:)/.test(cfg.coffeeLink || ''); $('#coffee').hidden = !link; if (link) $('#coffee').href = cfg.coffeeLink;
    $('#sent-t').focus({ preventScroll: true });
    bubble.style.opacity = 0; $('#actions').style.opacity = 0;
    const box = $('#landed'); box.style.opacity = 0;
    await Promise.race([$('.pic img').decode().catch(() => {}), wait(1200)]);
    anim($('.outro-photo'), [{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
    anim($('#sent-t'), [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 120 });
    await wait(420);
    await anim(box, [{ opacity: 1, transform: 'translateY(-90vh) rotate(-14deg)' }, { opacity: 1, transform: 'none' }], { duration: 430, easing: DROP });
    const r = box.getBoundingClientRect(); Snow.puff(r.left + r.width / 2, r.bottom - 10, 26);
    anim(box, [{ transform: 'scale(1.07,.9)' }, { transform: 'scale(.97,1.04)', offset: .4 }, { transform: 'none' }], { duration: 420 });
    anim($('#actions'), [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 900 });
    await textBack(WISH_FOR[state.item]);
  }

  async function textBack([line, emo]) {
    bubble.classList.add('typing'); wishEl.textContent = '';
    await anim(bubble, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
    await wait(850); bubble.classList.remove('typing');
    const words = line.replace('{n}', lastName).split(' ');
    words.concat(emo).forEach((w, i) => {
      const s = document.createElement('span'); s.textContent = w; wishEl.append(s, ' ');
      const last = i === words.length;
      anim(s, last ? [{ opacity: 0, transform: 'scale(0) rotate(-30deg)' }, { opacity: 1, transform: 'scale(1.35)', offset: .6 }, { opacity: 1, transform: 'none' }]
        : [{ opacity: 0, transform: 'translateY(.7em) rotate(5deg)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: last ? 700 : 520, delay: 50 * i, fill: 'both' });
    });
    await wait(50 * words.length + 150); fly(emo);
  }

  // emojis drift up out of the phone
  function fly(emo) {
    if (calm) return;
    const list = [...new Intl.Segmenter().segment(emo)].map(s => s.segment), p = $('#phone').getBoundingClientRect(), o = O.getBoundingClientRect();
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('span'); s.className = 'fly'; s.textContent = i % 3 === 2 ? '❤️' : list[i % list.length]; s.setAttribute('aria-hidden', 'true');
      const x = p.left - o.left - 14 + Math.random() * 28, y = p.top - o.top - 20, d = (Math.random() - .35) * 180, k = .6 + Math.random() * .8;
      O.append(s);
      s.animate([{ transform: `translate(${x}px,${y}px) scale(0)`, opacity: 0 }, { transform: `translate(${x + d * .4}px,${y - 90}px) scale(${k}) rotate(${d / 9}deg)`, opacity: 1, offset: .25 }, { transform: `translate(${x + d}px,${y - 300 - Math.random() * 160}px) scale(${k}) rotate(${-d / 7}deg)`, opacity: 0 }], { duration: 2600 + Math.random() * 1500, delay: i * 130, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }).finished.then(() => s.remove());
    }
  }

  let busy = false;
  $('#more').addEventListener('click', async () => { if (busy) return; busy = true; await textBack(nextWish()); busy = false; });
  $('#share').addEventListener('click', async e => {
    const url = location.origin + location.pathname, b = e.currentTarget;
    try { if (navigator.share) return await navigator.share({ title: document.title, text: "Leave a gift under Aryan's tree", url }); await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; setTimeout(() => { b.textContent = 'Pass it to a friend'; }, 2200); } catch {}
  });
  $('#again').addEventListener('click', () => {
    msg.value = ''; grow(); state.item = ''; $('#itemLine').textContent = ''; document.querySelectorAll('input[name=item]').forEach(i => { i.checked = false; });
    O.hidden = true; $('#page').hidden = false; setWrap(state.wrap); $('#box').scrollIntoView({ behavior: 'instant' }); Snow.gust(-1);
  });
})();
