import { createModel } from './model.js'
window.shot = (kind, view) => {
  const c = document.createElement('canvas'); document.body.append(c)
  const m = createModel(c, kind, { still: true }); m.size(1400, 900)
  Object.assign(m.state, { front: { angle: 0.5, hour: 14 }, open: { angle: 0.35, hour: 11, lift: 1, high: 1 }, evening: { angle: -0.65, hour: 17.4 } }[view]); m.draw()
  const out = document.createElement('canvas'); out.width = 1400; out.height = 900
  const x = out.getContext('2d'); x.fillStyle = view === 'evening' ? '#f3e3c4' : '#e3eadf'; x.fillRect(0, 0, 1400, 900); x.drawImage(c, 0, 0)
  m.renderer.dispose(); m.renderer.forceContextLoss(); c.remove()
  return out.toDataURL('image/webp', 0.82)
}
