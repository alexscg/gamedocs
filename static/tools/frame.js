// Sync the embedded panel with the surrounding guide, including after a theme change.
const main=document.querySelector('main');
const measure=()=>parent.postMessage({rbHeight:Math.ceil(main.getBoundingClientRect().height)+4},location.origin);
window.addEventListener('message',event=>{
  if (event.origin!==location.origin||event.source!==parent||!['dark','light'].includes(event.data?.mode)) return;
  document.documentElement.dataset.theme=event.data.mode;
  window.dispatchEvent(new Event('resize'));
  measure();
});
new ResizeObserver(measure).observe(main);
window.addEventListener('load',measure);
document.fonts.ready.then(measure);
measure();