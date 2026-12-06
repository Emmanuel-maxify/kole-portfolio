import { firm } from './firm.mjs'
import { services, stages, faqs, projects } from './data.mjs'
import { readFileSync } from 'node:fs'
const climate = readFileSync(new URL('./climate.html', import.meta.url), 'utf8')
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const tba = (v) => v ? esc(v) : 'To be added'
export const logo = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 21 20 6l17 15" fill="none" stroke="#13241e" stroke-width="4"/><path d="M9 20v15h22V20" fill="none" stroke="#13241e" stroke-width="2" stroke-dasharray="4 3"/><circle cx="31" cy="8" r="5" fill="#f4b400"/></svg>'
export const navItems = [['projects', 'Projects'], ['services', 'Services'], ['process', 'Process'], ['plot', 'Will it fit?'], ['studio', 'Studio']]

export function render(L, img) {
  const head = (h, p) => `<div class="page-head"><div class="wrap"><h1 tabindex="-1">${h}</h1><p>${p}</p></div></div>`
  const secHead = (h, p) => `<div class="head"><h2>${h}</h2><p>${p}</p></div>`
  const band = (h, label = 'Start your brief') => `<div class="band"><div class="wrap"><h2>${h}</h2><a class="btn" href="${L('start')}">${label}</a></div></div>`
  const card = (p) => `<a class="card" data-type="${p.type}" href="${L(p.id)}"><figure><img src="${img(p.id + '-front')}" alt="Model view of the ${p.name.toLowerCase()} design study" width="1400" height="900" loading="lazy"><img src="${img(p.id + '-evening')}" alt="" width="1400" height="900" loading="lazy"></figure><div><h3>${p.name}</h3><p>${p.brief}</p><p><strong>${p.type}.</strong> Design study, unbuilt.</p></div></a>`
  const serviceCells = (full) => `<div class="grid">${services.map(([t, when, get, need]) => `<article class="cell"><h3>${t}</h3><p>${when}</p>${full ? `<dl><dt>You receive</dt><dd>${get}</dd><dt>We need from you</dt><dd>${need}</dd></dl>` : ''}</article>`).join('')}</div>`
  const faqList = faqs.map(([q, a]) => `<details class="faq"><summary><b>${q}</b></summary><div><p>${a}</p></div></details>`).join('')
  const pages = {}
  const add = (id, title, description, body) => { pages[id] = { title, description, body } }

  add('home', `${firm.name} ${firm.descriptor}: buildings for hot, wet climates`, 'Architectural design for homes, schools and commercial buildings that stay cooler and drier by design. Feasibility, drawings, approvals and site supervision.', `
<div class="hero wrap"><div class="sheet">
  <div class="intro"><h1 tabindex="-1"><span>Drawn for</span> <span>the sun.</span> <span>Built for</span> <span>the rain.</span></h1>
  <p>${firm.name} designs homes, learning spaces and commercial buildings for hot, wet places, from the first site visit to handover.</p>
  <div class="acts"><a class="btn solid" href="${L('start')}">Book a consultation</a><a class="btn" href="${L('plot')}">Will it fit my plot?</a></div></div>
  <div data-widget="hero" class="hero-widget">
    <div class="stage"><canvas role="img" aria-label="Three-dimensional model of a raised house with a deep roof, veranda, screen wall and rain tank"></canvas>
      <div class="toggles"><button type="button" data-t="lift" aria-pressed="false">Lift the roof</button><button type="button" data-t="rain" aria-pressed="false">Make it rain</button></div>
      <div class="turn"><button type="button" data-turn="-1" aria-label="Turn the house left">↺</button><button type="button" data-turn="1" aria-label="Turn the house right">↻</button></div></div>
  </div>
  <div class="controls">
    <div class="ctl"><label>Build the house <output data-o="build">Drawing</output><input data-i="build" type="range" min="0" max="100" value="0" style="--v:0%"></label><div class="ticks" aria-hidden="true"><span>Drawing</span><span>Frame</span><span>Walls</span><span>Home</span></div></div>
    <div class="ctl"><label>Move the sun <output data-o="sun">3:00 pm</output><input data-i="sun" type="range" min="7" max="18" step="0.25" value="15" style="--v:72%;--c:#f4b400"></label><div class="ticks" aria-hidden="true"><span>7 am</span><span>Noon</span><span>6 pm</span></div></div>
    <div class="ctl title"><p role="status" data-o="shade">Measuring window shade…</p><p>An illustrative study model. Drag to turn it.</p></div>
  </div>
</div></div>
<section><div class="wrap">${secHead('What we can do for you', 'Take the whole journey with us, or bring us in for the part you need.')}${serviceCells(false)}<p style="margin-top:1.5rem"><a class="btn" href="${L('services')}">Services in detail</a></p></div></section>
<section style="padding-top:0"><div class="wrap">${secHead('Design studies', 'Unbuilt studies that show how we approach a brief. Open one to see the plan and look under the roof.')}<div class="cards">${projects.map(card).join('')}</div></div></section>
${climate}
<section><div class="wrap two"><div><h2>Check your plot first</h2></div><div class="prose"><p>Enter your plot size, setbacks and the rooms you want. You will see roughly whether the footprint fits and what another floor changes.</p><p><a class="btn solid" href="${L('plot')}">Open the plot checker</a></p></div></div></section>
${band('Have land, an idea or a building that needs more?')}`)

  add('projects', `Design studies | ${firm.name}`, 'Unbuilt design studies for a veranda house, a classroom block and a market pavilion.', `${head('Design studies', 'These are studies, not completed buildings. They show our thinking while built work is documented.')}
<section><div class="wrap" data-widget="filter"><h2 class="sr">All studies</h2><div class="tabs" role="group" aria-label="Filter by type">${['All', ...projects.map((p) => p.type)].map((t, i) => `<button type="button" class="btn" aria-pressed="${!i}" data-f="${t}">${t}</button>`).join('')}</div><div class="cards">${projects.map(card).join('')}</div></div></section>${band('Planning something like these?')}`)

  projects.forEach((p, n) => {
    const next = projects[(n + 1) % projects.length]
    add(p.id, `${p.name} study | ${firm.name}`, p.brief, `${head(p.name, p.brief)}
<section><div class="wrap">
  <div data-widget="views"><div class="shot"><img src="${img(p.id + '-front')}" alt="${p.name}: daytime model view" width="1400" height="900"></div>
  <div class="views" role="group" aria-label="Model views">${[['front', 'Daytime', 'daytime model view'], ['open', 'Roof off', 'model with the roof lifted'], ['evening', 'Late sun', 'model in late afternoon sun']].map(([v, l, a], i) => `<button type="button" class="btn" aria-pressed="${!i}" data-src="${v === 'front' ? img(p.id + '-front') : img(p.id + '-' + v)}" data-alt="${p.name}: ${a}">${l}</button>`).join('')}</div></div>
  <dl class="facts"><div><dt>Building type</dt><dd>${p.type}</dd></div><div><dt>Status</dt><dd>Design study, unbuilt</dd></div><div><dt>Scope shown</dt><dd>Concept layout and climate strategy</dd></div></dl>
  <div class="two"><div class="prose"><h2>The problem</h2><p>${p.challenge}</p></div><div><h2 style="font-size:2rem;margin-bottom:1rem">The response</h2><ul class="list">${p.response.map((r) => `<li>${r}</li>`).join('')}</ul></div></div>
</div></section>
<section style="padding-top:0"><div class="wrap">${secHead('Walk the plan', 'Tap a room to read why it sits there. Diagrammatic, not to scale.')}<div class="proj" data-widget="plan" data-project="${p.id}"><div class="plan"><svg viewBox="0 0 720 480" role="group" aria-label="${p.name} floor plan"></svg></div><div class="info"><div class="note" aria-live="polite" style="margin:0;border:0;padding:0"><h3></h3><p></p></div></div></div>
<p class="acts" style="margin-top:2rem"><a class="btn solid" href="${L('start')}" data-brief="${p.type}">Discuss a project like this</a><a class="btn" href="${L(next.id)}">Next study: ${next.name}</a></p></div></section>`)
  })

  add('services', `Architectural services | ${firm.name}`, 'Feasibility and site advice, home design, public and commercial buildings, renovation, approval drawings and site supervision.', `${head('Services', 'Each service has a clear start, a list of what you receive and what we need from you.')}
<section><div class="wrap"><h2 class="sr">What each service covers</h2>${serviceCells(true)}</div></section><section style="padding-top:0"><div class="wrap">${secHead('Fees', 'We do not publish a one-size price. After a first conversation and brief you get a written proposal setting out scope, stages, fees and what is excluded.')}</div></section>${band('Not sure which one you need?', 'Ask us')}`)

  add('process', `How a project runs | ${firm.name}`, 'The seven stages of an architecture project, your role at each and what you receive. Plus common questions.', `${head('From brief to key', 'Seven stages, in order. Open each one to see what happens, your part and what you get.')}
<section><div class="wrap">${stages.map(([t, a, b, c], i) => `<details${i ? '' : ' open'}><summary><b><i>${i + 1}</i>${t}</b></summary><div><p><strong>What happens</strong><br>${a}</p><p><strong>Your part</strong><br>${b}</p><p><strong>You receive</strong><br>${c}</p></div></details>`).join('')}</div></section>
<section style="padding-top:0"><div class="wrap">${secHead('Common questions', 'Answers to what people usually ask before a first meeting.')}${faqList}</div></section>${band('Ready for stage one?', 'Book a consultation')}`)

  const num = (k, l, v, min, max) => `<label>${l}<input class="num" type="number" inputmode="decimal" data-n="${k}" value="${v}" min="${min}" max="${max}"></label>`
  add('plot', `Will it fit my plot? | ${firm.name}`, 'Enter your plot size, setbacks and rooms to see roughly whether a building footprint fits.', `${head('Will it fit my plot?', 'A first check before you commit to a layout. It assumes a rectangular, level plot and is not a design or an approval.')}
<section><div class="wrap plot" data-widget="plot">
 <div><h2 style="font-size:2rem;margin-bottom:1rem">Your plot, in metres</h2><div class="nums">${num('w', 'Width', 15, 6, 200)}${num('d', 'Depth', 30, 6, 200)}${num('floors', 'Floors', 1, 1, 4)}</div>
 <h2 style="font-size:2rem;margin-bottom:.5rem">Setbacks, in metres</h2><p style="color:var(--soft);margin-bottom:1rem">Starting assumptions only. Your planning authority sets the real distances.</p><div class="nums">${num('front', 'Front', 6, 0, 30)}${num('side', 'Each side', 3, 0, 30)}${num('rear', 'Rear', 3, 0, 30)}</div>
 <h2 style="font-size:2rem;margin-bottom:.5rem">Rooms</h2><div class="rooms"></div></div>
 <div class="draw"><p class="verdict" role="status"></p><svg role="img" aria-label="Plot diagram showing setbacks and building footprint"></svg><dl class="review" style="margin:0"></dl><p data-o="hint"></p><a class="btn solid" href="${L('start')}" data-useplot>Add this to my brief</a></div>
</div></section>`)

  add('studio', `The studio | ${firm.name}`, `About ${firm.name} ${firm.descriptor}: design principles, professional details and contact information.`, `${head('The studio', 'We start with the site, the weather and the way you live or work. Style comes after those.')}
<section><div class="wrap"><h2 class="sr">Our principles</h2><div class="grid four">${[['Shade before machines', 'Orientation, roof depth and openings are decided early, when changing them is cheap.'], ['Rain is a design input', 'Floor levels, gutters, drainage and storage are drawn with the building.'], ['Build with what can be built', 'Materials and details should suit local skills, supply and maintenance.'], ['Plain decisions', 'You see options, trade-offs and costs of change in ordinary language.']].map(([t, d]) => `<article class="cell"><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></div></section>
<section style="padding-top:0"><div class="wrap two"><div class="prose"><h2>Professional details</h2><p>In Nigeria, architects are registered by the Architects Registration Council of Nigeria. You can check any architect or firm by registration number on the <a href="https://arconigeria.gov.ng" target="_blank" rel="noopener">ARCON website</a>.</p></div>
<dl class="review"><div><dt>Principal architect</dt><dd>${tba(firm.principal)}</dd></div><div><dt>ARCON registration</dt><dd>${tba(firm.arcon)}</dd></div><div><dt>Office</dt><dd>${tba(firm.address)}</dd></div><div><dt>Opening hours</dt><dd>${tba(firm.hours)}</dd></div></dl></div></section>${band('Come with questions.', 'Book a consultation')}`)

  const radios = (name, list) => `<div class="choices">${list.map((v) => `<label><input type="radio" name="${name}" value="${v}">${v}</label>`).join('')}</div>`
  const step = (i, title, body) => `<div data-step="${i}"${i ? ' hidden' : ''}><h2 tabindex="-1">${title}</h2><div class="fields">${body}</div></div>`
  add('start', `Start a project | ${firm.name}`, 'Write your project brief in a few steps and request a consultation.', `${head('Start your project', 'Four short steps and a review. Your draft stays in this browser until you send it or clear it.')}
<section><div class="wrap two" style="align-items:start"><form class="wiz" data-widget="wizard" novalidate>
<ol class="progress">${['Project', 'Site', 'Scope', 'You', 'Review'].map((s) => `<li>${s}</li>`).join('')}</ol>
${step(0, 'What are we designing?', `<fieldset class="full" data-req="type"><legend>Building type</legend>${radios('type', ['Homes', 'Learning', 'Commerce', 'Something else'])}</fieldset><fieldset class="full" data-req="work"><legend>Kind of work</legend>${radios('work', ['New building', 'Renovation or extension', 'Advice only'])}</fieldset>`)}
${step(1, 'Tell us about the site', `<label class="full">Town or area, and state or country<input name="location" required></label><label>Do you have the land?<select name="land" required><option value="">Choose one</option><option>Yes, I own it</option><option>Buying it now</option><option>Still looking</option><option>It is an existing building</option></select></label><label>Plot size (optional)<input name="plot" placeholder="For example 15 m by 30 m"></label>`)}
${step(2, 'Scope and timing', `<label class="full">What do you need in the building?<textarea name="needs" rows="5" required></textarea></label><label>When would you like to start?<select name="timing" required><option value="">Choose one</option><option>Within 3 months</option><option>In 3 to 12 months</option><option>Later than a year</option><option>Not sure yet</option></select></label><label>Budget range (optional)<input name="budget" placeholder="Include the currency"></label>`)}
${step(3, 'How do we reach you?', `<label>Full name<input name="name" autocomplete="name" required></label><label>Email address<input name="email" type="email" autocomplete="email" required></label><label>Phone number (optional)<input name="phone" type="tel" autocomplete="tel"></label><label>Preferred contact<select name="contact"><option>Email</option><option>Phone call</option><option>WhatsApp</option></select></label><label>Preferred consultation date (optional)<input name="date" type="date"></label><label>Best time<select name="time"><option>Morning</option><option>Afternoon</option><option>Either</option></select></label><label class="full check"><input type="checkbox" name="consent" required><span>I agree that these details may be used to respond to my enquiry. <a href="${L('privacy')}">Privacy notice</a></span></label><input name="company_site" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px">`)}
<div data-step="4" hidden><h2 tabindex="-1">Check your brief</h2><dl class="review"></dl><div data-o="result" aria-live="polite"></div></div>
<div class="nav-row"><button type="button" class="btn" data-back>Back</button><button type="submit" class="btn solid" data-next>Continue</button></div>
<p style="margin-top:1rem"><button type="button" data-clear style="background:none;border:0;text-decoration:underline;min-height:44px">Clear my draft</button></p>
</form>
<aside class="prose"><h2 style="margin-top:0">What happens next</h2><p>We read your brief, reply with any questions and agree a time to talk. The requested date is a preference until we confirm it.</p><h2>Contact the studio</h2><dl class="review"><div><dt>Email</dt><dd>${firm.email && !firm.sample ? `<a href="mailto:${esc(firm.email)}">${esc(firm.email)}</a>` : tba(firm.email)}</dd></div><div><dt>Phone</dt><dd>${tba(firm.phone)}</dd></div><div><dt>WhatsApp</dt><dd>${firm.sample ? tba(firm.phone) : firm.whatsapp ? `<a href="https://wa.me/${esc(firm.whatsapp)}" target="_blank" rel="noopener">+${esc(firm.whatsapp)}</a>` : 'To be added'}</dd></div></dl></aside></div></section>`)

  add('privacy', `Privacy notice | ${firm.name}`, 'How enquiry details are used.', `${head('Privacy notice', 'How we handle the details you give us in a project brief.')}
<section><div class="wrap prose"><h2>What we collect</h2><p>The details you type into the project brief: contact information, site location and information about your project.</p><h2>Why</h2><p>To respond to your enquiry and prepare for a consultation.</p><h2>Your browser</h2><p>An unfinished brief is saved in your own browser so you can return to it. “Clear my draft” removes it. This site sets no advertising cookies.</p><h2>Delivery</h2><p>Briefs sent online pass through a form service to our studio. We keep enquiries that do not become projects for up to 12 months, then delete them.</p><h2>Your choices</h2><p>You can ask to see, correct or delete your details using the studio’s contact information.</p></div></section>`)
  return pages
}

export const chrome = (L) => ({
  header: `<a class="skip" href="#content" data-skip>Skip to content</a><header><div class="wrap"><a class="logo disp" href="${L('home')}">${logo}${firm.name}</a><nav id="nav" aria-label="Main">${navItems.map(([id, t]) => `<a data-nav="${id}" href="${L(id)}">${t}</a>`).join('')}<a data-nav="start" href="${L('start')}">Start a project</a></nav><a class="btn cta" href="${L('start')}">Book a consultation</a><button type="button" class="btn menu" aria-expanded="false" aria-controls="nav">Menu</button></div></header>`,
  footer: `<footer><div class="wrap"><p class="big disp" aria-hidden="true">${firm.name}</p><div class="foot-cols"><div><h2>${firm.name} ${firm.descriptor}</h2><p>Architecture for hot, wet climates.</p></div><div><h2>Explore</h2>${navItems.map(([id, t]) => `<a href="${L(id)}">${t}</a>`).join('')}</div><div><h2>Contact</h2><p>Email: ${tba(firm.email)}<br>Phone: ${tba(firm.phone)}<br>Office: ${tba(firm.address)}</p><a href="${L('start')}">Start a project</a></div></div><div class="foot"><p>© ${new Date().getFullYear()} ${firm.name} ${firm.descriptor}. Project images are unbuilt design studies.${firm.sample ? ' Kọ́lé is a fictional studio; names and contact details are samples.' : ''}</p><p><small>Created by <a href="https://mirellix.vercel.app">Mirellix</a></small></p><a href="${L('privacy')}">Privacy notice</a></div></div></footer>`,
})
