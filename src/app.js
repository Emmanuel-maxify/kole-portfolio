import { createModel, hourText } from './model.js'
import { projects } from './data.mjs'
const CFG = window.SITE
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const el = (tag, attrs = {}) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n }
const NS = 'http://www.w3.org/2000/svg'
const sv = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n }
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) || {} } catch { return {} } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage unavailable */ } }, del(k) { try { localStorage.removeItem(k) } catch { /* storage unavailable */ } } }
let draft = store.get('kole-brief')
const prefill = new EventTarget()
const patch = (p) => { Object.assign(draft, p); store.set('kole-brief', draft); prefill.dispatchEvent(new Event('change')) }
$$('[data-brief]').forEach((a) => a.addEventListener('click', () => patch({ type: a.dataset.brief })))

/* header */
const menu = $('.menu'), nav = $('#nav')
menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', open) })
nav.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false') })
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.click(); menu.focus() } })
$('[data-skip]').addEventListener('click', (e) => { e.preventDefault(); const h = $$('h1').find((x) => x.offsetParent); h?.focus() })

/* climate diagram */
$$('.climate').forEach((root) => $$('.moves button', root).forEach((b) => b.addEventListener('click', () => {
  $$('.moves button', root).forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('.layer', root).forEach((l) => l.classList.toggle('on', l.dataset.l === b.dataset.k))
})))

/* project filter and views */
$$('[data-widget=filter]').forEach((root) => $$('[data-f]', root).forEach((b) => b.addEventListener('click', () => {
  $$('[data-f]', root).forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('.card', root).forEach((c) => { c.hidden = b.dataset.f !== 'All' && c.dataset.type !== b.dataset.f })
})))
$$('[data-widget=views]').forEach((root) => $$('[data-src]', root).forEach((b) => b.addEventListener('click', () => {
  $$('[data-src]', root).forEach((x) => x.setAttribute('aria-pressed', x === b)); const i = $('.shot img', root); i.src = b.dataset.src; i.alt = b.dataset.alt
})))

/* plans */
$$('[data-widget=plan]').forEach((root) => {
  const p = projects.find((x) => x.id === root.dataset.project), svg = $('svg', root)
  const pick = (i) => { $$('.room', svg).forEach((g, k) => g.setAttribute('aria-pressed', k === i)); $('.note h3', root).textContent = p.rooms[i][0]; $('.note p', root).textContent = p.rooms[i][5] }
  p.rooms.forEach(([name, x, y, width, height, , open], i) => {
    const g = sv('g', { class: 'room' + (open ? ' open' : ''), tabindex: 0, role: 'button', 'aria-label': name })
    g.append(sv('rect', { x, y, width, height }), sv('text', { x: x + 12, y: y + 30 }, name)); svg.append(g)
    g.addEventListener('click', () => pick(i)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i) } })
  })
  pick(0)
})

