(() => {
  const d = document;
  d.documentElement.classList.add('js');

  const CONTACT_EMAIL = 'buildwithsangrachna@gmail.com';
  const WHATSAPP_NUMBER = '919730013876';
  const WHATSAPP_PREFILL = "Hi Sangrachna, I'd like to talk about a project.";
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_PREFILL)}`;

  d.querySelectorAll('[data-whatsapp]').forEach((el) => {
    el.href = waUrl;
    el.hidden = false;
    const wrap = el.closest('[data-whatsapp-wrap]');
    if (wrap) wrap.hidden = false;
  });

  const header = d.querySelector('[data-header]');
  const onScroll = () => {
    if (!header) return;
    const y = scrollY;
    header.classList.toggle('scrolled', y > 40);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = d.querySelector('[data-nav-toggle]');
  const list = d.querySelector('[data-nav-list]');
  if (toggle && list) {
    const setMenu = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      list.classList.toggle('open', open);
      d.body.classList.toggle('menu-open', open);
      d.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    list.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && list.classList.contains('open')) { setMenu(false); toggle.focus(); }
    });
  }

  d.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  const toast = d.querySelector('[data-toast]');
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2800);
  };

  d.querySelectorAll('[data-mock-action]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const press = el.getAttribute('data-mock-action');
      if (press === 'toggle') {
        el.classList.toggle('is-on');
        const on = el.classList.contains('is-on');
        if (el.dataset.onLabel && el.dataset.offLabel) {
          el.textContent = on ? el.dataset.onLabel : el.dataset.offLabel;
        }
        const row = el.closest('tr, .queue-item, li');
        const pill = row && row.querySelector('[data-status-pill]');
        if (pill && el.dataset.statusOn && el.dataset.statusOff) {
          const useOn = el.dataset.role === 'feature' ? on : !on;
          // feature button: on = featured; hide button: on = hidden
        }
        if (el.dataset.role === 'hide' && pill) {
          pill.textContent = on ? 'Hidden' : (pill.dataset.publicLabel || 'Public');
          pill.className = 'pill ' + (on ? 'pill-hidden' : 'pill-public');
          pill.setAttribute('data-status-pill', '');
        }
        if (el.dataset.role === 'feature' && pill) {
          // keep public/hidden, just add/remove featured sibling if any
        }
      }
      showToast(el.dataset.toast || 'This is a mockup. Nothing is saved.');
    });
  });

  d.querySelectorAll('form[data-mock-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('This is a mockup. Nothing is saved or sent.');
    });
  });

  // Compose tabs on the editor
  const tabs = d.querySelectorAll('[data-compose-tab]');
  const panes = d.querySelectorAll('[data-compose-pane]');
  if (tabs.length) {
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const id = tab.getAttribute('data-compose-tab');
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('is-on', on);
          t.setAttribute('aria-selected', String(on));
        });
        panes.forEach((p) => { p.hidden = p.getAttribute('data-compose-pane') !== id; });
      });
    });
  }

  // Visual-only audio play button
  d.querySelectorAll('[data-player-btn]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('Sample player only. There is no recording attached.');
    });
  });
})();
