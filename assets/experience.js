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
