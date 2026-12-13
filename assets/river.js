const switches = document.querySelectorAll('[data-cleaning]');
switches.forEach(button => button.addEventListener('click', () => {
  switches.forEach(tab => tab.setAttribute('aria-pressed',String(tab===button)));
  document.querySelectorAll('[data-cleaning-pane]').forEach(pane => {
    pane.hidden = pane.dataset.cleaningPane !== button.dataset.cleaning;
  });
}));
const services = [...document.querySelectorAll('.service-list details')];
const examples = ['project-0','terras','oprit','project-9','terras','oprit'];
const photo = document.querySelector('.example img');
services.forEach((service,i) => {
  service.addEventListener('toggle', () => {
    if (!service.open) return;
    services.forEach(other=>{if(other!==service) other.open=false});
    photo.src='assets/'+examples[i]+'.webp';
    photo.alt=service.querySelector('summary').lastChild.textContent;
  });
});
document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{
  document.querySelector('#q-type').selectedIndex=Number(a.dataset.service);
}));
const float = document.querySelector('.wa-float');
const obstructions = new Set();
const preventOverlap = new IntersectionObserver(entries=>{
  for (const entry of entries) {
    if(entry.isIntersecting) obstructions.add(entry.target);
    else obstructions.delete(entry.target);
  }
  float.hidden = obstructions.size>0;
});
document.querySelectorAll('.hero,.promise,footer.site,#contact').forEach(el=>preventOverlap.observe(el));
