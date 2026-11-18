// The holding page's only script. In <head> without defer, so the mode is set before the page paints: the visitor's
// own choice (localStorage `shade-lights`, as the site keeps it), else night. Then, once the page is there, the Lights
// button switches it, and the hero's light follows a mouse (not touch: there it rests where the styles put it).
const root = document.documentElement

function saved() {
  try {
    return window.localStorage.getItem('shade-lights')
  } catch {
    return null // a private window or blocked storage: night, as for a first visit
  }
}

function setDay(day) {
  if (day) root.dataset.lights = 'day'
  else delete root.dataset.lights
}

setDay(saved() === 'day')

document.addEventListener('DOMContentLoaded', () => {
  const lights = document.getElementById('h-lights')
  const hero = document.querySelector('.h-hero')
  if (!lights || !hero) throw new Error('holding page: the Lights button or the hero is missing')

  lights.setAttribute('aria-pressed', String(root.dataset.lights === 'day'))
  lights.addEventListener('click', () => {
    const day = root.dataset.lights !== 'day'
    setDay(day)
    lights.setAttribute('aria-pressed', String(day))
    try {
      window.localStorage.setItem('shade-lights', day ? 'day' : 'night')
    } catch {
      // not kept in a private window; the page still switches
    }
  })

  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return
    const box = hero.getBoundingClientRect()
    if (!box.width || !box.height) return
    hero.style.setProperty('--x', `${((event.clientX - box.left) / box.width) * 100}%`)
    hero.style.setProperty('--y', `${((event.clientY - box.top) / box.height) * 100}%`)
  })
})
