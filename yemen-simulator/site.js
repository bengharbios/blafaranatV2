// Pictures with data-src wait here until they are needed.
const load = el => {
  for (const x of el?.querySelectorAll('[data-src], [data-srcset]') ?? []) {
    if (x.dataset.srcset) { x.srcset = x.dataset.srcset; delete x.dataset.srcset }
    if (x.dataset.src) { x.src = x.dataset.src; delete x.dataset.src }
  }
}
const ready = el => Promise.all([...el.querySelectorAll('img')].map(async img => {
  if (!img.complete || !img.naturalWidth) await new Promise(done => { img.onload = img.onerror = done })
  await img.decode().catch(() => {})
}))
const rtl = document.dir === 'rtl', still = matchMedia('(prefers-reduced-motion: reduce)').matches
// A swipe with a finger: 1 is forwards, the way the page reads.
const swipe = (box, act) => {
  let from = null
  box.addEventListener('pointerdown', e => { from = e.pointerType === 'mouse' ? null : e.clientX })
  box.addEventListener('pointercancel', () => { from = null })
  box.addEventListener('pointerup', e => {
    const moved = from === null ? 0 : e.clientX - from
    from = null
    if (Math.abs(moved) > 40) act((moved < 0) === rtl ? -1 : 1)
  })
}

// The home page opens on one of three roads. The other pictures load when someone reaches for them.
const hero = document.querySelector('.hero')
if (hero) {
  const scenes = [...hero.querySelectorAll('.scene')], tabs = [...hero.querySelectorAll('.choose button')], go = hero.querySelector('.go')
  let at = 0
  const show = async n => {
    if (n === at || !scenes[n]) return
    at = n
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === n))
    go.search = '?road=' + tabs[n].dataset.play
    load(scenes[n])
    await ready(scenes[n])
    if (at === n) scenes.forEach((s, k) => s.classList.toggle('on', k === n))
  }
  tabs.forEach((b, k) => {
    b.addEventListener('click', () => show(k))
    b.addEventListener('pointerenter', () => load(scenes[k]))
  })
  swipe(hero, d => show(at + d))
  const top = document.querySelector('.top')
  new IntersectionObserver(([e]) => top.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-80px 0px 0px' }).observe(hero)
}

// The map of the drive. Next, a swipe or a tap on the map takes the dot to another stop.
const trip = document.querySelector('.trip')
if (trip) {
  const $ = q => trip.querySelector(q), stops = [...trip.querySelectorAll('.stops li')], marks = [...trip.querySelectorAll('.stop')]
  const box = $('.map'), ground = $('.ground'), lines = [...trip.querySelectorAll('.done')], slider = $('input'), back = $('.back'), next = $('.next'), odo = $('.odo .num')
  const kms = stops.map(s => Number(s.dataset.km)), spots = stops.map(s => Number(s.dataset.at)), last = stops.length - 1
  const line = lines[0], long = line.getTotalLength()
  let at = 0, km = 0, spot = 0, run
  const draw = () => {
    const p = line.getPointAtLength(spot * long)
    odo.textContent = km.toFixed(1)
    for (const l of lines) l.style.strokeDashoffset = 1 - spot
    ground.style.setProperty('--dx', p.x / 18)
    ground.style.setProperty('--dy', p.y / 9)
  }
  const go = n => {
    if (n < 0 || n > last || n === at) return
    at = n
    load(stops[n])
    load(stops[n + 1])
    stops.forEach((s, k) => s.classList.toggle('on', k === n))
    marks.forEach((m, k) => { m.classList.toggle('on', k === n); m.classList.toggle('past', k < n) })
    trip.classList.toggle('end', n === last)
    if (n === last && document.activeElement === next) $('.step .go').focus()
    back.disabled = !n
    slider.value = n
    slider.setAttribute('aria-valuetext', `${stops[n].querySelector('h3').textContent}, ${stops[n].querySelector('.at').textContent}`)
    ground.style.setProperty('--x', parseFloat(marks[n].style.left))
    ground.style.setProperty('--y', parseFloat(marks[n].style.top))
    cancelAnimationFrame(run)
    const k0 = km, s0 = spot, start = performance.now(), time = still ? 1 : 600
    const step = now => {
      const p = Math.min(1, Math.max(0, now - start) / time), e = 1 - (1 - p) ** 3
      km = k0 + (kms[n] - k0) * e
      spot = s0 + (spots[n] - s0) * e
      draw()
      if (p < 1) run = requestAnimationFrame(step)
    }
    run = requestAnimationFrame(step)
  }
  back.addEventListener('click', () => go(at - 1))
  next.addEventListener('click', () => go(at + 1))
  slider.addEventListener('input', () => go(Number(slider.value)))
  let swiped = 0
  swipe(box, d => { swiped = performance.now(); go(at + d) })
  // A tap goes to the closest stop.
  box.addEventListener('click', e => {
    if (e.target === slider || performance.now() - swiped < 400) return
    const g = ground.getBoundingClientRect(), x = (e.clientX - g.left) / g.width * 200, y = (e.clientY - g.top) / g.height * 100
    const far = marks.map(m => Math.hypot(parseFloat(m.style.left) * 2 - x, parseFloat(m.style.top) - y))
    go(far.indexOf(Math.min(...far)))
  })
}