/* plot checker */
$$('[data-widget=plot]').forEach((root) => {
  const kinds = [['Bedroom', 14, 3], ['Bath', 5, 2], ['Living room', 24, 1], ['Kitchen', 12, 1], ['Dining', 12, 0], ['Study', 9, 0], ['Veranda', 16, 1], ['Covered parking', 18, 0]]
  const count = kinds.map((k) => k[2]); let summary = ''
  kinds.forEach(([name, a], i) => {
    const out = el('output'); out.textContent = count[i]
    const mk = (d, sym, verb) => { const b = el('button', { type: 'button', 'aria-label': `${verb} ${name.toLowerCase()}` }); b.textContent = sym; b.onclick = () => { count[i] = Math.max(0, Math.min(12, count[i] + d)); out.textContent = count[i]; calc() }; return b }
    const lab = el('div'), s = el('strong'), sm = el('small'); s.textContent = name; sm.textContent = `${a} m² each`; lab.append(s, sm)
    const c = el('div', { class: 'step-c' }); c.append(mk(-1, '−', 'Remove'), out, mk(1, '+', 'Add')); const row = el('div', { class: 'row' }); row.append(lab, c); $('.rooms', root).append(row)
  })
  function calc() {
    const v = {}; let bad = false
    $$('[data-n]', root).forEach((i) => { const n = Number(i.value); const ok = i.value !== '' && n >= Number(i.min) && n <= Number(i.max) && (i.dataset.n !== 'floors' || Number.isInteger(n)); i.setAttribute('aria-invalid', !ok); bad ||= !ok; v[i.dataset.n] = n })
    const svg = $('.draw svg', root), dl = $('.draw .review', root), verdict = $('.verdict', root), hint = $('[data-o=hint]', root)
    svg.textContent = ''; dl.textContent = ''; $('[data-useplot]', root).hidden = bad
    if (bad) { verdict.textContent = 'Check the highlighted figures'; hint.textContent = 'Plot sides run from 6 to 200 m, floors from 1 to 4 (whole numbers), setbacks from 0 to 30 m.'; return }
    const floorArea = kinds.reduce((s, k, i) => s + k[1] * count[i], 0) * 1.15
    const foot = floorArea / v.floors, bw = Math.max(0, v.w - 2 * v.side), bd = Math.max(0, v.d - v.front - v.rear), room = bw * bd
    const fits = foot > 0 && foot <= room && bw >= 4 && bd >= 4
    verdict.textContent = !floorArea ? 'Add some rooms' : fits ? 'It looks like it fits' : 'It is too tight as entered'
    const need = room > 0 && bw >= 4 && bd >= 4 ? Math.ceil(floorArea / room) : 0
    hint.textContent = !floorArea ? '' : fits ? `The footprint uses ${Math.round((foot / room) * 100)}% of the space inside your setbacks.` : need && need <= 4 && need > v.floors ? `With ${need} floors the footprint would fit inside these setbacks. Stairs would add some area.` : 'Try fewer or smaller rooms, or confirm the setbacks and plot size.'
    ;[['Total floor area', `about ${Math.round(floorArea)} m²`], ['Footprint', `about ${Math.round(foot)} m²`], ['Space inside setbacks', `${Math.round(room)} m²`], ['Plot covered', `${Math.round((foot / (v.w * v.d)) * 100)}%`]].forEach(([k, t]) => { const d = el('div'), a = el('dt'), b = el('dd'); a.textContent = k; b.textContent = t; d.append(a, b); dl.append(d) })
    const pad = Math.max(v.w, v.d) * 0.08; svg.setAttribute('viewBox', `${-pad} ${-pad} ${v.w + pad * 2} ${v.d + pad * 2}`)
    const fs = Math.max(v.w, v.d) * 0.04
    svg.append(sv('rect', { x: 0, y: 0, width: v.w, height: v.d, fill: '#dfe7d8', stroke: '#13241e', 'stroke-width': fs / 8 }), sv('rect', { x: v.side, y: v.rear, width: bw, height: bd, fill: 'none', stroke: '#1c4f3d', 'stroke-width': fs / 10, 'stroke-dasharray': `${fs / 2} ${fs / 3}` }))
    if (foot > 0 && bw > 0) { const wide = Math.min(bw, Math.sqrt(foot * 1.4)); const deep = foot / wide; svg.append(sv('rect', { x: (v.w - wide) / 2, y: v.d - v.front - deep, width: wide, height: deep, fill: fits ? '#f4b400' : '#c4553a', 'fill-opacity': 0.9, stroke: '#13241e', 'stroke-width': fs / 8 })) }
    svg.append(sv('text', { x: v.w / 2, y: v.d + pad * 0.75, 'text-anchor': 'middle', 'font-size': fs }, `Road side, ${v.w} m`))
    summary = `Plot ${v.w} m by ${v.d} m, ${v.floors} floor(s), about ${Math.round(floorArea)} m²${fits ? '' : ' (first check: too tight)'}`
    const list = kinds.map((k, i) => count[i] ? `${count[i]} x ${k[0].toLowerCase()}` : '').filter(Boolean).join(', ')
    $('[data-useplot]', root).onclick = () => patch({ plot: summary, needs: list })
  }
  $$('[data-n]', root).forEach((i) => i.addEventListener('input', calc)); calc()
})

