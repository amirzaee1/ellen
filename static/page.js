'use strict'
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])

/* ---------- the glass arrow: there is more below ---------- */
$('.next').onclick = () => $('#stories').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' })

/* ---------- five taps, five drops ---------- */
const glass = $('#glass'), tap = $('#tap'), count = $('#count')
const still = matchMedia('(prefers-reduced-motion:reduce)')
const next = ['بزن روی آب', 'یکی دیگه', 'سومی', 'چهارمی', 'آخریش', 'دوباره از اول']
let drops = 0, pour, stops = []

function fetchPour() {
  if (pour || still.matches) return
  const src = glass.dataset.pour
  if (!src) return
  stops = glass.dataset.stops.split(' ').map(Number)
  pour = document.createElement('video')
  pour.muted = pour.playsInline = true
  pour.preload = 'auto'
  pour.setAttribute('aria-hidden', 'true')
  pour.tabIndex = -1
  pour.style.opacity = 0
  pour.onplaying = () => { pour.style.opacity = 1 }
  pour.src = src
  $('picture', glass).after(pour)
}
function follow() {
  if (!pour || pour.paused) return
  if (pour.currentTime >= stops[drops - 1] - .02) return pour.pause()
  requestAnimationFrame(follow)
}
tap.onclick = () => {
  fetchPour()
  if (drops === 5) {
    drops = 0
    if (pour) { pour.pause(); pour.currentTime = 0 }
  } else {
    drops++
    pour?.play().then(follow).catch(() => {})
  }
  count.hidden = !drops
  $('#count-say').textContent = drops === 5 ? 'همین! این شد یه نوبت.' : `قطرهٔ ${fa(drops)} از ۵`
  $$('.five svg').forEach((s, i) => s.classList.toggle('on', i < drops))
  $('#tap-say').textContent = next[drops]
}
if (!lean) new IntersectionObserver((list, me) => { if (list.some(e => e.isIntersecting)) { me.disconnect(); fetchPour() } }, { rootMargin: '80% 0px' }).observe(glass)

/* ---------- one sound at a time ---------- */
const bar = $('#bar'), voice = $('audio', bar)
document.addEventListener('play', e => e.target.matches('.film') && quiet(), true)
const quiet = () => { voice.pause(); bar.hidden = true }
$('#voice-close').onclick = quiet
document.addEventListener('quiet', quiet)

/* ---------- clicks shared by the whole page ---------- */
let from = 0
document.addEventListener('click', e => {
  const s = e.target.closest('[data-sound]'), a = e.target.closest('a[href^="#"]')
  if (s) {
    $('#voice-name').textContent = s.textContent.trim()
    voice.src = `static/fa/${s.dataset.sound.split('/').pop()}.mp3`
    bar.hidden = false
    voice.play().catch(() => voice.focus())
  } else if (a) {
    if (a.hash === '#contact' || a.hash === '#safe') { from = scrollY; $('#back').hidden = false }
    if (a.hash === location.hash) { e.preventDefault(); reveal(a.hash.slice(1)) }
  }
})
$('#back').onclick = () => { $('#back').hidden = true; scrollTo(0, from) }

