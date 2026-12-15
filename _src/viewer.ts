const viewer = document.body
const intro = document.querySelector<HTMLElement>('#project-intro')!
const launch = document.querySelector<HTMLButtonElement>('#launch')!
const readWhy = document.querySelector<HTMLButtonElement>('#read-why')!
const actions = document.querySelector<HTMLElement>('.viewer-actions')!
const expand = document.querySelector<HTMLButtonElement>('#expand')!
const stage = document.querySelector<HTMLElement>('#project-app')!
const frame = stage.querySelector('template')!.content.querySelector('iframe')!
const standalone = document.querySelector<HTMLAnchorElement>('#standalone')!

// Keep the app inert until the reader opens it. Hide it in place on
// subsequent visits to the introduction to preserve maps and scenarios.
function showIntro(reading:boolean) {
  viewer.classList.toggle('introducing',reading)
  intro.hidden=!reading
  stage.hidden=actions.hidden=reading
  if(!reading && !frame.isConnected) stage.append(frame)
  window.scrollTo(0,0)
  document.querySelector<HTMLElement>(reading?'#why-heading':'h1')!.focus({preventScroll:true})
}
launch.hidden=false
launch.onclick=()=>showIntro(false)
readWhy.onclick=async()=>{
  if(document.fullscreenElement) await document.exitFullscreen()
  expanded(false)
  showIntro(true)
}

// Tab moves focus into a different document. Chromium reports the iframe
// as active without matching :focus-visible on the frame itself.
let tabbing=false
document.addEventListener('keydown',event=>{tabbing=event.key==='Tab'})
document.addEventListener('focusin',()=>{tabbing=false})
window.addEventListener('blur',()=>{
  frame.classList.toggle('keyboard-focus',tabbing && document.activeElement===frame)
  tabbing=false
})
window.addEventListener('focus',()=>frame.classList.remove('keyboard-focus'))

// Keep the same iframe mounted, including on mobile browsers without
// native full-screen support, so opening a larger view retains app state.
function expanded(active:boolean) {
  viewer.classList.toggle('expanded',active)
  const label=active?'Exit full screen':'Full screen'
  expand.title=label
  expand.setAttribute('aria-label',label)
  expand.querySelector('span')!.textContent=label
}
expand.onclick=async()=>{
  if(document.fullscreenElement) return document.exitFullscreen()
  if(viewer.classList.contains('expanded')) return expanded(false)
  if(document.fullscreenEnabled){
    try { await document.documentElement.requestFullscreen(); return }
    catch { /* Use the edge-to-edge layout if the browser denies the request. */ }
  }
  expanded(true)
}
document.addEventListener('fullscreenchange',()=>expanded(!!document.fullscreenElement))
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !document.fullscreenElement) expanded(false)
})

// CivicLens encodes the selected scenario in its URL. Open that same
// scenario separately, without inspecting the cross-origin globe.
if(standalone.origin===location.origin){
  const update=()=>{ standalone.hash=frame.contentWindow?.location.hash??'' }
  standalone.addEventListener('focus',update)
  standalone.addEventListener('pointerdown',update)
  standalone.addEventListener('click',update)
}