/* brief wizard */
$$('[data-widget=wizard]').forEach((form) => {
  const steps = $$('[data-step]', form), marks = $$('.progress li', form); let at = 0, sending = false
  const labels = { type: 'Building type', work: 'Kind of work', location: 'Location', land: 'Land', plot: 'Plot', needs: 'Needs', timing: 'Start', budget: 'Budget', name: 'Name', email: 'Email', phone: 'Phone', contact: 'Preferred contact', date: 'Preferred date', time: 'Best time' }
  const date = form.elements.date; const t = new Date(); date.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
  const fill = () => { for (const k of Object.keys(labels)) { const f = form.elements[k]; if (f && draft[k] != null) f.value = draft[k] } }
  fill(); prefill.addEventListener('change', fill)
  const read = () => Object.fromEntries(Object.keys(labels).map((k) => [k, (form.elements[k].value || '').trim()]))
  form.addEventListener('input', () => { draft = read(); store.set('kole-brief', draft); $('[data-o=result]', form).textContent = '' })
  function show(n, focus) {
    at = n; steps.forEach((s, i) => { s.hidden = i !== n }); marks.forEach((m, i) => { m.classList.toggle('done', i < n); i === n ? m.setAttribute('aria-current', 'step') : m.removeAttribute('aria-current') })
    $('[data-back]', form).hidden = n === 0; $('[data-next]', form).textContent = n === 4 ? 'Send my brief' : n === 3 ? 'Review' : 'Continue'; $('[data-next]', form).hidden = false
    if (n === 4) { const dl = $('.review', steps[4]); dl.textContent = ''; $('[data-o=result]', form).textContent = ''; for (const [k, v] of Object.entries(read())) { if (!v) continue; const d = el('div'), a = el('dt'), b = el('dd'); a.textContent = labels[k]; b.textContent = v; d.append(a, b); dl.append(d) } }
    if (focus) $('h2', steps[n]).focus()
  }
  function valid(n) {
    $$('.err', steps[n]).forEach((e) => e.remove()); const wrong = []
    $$('[data-req]', steps[n]).forEach((fs) => { if (!form.elements[fs.dataset.req].value) wrong.push([fs, $('input', fs), 'Choose one option.']) })
    $$('input[required],select[required],textarea[required]', steps[n]).forEach((f) => { f.removeAttribute('aria-invalid'); const empty = f.type === 'checkbox' ? !f.checked : !f.value.trim(); if (empty) wrong.push([f.closest('label'), f, f.type === 'checkbox' ? 'Tick the box to continue.' : 'This is needed.']); else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim())) wrong.push([f.closest('label'), f, 'Enter a full email address, like name@example.com.']) })
    if (n === 3 && date.value && date.value < date.min) wrong.push([date.closest('label'), date, 'Choose today or a later date.'])
    wrong.forEach(([box, f, msg], i) => { const e = el('span', { class: 'err', id: `err-${n}-${i}` }); e.textContent = msg; box.append(e); f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', e.id) })
    wrong[0]?.[1].focus(); return !wrong.length
  }
  const asText = () => `Project brief for ${CFG.name}\n` + Object.entries(read()).filter(([, v]) => v).map(([k, v]) => `${labels[k]}: ${v}`).join('\n')
  function notSent(why) {
    const box = el('div', { class: 'notice' }), s = el('strong'), p = el('p'), pre = el('pre', { class: 'result' }), acts = el('div', { class: 'acts' }), copy = el('button', { type: 'button', class: 'btn' }), note = el('span', { role: 'status' })
    s.textContent = 'Your brief has not been sent.'; p.textContent = why; pre.textContent = asText(); copy.textContent = 'Copy my brief'
    copy.onclick = async () => { try { await navigator.clipboard.writeText(asText()); note.textContent = 'Copied' } catch { note.textContent = 'Copying is blocked here. Select the text above instead.' } }
    acts.append(copy)
    for (const [ok, href, text] of [[CFG.whatsapp, `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(asText())}`, 'Send by WhatsApp'], [CFG.email, `mailto:${CFG.email}?subject=${encodeURIComponent('Project brief')}&body=${encodeURIComponent(asText())}`, 'Send by email']]) if (ok) { const a = el('a', { class: 'btn', href, target: '_blank', rel: 'noopener' }); a.textContent = text; acts.append(a) }
    acts.append(note); box.append(s, p, pre, acts); $('[data-o=result]', form).replaceChildren(box)
  }
  async function send() {
    if (form.elements.company_site.value) return
    if (!CFG.formEndpoint) return notSent('Online delivery has not been connected yet. Copy your brief so you do not lose it.')
    sending = true; const btn = $('[data-next]', form); btn.textContent = 'Sending…'; btn.disabled = true
    try {
      const r = await fetch(CFG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...read(), subject: `Project brief from ${read().name}`, ...(CFG.accessKey ? { access_key: CFG.accessKey } : {}) }), signal: AbortSignal.timeout(15000) })
      const body = await r.json().catch(() => ({})); if (!r.ok || body.success === false) throw new Error()
      const box = el('div', { class: 'notice' }), s = el('strong'), p = el('p'); s.textContent = 'Your brief was sent.'; p.textContent = 'The form service accepted it. We will reply using your preferred contact method.'; box.append(s, p); $('[data-o=result]', form).replaceChildren(box)
      store.del('kole-brief'); draft = {}; btn.hidden = true; $('[data-back]', form).hidden = true
    } catch { notSent('The form service did not accept it. Check your connection and try again, or copy your brief.'); btn.textContent = 'Try again' } finally { sending = false; btn.disabled = false }
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); if (sending) return; if (at < 4) { if (valid(at)) show(at + 1, true) } else if ([0, 1, 2, 3].every((n) => { if (valid(n)) return true; show(n); valid(n); return false })) send() })
  $('[data-back]', form).addEventListener('click', () => show(at - 1, true))
  $('[data-clear]', form).addEventListener('click', () => { form.reset(); draft = {}; store.del('kole-brief'); $$('.err', form).forEach((e) => e.remove()); $$('[aria-invalid]', form).forEach((e) => e.removeAttribute('aria-invalid')); show(0, true) })
  show(0)
})

