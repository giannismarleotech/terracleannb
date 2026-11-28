(() => {
  document.querySelectorAll('[data-project]').forEach(button => {
    button.addEventListener('click', () => {
      const dialog = document.getElementById('project-' + button.dataset.project);
      dialog.showModal();
      dialog.scrollTop = 0;
      document.body.classList.add('project-is-open');
    });
  });
  document.querySelectorAll('.project-dialog').forEach(dialog => {
    dialog.addEventListener('close', () => document.body.classList.remove('project-is-open'));
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      }
    });
    dialog.querySelector('[data-project-contact]').addEventListener('click', () => dialog.close());
  });

})();

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          reveal.unobserve(entry.target);
        }
      });
    }, {threshold: .08});
    document.querySelectorAll('.project-card,.work-heading,h2.sec').forEach(element => {
      element.classList.add('motion-ready');
      reveal.observe(element);
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) document.querySelectorAll('.motion-ready').forEach(element => element.classList.add('is-visible'));
    });
  }
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
      document.querySelectorAll('.project-card').forEach(card => {
        card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
        if (!card.hidden) card.classList.add('is-visible');
      });
    });
  });
  document.querySelectorAll('[data-gallery]').forEach(gallery => {
    const slides = [...gallery.querySelectorAll('.gallery-slide')];
    const thumbs = [...gallery.querySelectorAll('.gallery-thumb')];
    let current = 0;
    let touchX = null;
    let touchY = null;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== current; });
      thumbs.forEach((thumb, i) => thumb.setAttribute('aria-pressed', String(i === current)));
      gallery.querySelector('.gallery-counter').textContent = (current + 1) + ' / ' + slides.length;
    }
    gallery.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => show(current + Number(button.dataset.step))));
    thumbs.forEach((thumb, index) => thumb.addEventListener('click', () => show(index)));
    gallery.closest('dialog').addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        show(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    const stage = gallery.querySelector('.gallery-stage');
    stage.addEventListener('touchstart', event => {
      if (event.touches.length !== 1) { touchX = null; return; }
      touchX = event.touches[0].clientX;
      touchY = event.touches[0].clientY;
    }, {passive:true});
    stage.addEventListener('touchend', event => {
      if (touchX === null) return;
      const dx = event.changedTouches[0].clientX - touchX;
      const dy = event.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    }, {passive:true});
    stage.addEventListener('touchcancel', () => { touchX = null; }, {passive:true});
  });
})();
