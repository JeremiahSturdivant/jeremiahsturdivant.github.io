const viewer = document.body
const expand = document.querySelector<HTMLButtonElement>('#expand')!
const frame = document.querySelector('iframe')!
const standalone = document.querySelector<HTMLAnchorElement>('#standalone')!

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
expand.hidden=false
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