// The vehicles stand in a row that scrolls sideways. Each picture loads when its neighbour is reached.
const garage = document.querySelector('.garage')
if (garage) {
  const row = garage.querySelector('.line'), cars = [...row.children], count = garage.querySelector('.step .num')
  let at = 0, rest
  const reach = n => {
    at = n
    count.textContent = `${n + 1}/${cars.length}`
    for (const k of [n, n + 1, n - 1]) load(cars[k])
  }
  const go = d => {
    const n = (at + d + cars.length) % cars.length
    row.scrollTo({ left: (rtl ? -1 : 1) * n * row.clientWidth, behavior: still || Math.abs(n - at) > 1 ? 'instant' : 'smooth' })
    reach(n)
  }
  garage.querySelector('.back').addEventListener('click', () => go(-1))
  garage.querySelector('.next').addEventListener('click', () => go(1))
  row.addEventListener('keydown', e => {
    const d = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1 }[e.key]
    if (d) { e.preventDefault(); go(d) }
  })
  // After a swipe, see which vehicle the row stopped at.
  row.addEventListener('scroll', () => {
    clearTimeout(rest)
    rest = setTimeout(() => reach(Math.round(Math.abs(row.scrollLeft) / row.clientWidth)), 80)
  }, { passive: true })
  // Nothing loads before the visitor comes near.
  new IntersectionObserver(([e], watch) => {
    if (!e.isIntersecting) return
    watch.disconnect()
    reach(at)
  }, { rootMargin: '500px' }).observe(garage)
}

// The start page: keeps the road from a shared link, and fetches the game's heavy files early.
const gate = document.querySelector('.gate')
if (gate) {
  // The game's page only opens for someone who has been here. It checks the link they came from, or this.
  try { sessionStorage.setItem('start', '1') } catch { /* The link is enough. */ }
  const asked = new URLSearchParams(location.search).get('road')
  const road = ['hizyaz', 'thirah', 'hayjat'].includes(asked) ? asked : ''
  if (road) gate.querySelector('.go').search = '?road=' + road
  if (road === 'thirah' || road === 'hayjat') {
    const other = gate.querySelector('.scene.' + road)
    load(other)
    gate.querySelector('.scene.on').classList.remove('on')
    other.classList.add('on')
  }
  // Inside Instagram or TikTok the player usually moves to the real browser, so don't use their data twice.
  const app = /Instagram|FBAN|FBAV|musical_ly|TikTok|Bytedance|Snapchat/i.test(navigator.userAgent)
  let last
  try { last = localStorage.getItem('yemen-simulator-day6-road') } catch { /* Nothing saved. */ }
  const files = gate.dataset.early.split(' ')
  if ((road || last || 'hizyaz') === 'hizyaz') files.push(gate.dataset.main)
  if (!app && !navigator.connection?.saveData) addEventListener('load', () => files.forEach(f => fetch(f, { priority: 'low' }).catch(() => {})))
}