/* hero model */
$$('[data-widget=hero]').forEach((w) => {
  const root = w.closest('.sheet'), stage = $('.stage', w), build = $('[data-i=build]', root), sun = $('[data-i=sun]', root), shadeOut = $('[data-o=shade]', root)
  const paint = () => {
    const b = +build.value, h = +sun.value; build.style.setProperty('--v', b + '%'); sun.style.setProperty('--v', ((h - 7) / 11) * 100 + '%')
    const word = b < 15 ? 'Drawing' : b < 45 ? 'Frame' : b < 85 ? 'Walls' : 'Home'; $('[data-o=build]', root).textContent = word; build.setAttribute('aria-valuetext', word)
    $('[data-o=sun]', root).textContent = hourText(h); sun.setAttribute('aria-valuetext', hourText(h))
    const t = (h - 12.5) / 5.5, f = $('footer'); f.style.setProperty('--sx', `${-t * 48}px`); f.style.setProperty('--sy', `${6 + Math.abs(t) * 18}px`)
  }
  const m = createModel($('canvas', w), 'house')
  if (!m) { stage.innerHTML = '<p style="padding:2rem">The 3D model needs WebGL, which this browser has turned off. The rest of the site works.</p>'; shadeOut.textContent = 'Shade reading unavailable.'; return }
  const goal = { build: 1, angle: 0.5, lift: 0, high: 0 }; let auto = !calm, start = null, dirty = true, raining = false, shown = false
  m.state.build = calm ? 1 : 0; if (calm) build.value = 100
  new ResizeObserver(() => { const r = stage.getBoundingClientRect(); if (r.width) { m.size(r.width, r.height); dirty = true } }).observe(stage)
  new IntersectionObserver(([e]) => { shown = e.isIntersecting; dirty = true }).observe(stage)
  build.addEventListener('input', () => { auto = false; goal.build = build.value / 100; paint(); dirty = true })
  sun.addEventListener('input', () => { m.state.hour = +sun.value; paint(); dirty = true })
  $$('[data-t]', w).forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); auto = false; goal.build = 1; build.value = 100; paint()
    if (b.dataset.t === 'lift') { goal.lift = goal.high = on ? 1 : 0 } else raining = m.state.rain = on
    dirty = true
  }))
  $$('[data-turn]', w).forEach((b) => b.addEventListener('click', () => { goal.angle += Number(b.dataset.turn) * 0.45; dirty = true }))
  let from = null
  stage.addEventListener('pointerdown', (e) => { if (e.target.tagName !== 'CANVAS') return; from = [e.clientX, goal.angle]; stage.setPointerCapture(e.pointerId) })
  stage.addEventListener('pointermove', (e) => { if (from) { goal.angle = from[1] - (e.clientX - from[0]) * 0.008; dirty = true } })
  for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { from = null })
  let lastText = ''
  m.renderer.setAnimationLoop((now) => {
    if (!shown) return
    if (auto) { start ??= now; const k = Math.min(1, Math.max(0, (now - start - 400) / 3400)); goal.build = m.state.build = k; build.value = Math.round(k * 100); paint(); dirty = true; if (k === 1) auto = false }
    for (const k of Object.keys(goal)) { const d = goal[k] - m.state[k]; if (Math.abs(d) > 0.001) { m.state[k] += d * (calm ? 1 : 0.12); dirty = true } else m.state[k] = goal[k] }
    if (raining && m.state.fill < 1) { m.state.fill = Math.min(1, m.state.fill + (calm ? 1 : 0.003)); dirty = true }
    if (!dirty && !(raining && !calm)) return
    const moved = dirty; dirty = false; m.draw(now)
    if (moved && !auto) {
      const text = raining ? `Rain on the roof runs to the tank: ${Math.round(m.state.fill * 100)}% full (illustration).` : goal.lift ? 'Roof lifted: two bedrooms either side of a shared room.' : +build.value < 85 ? 'Finish the build to read the shade.' : `Front windows in roof shade: ${m.shade()}% at ${hourText(+sun.value)}.`
      const key = raining ? text.replace(/\d+%/, `${Math.round(m.state.fill * 4) * 25}%`) : text
      if (key !== lastText) shadeOut.textContent = lastText = key
    }
  })
  paint()
})

/* single-file preview router */
if (CFG.preview) {
  const views = $$('[data-view]')
  const route = (focus) => {
    const id = views.some((v) => v.dataset.view === location.hash.slice(1)) ? location.hash.slice(1) : 'home'
    views.forEach((v) => { v.hidden = v.dataset.view !== id }); const v = views.find((x) => !x.hidden); document.title = v.dataset.title
    $$('[data-nav]').forEach((a) => a.dataset.nav === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))
    scrollTo({ top: 0, behavior: 'instant' }); if (focus) $('h1', v)?.focus({ preventScroll: true })
  }
  addEventListener('hashchange', () => route(true)); route(false)
}
