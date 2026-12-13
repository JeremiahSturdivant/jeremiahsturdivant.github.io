(() => {
  window.renderCharts(document);
  const cite = document.querySelector('#cite');
  const box = document.querySelector('.citation');
  cite.setAttribute('aria-expanded','false');
  cite.onclick = () => {
    box.hidden = !box.hidden;
    cite.setAttribute('aria-expanded',String(!box.hidden));
  };
  document.querySelector('#print').onclick=()=>window.print();
  document.querySelector('#copy').onclick=async()=>{
    const status=document.querySelector('#copy-status');
    const text=document.querySelector('#reference');
    try {await navigator.clipboard.writeText(text.textContent);status.textContent='Copied';}
    catch {window.getSelection().selectAllChildren(text);status.textContent='Select Copy to finish.'}
  };
})();