// The phone menu.
const header = document.querySelector('.top'), menu = header.querySelector('.menu')
const open = yes => { header.classList.toggle('open', yes); menu.setAttribute('aria-expanded', yes) }
menu.addEventListener('click', () => open(!header.classList.contains('open')))
addEventListener('keydown', e => { if (e.key === 'Escape' && header.classList.contains('open')) { open(false); menu.focus() } })

// Reads the public leaderboard through /api/board and fills in the table.
const words = document.documentElement.lang === 'en'
  ? { place: 'Place', name: 'Driver', hidden: 'Name hidden', result: 'Result', km: 'km', empty: 'No results yet. Be the first!', before: 'These are the times from before the vehicles got faster. The new leaderboard has just begun, so there’s still room at the top.', failed: 'The leaderboard didn’t load. Try again in a minute.' }
  : { place: 'المركز', name: 'السائق', hidden: 'اسم مخفي', result: 'النتيجة', km: 'كم', empty: 'ما فيه نتائج للحين. كن أول واحد!', before: 'هذه أوقات ما قبل زيادة السرعات. الترتيب الجديد توّه بدأ، والمركز الأول ينتظرك.', failed: 'ما قدرنا نفتح الترتيب. جرّب بعد دقيقة.' }
const two = n => String(n).padStart(2, '0')
const clock = t => {
  const s = Math.floor(t / 10), h = Math.floor(s / 3600)
  return `${h ? h + ':' : ''}${two(Math.floor(s / 60) % 60)}:${two(s % 60)}.${t % 10}`
}
for (const box of document.querySelectorAll('[data-board]')) {
  const buttons = [...document.querySelectorAll('[data-road]')]
  let latest
  const say = text => {
    const p = document.createElement('p')
    p.textContent = text
    box.replaceChildren(p)
  }
  const show = async (road, finish) => {
    latest = road
    try {
      const read = async name => {
        const reply = await fetch('/yemen-simulator/api/board?road=' + name)
        if (!reply.ok) throw 0
        return (await reply.json()).rows
      }
      const count = Number(box.dataset.board), { before } = box.dataset
      let rows = await read(road), note = ''
      if (before && !(rows[count - 1]?.distance >= finish)) { rows = await read(before); note = words.before }
      if (latest !== road) return
      if (!rows.length) return say(words.empty)
      const table = document.createElement('table')
      const head = table.createTHead().insertRow()
      for (const w of [words.place, words.name, words.result]) {
        const th = document.createElement('th')
        th.scope = 'col'
        th.textContent = w
        head.append(th)
      }
      const body = table.createTBody()
      rows.slice(0, count).forEach((row, i) => {
        const tr = body.insertRow()
        const name = document.createElement('bdi')
        name.textContent = row.name ?? words.hidden
        tr.insertCell().textContent = i + 1
        tr.insertCell().append(name)
        const last = tr.insertCell()
        last.className = 'num'
        const value = document.createElement('bdi')
        value.dir = 'ltr'
        value.textContent = row.distance >= finish ? clock(row.tenths) : (row.distance / 1000).toFixed(2)
        last.append(value, row.distance >= finish ? '' : ' ' + words.km)
      })
      box.replaceChildren(table)
      if (note) box.append(Object.assign(document.createElement('p'), { className: 'note', textContent: note }))
    } catch {
      if (latest === road) say(words.failed)
    }
  }
  for (const b of buttons) b.addEventListener('click', () => {
    buttons.forEach(o => o.setAttribute('aria-pressed', o === b))
    show(b.dataset.road, Number(b.dataset.finish))
  })
  show(box.dataset.first, Number(box.dataset.finish))
}