function reveal(id) {
  const el = document.getElementById(id)
  if (!el) return
  for (let p = el; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true
  if (id === 'contact' && from) $('#back').hidden = false
  el.scrollIntoView()
  if (el.tabIndex === -1 && el.hasAttribute('tabindex')) el.focus({ preventScroll: true })
}
addEventListener('hashchange', () => { if (!filmHere()) reveal(location.hash.slice(1)) })

/* ---------- before and after: one kind at a time ---------- */
$$('[data-show]').forEach(b => b.onclick = () => {
  $$('[data-show]').forEach(x => x.setAttribute('aria-pressed', x === b))
  $$('[data-set]').forEach(x => { x.hidden = x.dataset.set !== b.dataset.show })
})

/* ---------- photos from close up ---------- */
const photo = $('#photo')
let leaving = false // Back pressed twice quickly must not leave the page
function goBack() { if (!leaving) { leaving = true; history.back() } }
addEventListener('popstate', () => { leaving = false; if (!history.state?.photo && photo.open) photo.close() })
$$('[data-zoom]').forEach(b => b.onclick = () => { $('img', photo).src = b.dataset.zoom; $('img', photo).alt = $('img', b).alt || 'جعبه و بطری قطرهٔ الن بیوتی از نزدیک'; history.pushState({ photo: 1 }, ''); photo.showModal() })
$('#photo-close').onclick = goBack
photo.oncancel = e => { e.preventDefault(); goBack() }
photo.onclose = () => history.state?.photo && goBack()
const pan = $('.pan', photo), pic = $('img', pan), size = big => { pic.classList.toggle('big', big); $('p', photo).textContent = big ? 'با انگشت جابه‌جاش کن' : 'بزن روی عکس، بزرگ می‌شه' }
pic.addEventListener('click', e => { const r = pic.getBoundingClientRect(), x = (e.clientX - r.x) / r.width, y = (e.clientY - r.y) / r.height; size(!pic.classList.contains('big')); pan.scrollTo(x * pan.scrollWidth - pan.clientWidth / 2, y * pan.scrollHeight - pan.clientHeight / 2) })
photo.addEventListener('close', () => size(false))

/* ---------- 3D model, loaded only when asked for ---------- */
const lab = $('#lab')
let loaded
lab.ontoggle = () => {
  if (lab.open) loaded ||= import('./atlas/view.js').catch(() => { $('#gesture').textContent = 'مدل باز نشد. اتصالت رو بررسی کن و صفحه رو دوباره باز کن.' })
  else quiet()
}

/* ---------- purchase bar on the phone ---------- */
const near = new Set(), dock = $('#dock')
const watch = new IntersectionObserver(list => {
  list.forEach(e => e.isIntersecting ? near.add(e.target) : near.delete(e.target))
  dock.hidden = near.size > 0
})
$$('#table,#stories,.room .cta,#lead').forEach(e => watch.observe(e))

/* ---------- the other stories ---------- */
$('#more-tales').onclick = e => {
  const more = $$('.tale[hidden]')
  more.forEach(t => { t.hidden = false })
  e.currentTarget.remove()
  $('.shot', more[0]).focus({ preventScroll: true })
}

/* ---------- price and call form ---------- */
const form = $('#lead')
const field = form.elements, send = $('[type=submit]', form), out = $('output', form)
const mobile = v => v.replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) & 15)).replace(/[\s()-]/g, '').replace(/^(?:\+98|0098)/, '0')
const rules = [
  [field.name, el => el.value.trim().length >= 2, 'اسمت رو بنویس. دست‌کم دو حرف.'],
  [field.phone, el => /^09\d{9}$/.test(mobile(el.value)), 'شمارهٔ موبایل ۱۱ رقمه و با ۰۹ شروع می‌شه.']
]
function check([el, ok, text]) {
  const good = ok(el)
  el.setAttribute('aria-invalid', !good)
  document.getElementById(el.id + '-error').textContent = good ? '' : text
  return good
}
rules.forEach(r => r[0].addEventListener('input', () => r[0].getAttribute('aria-invalid') === 'true' && check(r)))
form.onsubmit = async e => {
  e.preventDefault()
  if (send.disabled) return
  out.textContent = ''
  const bad = rules.filter(r => !check(r))
  if (bad.length) return bad[0][0].focus()
  send.disabled = true
  send.textContent = 'در حال ثبت…'
  try {
    const r = await fetch(form.action, { method: 'POST', body: new FormData(form) })
    const j = r.ok ? await r.json() : null
    if (j?.ok) return thanks()
    out.textContent = r.status === 400 ? 'ثبت نشد. اسم و شماره‌ت رو یک بار دیگه نگاه کن.'
      : r.status === 429 ? 'چند بار پشت هم فرستادی. پنج دقیقه دیگه دوباره امتحان کن.'
      : r.status === 403 ? 'صفحه زیاد باز مونده. یک بار تازه‌ش کن و دوباره بفرست.'
      : 'ثبت نشد. چند دقیقه دیگه دوباره امتحان کن.'
  } catch {
    out.textContent = 'اینترنت وصل نشد و شماره‌ت ثبت نشده. دوباره امتحان کن.'
  }
  send.disabled = false
  send.textContent = 'قیمت و درخواست تماس'
}
function thanks() {
  const box = document.createElement('div')
  box.className = 'done'
  box.tabIndex = -1
  box.innerHTML = '<svg aria-hidden="true"><use href="#i-check"/></svg><h3>درخواستت ثبت شد.</h3><p>زنگ می‌زنیم و قیمت امروز و موجودی رو می‌گیم. خرید فقط با تأیید خودت انجام می‌شه.</p>'
  const list = $('#safe')
  form.replaceWith(box)
  watch.disconnect() // the order is in: no purchase bar any more
  dock.hidden = true
  list.style.cssText = 'text-align:start;margin-top:26px'
  box.append(list)
  box.focus()
}

/* ---------- opened with a direct link ---------- */
if (location.hash && !filmHere()) reveal(location.hash.slice(1))

