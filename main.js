(() => {
  const d = document, root = d.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CONTACT_EMAIL = 'buildwithsangrachna@gmail.com';
  // Digits only, with country code, no +. Leave empty to hide all [data-whatsapp] elements.
  const WHATSAPP_NUMBER = '919730013876';
  const WHATSAPP_PREFILL = "Hi Sangrachna, I'd like to talk about a project.";

  const waUrl = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent(WHATSAPP_PREFILL)}`
    : '';
  d.querySelectorAll('[data-whatsapp]').forEach((el) => {
    if (!waUrl) {
      el.removeAttribute('href');
      const wrap = el.closest('[data-whatsapp-wrap]') || el;
      wrap.hidden = true;
      return;
    }
    el.href = waUrl;
    el.hidden = false;
    const wrap = el.closest('[data-whatsapp-wrap]');
    if (wrap) wrap.hidden = false;
  });

  // Header state
  const header = d.querySelector('[data-header]');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('scrolled', y > 40);
    header.classList.toggle('hide', y > 600 && y > lastY && !d.body.classList.contains('menu-open'));
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile nav
  const toggle = d.querySelector('[data-nav-toggle]'), list = d.querySelector('[data-nav-list]');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    list.classList.toggle('open', open);
    d.body.classList.toggle('menu-open', open);
    d.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  list.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && list.classList.contains('open')) { setMenu(false); toggle.focus(); } });


  // Co-creators: render from the in-page JSON (kept in sync with co-creators.json)
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeHref = (url) => /^(https?:)\/\//i.test(url) ? url : '';
  const renderLinks = (links = []) => {
    const items = links.map((l) => {
      const href = safeHref(l.url || '');
      if (!href) return '';
      return `<li><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(l.label || href)}</a></li>`;
    }).filter(Boolean).join('');
    return items ? `<ul class="creator-links">${items}</ul>` : '';
  };
  const renderCard = (p, heading) => {
    const meta = [p.role, p.location].filter(Boolean).join(' · ');
    return `<${heading} class="creator-card reveal" data-creator-id="${esc(p.id || '')}">
      <h3>${esc(p.name)}</h3>
      ${p.org ? `<p class="creator-org">${esc(p.org)}</p>` : ''}
      ${meta ? `<p class="creator-meta">${esc(meta)}</p>` : ''}
      ${renderLinks(p.links)}
    </${heading}>`;
  };
  const mount = d.querySelector('[data-co-creators]');
  const dataEl = d.getElementById('co-creators-data');
  if (mount && dataEl) {
    try {
      const data = JSON.parse(dataEl.textContent);
      const people = (data.people || []).map((p) => renderCard(p, 'article')).join('');
      const mentors = (data.mentors || []).map((p) => renderCard(p, 'article').replace('creator-card', 'creator-card mentor-card').replace('<h3>', '<h4>').replace('</h3>', '</h4>')).join('');
      const resources = (data.resources || []).map((r) => {
        const href = safeHref(r.url || '');
        return href ? `<li><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(r.label || href)}</a></li>` : '';
      }).join('');
      mount.innerHTML = `
        <div class="creator-grid">${people}</div>
        ${mentors || resources ? `<div class="mentor-block">
          <h3>Mentors and teachers</h3>
          <div class="mentor-row">${mentors}</div>
          ${resources ? `<p class="network-intro">Two sites in the wider network, shared with us as resources rather than as anyone’s own page.</p>
          <ul class="network-links">${resources}</ul>` : ''}
        </div>` : ''}
      `;
    } catch (err) {
      mount.innerHTML = '<p class="lede">The co-creators list could not be shown just now.</p>';
    }
  }

  // Reveal on scroll (staggered within a parent)
  const els = d.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); }
  else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target, sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
        el.style.transitionDelay = Math.min(sibs.indexOf(el), 4) * 90 + 'ms';
        el.classList.add('in'); io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(el => io.observe(el));
  }

  // Domains: highlight the active domain and its node on the wheel
  const domains = d.querySelectorAll('.domain'), nodes = d.querySelectorAll('.wheel-node'), labels = d.querySelectorAll('.wheel-labels text');
  if ('IntersectionObserver' in window) {
    const dio = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const n = en.target.dataset.domain;
        domains.forEach(x => x.classList.toggle('active', x === en.target));
        nodes.forEach(x => x.classList.toggle('on', x.dataset.node === n));
        labels.forEach((x, i) => x.classList.toggle('on', String(i + 1) === n));
      });
    }, { rootMargin: '-40% 0px -45% 0px' });
    domains.forEach(x => dio.observe(x));
  } else domains.forEach(x => x.classList.add('active'));

  // Contact form → mailto (no backend)
  const form = d.querySelector('[data-contact-form]'), status = d.querySelector('[data-form-status]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach(f => {
      const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.setAttribute('aria-invalid', String(bad)); if (bad && ok) { f.focus(); ok = false; }
    });
    if (!ok) { status.textContent = 'Please add your name, a valid email and a few words about the vision.'; return; }
    const v = Object.fromEntries(new FormData(form));
    const subject = `Sangrachna enquiry: ${v.type}`;
    const body = `Name: ${v.name}\nEmail: ${v.email}\nProject: ${v.type}\nSite: ${v.where || '-'}\n\n${v.message}`;
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Your email app should open with the message ready. If it doesn’t, write to ' + CONTACT_EMAIL + '.';
  });

  d.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();
