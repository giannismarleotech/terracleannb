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

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = document.querySelectorAll('section .kicker,section h2.sec,.work-heading,.card,.step,.ba,.eco,.cta-band,.info-list .row,form.quote,.faq details,.project-card,footer.site .cols>div');
  let observer;
  if (!reduced.matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('tc-seen');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:.08});
    targets.forEach(element => {
      // Avoid applying two entrance transforms to nested headings.
      if (element.matches('h2.sec,.kicker') && element.closest('.work-heading')) return;
      const siblings = [...element.parentElement.children];
      element.style.setProperty('--tc-delay', Math.min(siblings.indexOf(element) * 55, 165) + 'ms');
      element.classList.add('tc-reveal');
      observer.observe(element);
    });
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      observer?.disconnect();
      targets.forEach(element => element.classList.add('tc-seen'));
    }
  });
  document.addEventListener('click', event => {
    const control = event.target.closest('.btn,.project-card,.gallery-thumb,.project-filters button,.nav-toggle');
    if (!control || reduced.matches) return;
    control.querySelector('.tc-ripple')?.remove();
    const rect = control.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'tc-ripple';
    ripple.setAttribute('aria-hidden','true');
    ripple.style.left = (event.detail ? event.clientX - rect.left : rect.width/2) + 'px';
    ripple.style.top = (event.detail ? event.clientY - rect.top : rect.height/2) + 'px';
    control.append(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
  const hero = document.querySelector('.hero');
  const footer = document.querySelector('footer.site');
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === hero) hero.classList.toggle('tc-offscreen',!entry.isIntersecting || document.hidden);
        else if (entry.isIntersecting) footer.classList.add('tc-footer-seen');
      });
    });
    visibility.observe(hero);
    visibility.observe(footer);
    document.addEventListener('visibilitychange', () => {
      const rect = hero.getBoundingClientRect();
      hero.classList.toggle('tc-offscreen',document.hidden || rect.bottom < 0 || rect.top > innerHeight);
    });
  }
})();