/* ---------- the net under the skin: a simple drawing of threads and knots. Powder brings more threads, drops tie the knots, a finger can press it ---------- */
{
  const el = $('#net'), pen = el.getContext('2d'), say = $('#tor-say'), powder = $('#do-pudr'), drop = $('#do-ghatre'), again = $('#tor-again')
  const COLS = 8, ROWS = 9, knots = [], links = [], dust = [], tears = [], rings = []
  let W, H, have = { p: 0, d: 0 }, now = { p: 0, d: 0 }, finger = null, last = 0, going = 0
  const seed = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x) } // the same net every time
  function lay() { // knots in a fishing-net order: every second row stands half a step aside
    const k = Math.min(2, devicePixelRatio || 1), box = el.getBoundingClientRect()
    if (!box.width) return
    W = box.width; H = box.height; el.width = W * k; el.height = H * k; pen.setTransform(k, 0, 0, k, 0, 0)
    knots.length = links.length = 0
    for (let r = 0; r < ROWS; r++) for (let c = 0; c <= COLS; c++) {
      const i = knots.length, x = (c + (r % 2 ? .5 : 0) - .25) / COLS * W, y = (r + .1) / (ROWS - .8) * H
      knots.push({ x, y, X: x, Y: y, u: 0, v: 0, n: seed(i + 3), edge: !r })
      if (r) for (const j of r % 2 ? [i - COLS - 1, i - COLS] : [i - COLS - 2, i - COLS - 1]) if (j >= (r - 1) * (COLS + 1) && j < r * (COLS + 1)) links.push({ a: j, b: i, n: seed(links.length + 40) })
    }
  }
  const mix = (a, b, t) => a + (b - a) * t, part = (t, n) => Math.max(0, Math.min(1, t * 1.6 - n * .6)) // from the top row down
  function paint(t) {
    const s = Math.min(.033, (t - last) / 1000 || 0); last = t
    now.p += Math.sign(have.p - now.p) * Math.min(Math.abs(have.p - now.p), s / 2.2)
    now.d += Math.sign(have.d - now.d) * Math.min(Math.abs(have.d - now.d), s / 2.4)
    pen.clearRect(0, 0, W, H)
    for (const q of knots) {
      const tight = part(now.d, q.y / H), loose = 1 - tight, wave = loose * (4 + 5 * q.n)
      const X = q.x + Math.sin(t / 1700 + q.n * 9) * wave, Y = q.y + loose * 24 * Math.sin(Math.PI * q.x / W) * (.25 + q.y / H) + Math.cos(t / 2100 + q.n * 7) * wave
      let fx = 0, fy = 0
      if (finger) { const dx = q.X - finger.x, dy = q.Y - finger.y, far = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - far / 118); fx = dx / far * f * f * mix(2600, 3400, tight); fy = dy / far * f * f * mix(2600, 3400, tight) + f * 500 }
      const spring = mix(16, 130, tight), brake = mix(2.6, 9, tight) // loose comes back slowly, tight at once
      q.u += ((X - q.X) * spring + fx - q.u * brake) * s; q.v += ((Y - q.Y) * spring + fy - q.v * brake) * s
      if (q.edge) { q.X = X; q.Y = Y } else { q.X += q.u * s; q.Y += q.v * s }
    }
    pen.lineCap = 'round'
    for (const l of links) {
      const a = knots[l.a], b = knots[l.b], m = (a.y + b.y) / 2 / H, more = part(now.p, m), tight = part(now.d, m), sag = (1 - tight) * (10 + 16 * l.n), mx = (a.X + b.X) / 2, my = (a.Y + b.Y) / 2
      const thread = (side, wide, colour) => { pen.beginPath(); pen.moveTo(a.X, a.Y); pen.quadraticCurveTo(mx + side, my + sag + Math.abs(side) * .3, b.X, b.Y); pen.lineWidth = wide; pen.strokeStyle = colour; pen.stroke() }
      thread(0, mix(1.1, 1.7, tight), `rgba(242,246,247,${mix(.34, .62, tight)})`)
      if (more > 0) { const o = Math.min(1, more * 1.4 - l.n * .4); if (o > 0) { thread(mix(9, 2.2, tight), 1.6, `rgba(180,227,206,${o * .85})`); thread(mix(-8, -2.2, tight), 1.3, `rgba(180,227,206,${o * .6})`) } }
    }
    for (const q of knots) {
      const tight = part(now.d, q.y / H), more = part(now.p, q.y / H), r = 1.7 + tight * 1.9 + more * .5
      if (tight > .02) { const g = pen.createRadialGradient(q.X, q.Y, 0, q.X, q.Y, 17); g.addColorStop(0, `rgba(180,227,206,${.42 * tight})`); g.addColorStop(1, 'rgba(180,227,206,0)'); pen.fillStyle = g; pen.fillRect(q.X - 17, q.Y - 17, 34, 34) }
      pen.fillStyle = tight > .3 ? '#eafff5' : 'rgba(242,246,247,.72)'; pen.beginPath(); pen.arc(q.X, q.Y, r, 0, 7); pen.fill()
    }
    for (const d of dust) { d.wait -= s; if (d.wait > 0) continue; d.y += d.v * s; d.x += Math.sin(t / 300 + d.n * 9) * 14 * s; const o = Math.min(1, (d.end - d.y) / 50); if (o <= 0) { d.gone = 1; continue } pen.fillStyle = `rgba(255,255,255,${o * .9})`; pen.beginPath(); pen.arc(d.x, d.y, d.r, 0, 7); pen.fill() }
    for (const d of tears) {
      d.wait -= s; if (d.wait > 0) continue
      d.v += 900 * s; d.y += d.v * s
      if (d.y > d.end) { d.gone = 1; rings.push({ x: d.x, y: d.end, r: 4 }); for (const q of knots) { const dx = q.X - d.x, dy = q.Y - d.end, far = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - far / 130); q.u += dx / far * f * 130; q.v += dy / far * f * 130 + f * 60 } continue }
      pen.fillStyle = '#dff6ec'; pen.beginPath(); pen.moveTo(d.x, d.y - 15); pen.bezierCurveTo(d.x + 2.5, d.y - 7, d.x + 7, d.y - 3, d.x + 7, d.y + 2); pen.arc(d.x, d.y + 2, 7, 0, Math.PI); pen.bezierCurveTo(d.x - 7, d.y - 3, d.x - 2.5, d.y - 7, d.x, d.y - 15); pen.fill()
    }
    for (const g of rings) { g.r += 150 * s; const o = 1 - g.r / 120; if (o <= 0) { g.gone = 1; continue } pen.strokeStyle = `rgba(180,227,206,${o * .8})`; pen.lineWidth = 2 * o; pen.beginPath(); pen.arc(g.x, g.y, g.r, 0, 7); pen.stroke() }
    for (const l of [dust, tears, rings]) for (let i = l.length; i--;) if (l[i].gone) l.splice(i, 1)
    if (going) going = requestAnimationFrame(paint)
  }
  const run = () => { if (!going) { last = performance.now(); going = requestAnimationFrame(paint) } }, stop = () => { cancelAnimationFrame(going); going = 0 }
  const settled = () => { now = { ...have }; dust.length = tears.length = 0; for (let i = 0; i < 90; i++) { last = 0; paint(16) } } // no movement wished: only the result
  const TELL = { '00': 'سن که بالا می‌ره، شل می‌شه. اول پودر رو بزن.', '10': 'پودر، کلاژنه؛ همون پروتئینی که این تور ازش بافته شده. حالا قطره.', '01': 'قطره، سیلیکون فعاله، با روی و بور. حالا پودر.', '11': 'این دو تا، کنار هم. حالا به تور دست بزن.' }
  function tell() {
    say.textContent = TELL['' + have.p + have.d]
    powder.setAttribute('aria-pressed', !!have.p); drop.setAttribute('aria-pressed', !!have.d)
    powder.classList.toggle('call', !have.p); drop.classList.toggle('call', !!have.p && !have.d)
    again.hidden = !(have.p && have.d)
    if (calm.matches) settled()
  }
  powder.onclick = () => { have.p = 1; if (!calm.matches) for (let i = 0; i < 110; i++) dust.push({ x: Math.random() * W, y: -8, v: 120 + Math.random() * 120, r: .8 + Math.random() * 1.7, n: Math.random(), wait: Math.random() * 1.5, end: H * (.15 + Math.random() * .85) }); tell() }
  drop.onclick = () => { have.d = 1; if (!calm.matches) for (let i = 0; i < 5; i++) tears.push({ x: W * [.5, .24, .76, .38, .64][i], y: -10, v: 60, wait: i * .34, end: H * [.2, .38, .46, .66, .82][i] }); tell() }
  again.onclick = () => { have = { p: 0, d: 0 }; tell(); powder.focus({ preventScroll: true }) }
  const touch = e => { const b = el.getBoundingClientRect(); finger = { x: e.clientX - b.x, y: e.clientY - b.y } }, off = () => { finger = null }
  el.addEventListener('pointerdown', touch); el.addEventListener('pointermove', e => { if (finger || e.pointerType === 'mouse') touch(e) })
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, off)
  new ResizeObserver(() => { lay(); if (calm.matches) settled() }).observe(el)
  if (!calm.matches) new IntersectionObserver(([e]) => e.isIntersecting ? run() : stop(), { rootMargin: '10% 0px' }).observe(el)
  tell()
}
