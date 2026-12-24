'use strict'
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])
const root = document.documentElement

/* ---------- five taps, five drops ---------- */
const glass = $('#glass'), tap = $('#tap'), count = $('#count')
const wide = matchMedia('(min-width:900px)'), still = matchMedia('(prefers-reduced-motion:reduce)')
const next = ['بزن روی آب', 'یکی دیگه', 'سومی', 'چهارمی', 'آخریش', 'دوباره از اول']
let drops = 0, pour, stops = []

function fetchPour() {
  if (pour || still.matches) return
  const w = wide.matches, src = w ? glass.dataset.wide : glass.dataset.film
  if (!src) return
  stops = (w ? glass.dataset.wideStops : glass.dataset.stops).split(' ').map(Number)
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
addEventListener('load', () => { if (!navigator.connection?.saveData) setTimeout(fetchPour, 1200) })

/* ---------- one sound at a time ---------- */
const bar = $('#bar'), voice = $('audio', bar)
document.addEventListener('play', e => $$('video,audio').forEach(m => m !== e.target && !m.paused && m.pause()), true)
const quiet = () => { voice.pause(); bar.hidden = true }
$('#voice-close').onclick = quiet
document.addEventListener('quiet', quiet)

/* ---------- film player ---------- */
const films = {
  knee: 'غضروف زانو', hair: 'تار مو', skin: 'کلاژن پوست', silica: 'سیلیس', bran: 'سبوس', what: 'توی قطره',
  kneel: 'کنار سفره · تجربهٔ شخصی', steps: 'پله‌ها · تجربهٔ شخصی', after: 'بعد از عمل · پودر و قطره با هم',
  doctor: 'تجربهٔ کاری یک فیزیوتراپیست', demo: 'روش مصرف', intro: 'سارا، راهنمای مجازی'
}
const mute = new Set(['demo']) // no separate subtitle file
const player = $('#player'), film = $('#film'), line = $('#p-text'), end = $('#p-end'), cc = $('#p-cc'), sheet = $('#sheet')
let from = 0, captions = true, now

function show(key, at = 0) {
  if (!Object.hasOwn(films, key)) return
  quiet()
  from = scrollY
  now = key
  $('#film-name').textContent = films[key]
  const own = $(`[data-src="${key}"]`) // these open on their own title and end by pointing to the sources
  $('#film-name').classList.toggle('vh', !!own)
  $('#p-src').hidden = !own
  film.setAttribute('aria-label', films[key])
  film.poster = ''
  film.replaceChildren()
  if (!mute.has(key)) {
    const t = document.createElement('track')
    Object.assign(t, { kind: 'subtitles', srclang: 'fa', label: 'فارسی', src: `static/fa/${key}.vtt` })
    film.append(t)
    t.track.mode = 'hidden'
    t.track.oncuechange = () => { const c = t.track.activeCues; if (captions && c?.length) line.textContent = [...c].map(x => x.text).join(' ') }
  }
  cc.hidden = mute.has(key)
  line.textContent = ''
  line.hidden = false
  end.hidden = sheet.hidden = true
  film.src = `static/fa/${key}.mp4`
  if (at) film.addEventListener('loadedmetadata', () => { film.currentTime = at }, { once: true })
  if (!player.open) player.showModal()
  root.style.overflow = 'hidden'
  film.play().catch(() => {})
}
function hide() {
  if (!film.getAttribute('src')) return
  film.pause()
  film.replaceChildren()
  film.removeAttribute('src')
  film.load()
  player.close()
  root.style.overflow = ''
}
const filmInUrl = () => location.hash.startsWith('#film-') && location.hash.slice(6)
let leaving = false // Back pressed twice quickly must not leave the page
function goBack() { if (!leaving) { leaving = true; history.back() } }
function closeFilm() {
  if (history.state?.film) goBack()
  else { history.replaceState(null, '', location.pathname + location.search); hide() }
}
$('#p-close').onclick = $('#p-return').onclick = closeFilm
player.oncancel = e => { e.preventDefault(); sheet.hidden ? closeFilm() : shut() }
player.onclose = () => film.getAttribute('src') && closeFilm() // the browser closes it by itself on a repeated Back or Escape
film.onended = () => { line.hidden = true; end.hidden = false }
film.onplay = () => { end.hidden = true; line.hidden = false }
$('#p-again').onclick = () => { film.currentTime = 0; film.play().catch(() => {}) }
cc.onclick = () => {
  captions = !captions
  cc.setAttribute('aria-pressed', captions)
  if (!captions) line.textContent = ''
}
$('#p-cta').onclick = e => { // the film's place in history becomes the form, so Back still lands where the film was opened
  e.preventDefault()
  history.replaceState(null, '', '#contact')
  hide()
  reveal('contact')
}
let resume = false
function shut() { sheet.hidden = true; if (resume) film.play().catch(() => {}) }
$('#sheet-close').onclick = shut
$$('[data-sheet]').forEach(b => b.onclick = () => {
  resume = !film.paused
  film.pause()
  const copy = (b.dataset.sheet === 'src' ? $(`[data-src="${now}"]`) : document.getElementById(b.dataset.sheet)).cloneNode(true)
  ;[copy, ...$$('[id]', copy)].forEach(x => x.removeAttribute('id'))
  $$('[data-sound]', copy).forEach(x => x.remove())
  $('#sheet-in').replaceChildren(copy)
  if (b.dataset.sheet === 'mix') copy.insertAdjacentHTML('beforebegin', '<h3>ترکیبات قطره</h3>')
  sheet.hidden = false
  sheet.scrollTop = 0
  $('#sheet-close').focus({ preventScroll: true })
})
addEventListener('popstate', () => { leaving = false; const k = filmInUrl(); k ? show(k) : hide(); if (!history.state?.photo) photo.close() })

/* ---------- clicks shared by the whole page ---------- */
document.addEventListener('click', e => {
  const f = e.target.closest('[data-film]'), s = e.target.closest('[data-sound]'), a = e.target.closest('a[href^="#"]')
  if (f) {
    history.pushState({ film: f.dataset.film }, '', '#film-' + f.dataset.film)
    show(f.dataset.film, Number(f.dataset.at || 0))
  } else if (s) {
    $('#voice-name').textContent = s.textContent.trim()
    voice.src = `static/fa/${s.dataset.sound.split('/').pop()}.mp3`
    bar.hidden = false
    voice.play().catch(() => voice.focus())
  } else if (a && a.id !== 'p-cta') {
    if (a.hash === '#contact' || a.hash === '#safe') { from = scrollY; $('#back').hidden = false }
    if (a.hash === location.hash) { e.preventDefault(); reveal(a.hash.slice(1)) }
  }
})
$('#back').onclick = () => { $('#back').hidden = true; scrollTo(0, from) }

function reveal(id) {
  const el = document.getElementById(id)
  if (!el) return
  for (let p = el; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true
  if (id === 'atlas') atlas(true)
  if (id === 'contact' && from) $('#back').hidden = false
  el.scrollIntoView()
  if (el.tabIndex === -1 && el.hasAttribute('tabindex')) el.focus({ preventScroll: true })
}
addEventListener('hashchange', () => { if (!filmInUrl()) reveal(location.hash.slice(1)) })

/* ---------- silent previews and the pack close-up ---------- */
$$('[data-peek]').forEach(b => b.onclick = () => {
  const box = b.closest('.shot') || b, old = $('video', box)
  b.setAttribute('aria-pressed', !old)
  if (b.className === 'peek') b.textContent = old ? 'پیش‌نمایش بی‌صدا' : 'توقف پیش‌نمایش'
  if (old) return old.remove()
  const v = document.createElement('video')
  v.muted = v.loop = v.playsInline = true
  v.src = `static/fa/${b.dataset.peek}-preview.mp4`
  $('img', box).after(v)
  v.play().catch(() => {})
})
const photo = $('#photo')
$$('[data-zoom]').forEach(b => b.onclick = () => { $('img', photo).src = b.dataset.zoom; history.pushState({ photo: 1 }, ''); photo.showModal() })
$('#photo-close').onclick = goBack
photo.oncancel = e => { e.preventDefault(); goBack() }
photo.onclose = () => history.state?.photo && goBack()

/* ---------- 3D model, loaded only when asked for ---------- */
const cube = $('#open-atlas'), stage = $('#atlas')
let loaded
function atlas(open) {
  stage.hidden = !open
  cube.setAttribute('aria-expanded', open)
  if (open) loaded ||= import('./atlas/view.js').catch(() => { $('#gesture').textContent = 'مدل باز نشد. اتصالت رو بررسی کن و صفحه رو دوباره باز کن.' })
  else quiet()
}
cube.onclick = () => { atlas(stage.hidden); if (!stage.hidden) stage.scrollIntoView({ block: 'start' }) }

/* ---------- purchase bar on the phone ---------- */
const near = new Set(), dock = $('#dock')
const watch = new IntersectionObserver(list => {
  list.forEach(e => e.isIntersecting ? near.add(e.target) : near.delete(e.target))
  dock.hidden = near.size > 0
})
watch.observe($('#hero-cta'))
watch.observe($('#lead'))

/* ---------- price and call form ---------- */
const form = $('#lead')
const field = form.elements, send = $('[type=submit]', form), out = $('output', form)
const mobile = v => v.replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) & 15)).replace(/[\s()-]/g, '').replace(/^(?:\+98|0098)/, '0')
const rules = [
  [field.name, el => el.value.trim().length >= 2, 'اسمت رو بنویس. دست‌کم دو حرف.'],
  [field.phone, el => /^09\d{9}$/.test(mobile(el.value)), 'شمارهٔ موبایل ۱۱ رقمه و با ۰۹ شروع می‌شه.'],
  [field.consent, el => el.checked, 'برای اینکه بتونیم زنگ بزنیم، این خونه رو تیک بزن.']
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
if (filmInUrl()) show(filmInUrl())
else if (location.hash) reveal(location.hash.slice(1))
