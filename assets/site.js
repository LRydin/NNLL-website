(() => {
  const root = document.documentElement;
  const display = document.querySelector('[data-reading]');
  display.hidden = false;
  const header = document.querySelector('.site-header');
  const sectionMenu = header.querySelector('[data-section-menu]');
  const sectionNav = header.querySelector('#site-nav');
  sectionMenu.hidden = false;
  header.classList.add('has-section-menu');
  const themeOptions = [...display.querySelectorAll('[data-theme-option]')];
  const sizeOptions = [...display.querySelectorAll('[data-size-option]')];

  function updateOptions() {
    for (const option of themeOptions) {
      option.setAttribute('aria-pressed', String(option.dataset.themeOption === (root.dataset.theme || 'light')));
    }
    for (const option of sizeOptions) {
      option.setAttribute('aria-pressed', String(option.dataset.sizeOption === (root.dataset.textSize || 'default')));
    }
  }

  function setPreference(attribute, value) {
    if (value === 'default') delete root.dataset[attribute];
    else root.dataset[attribute] = value;
    updateOptions();
    try {
      localStorage.setItem('nnll-reading', JSON.stringify({
        theme: root.dataset.theme,
        size: root.dataset.textSize,
      }));
    } catch { /* The controls still work without persistent storage. */ }
    if (attribute === 'theme') root.dispatchEvent(new Event('nnll-theme-change'));
  }

  for (const option of themeOptions) {
    option.addEventListener('click', () => setPreference('theme', option.dataset.themeOption));
  }
  for (const option of sizeOptions) {
    option.addEventListener('click', () => setPreference('textSize', option.dataset.sizeOption));
  }
  updateOptions();

  function setMenuOpen(open) {
    sectionMenu.setAttribute('aria-expanded', String(open));
    sectionNav.classList.toggle('mobile-open', open);
  }

  sectionMenu.addEventListener('click', () => {
    display.open = false;
    setMenuOpen(!sectionNav.classList.contains('mobile-open'));
  });
  display.addEventListener('toggle', () => {
    if (display.open) setMenuOpen(false);
  });
  sectionNav.addEventListener('click', (event) => {
    if (!event.target.closest('a') || !sectionNav.classList.contains('mobile-open')) return;
    setMenuOpen(false);
    sectionMenu.focus({ preventScroll: true });
  });
  document.addEventListener('click', (event) => {
    if (display.open && !display.contains(event.target)) display.open = false;
    if (!sectionMenu.contains(event.target) && !sectionNav.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (display.open) {
      display.open = false;
      display.querySelector('summary').focus();
    }
    if (sectionNav.classList.contains('mobile-open')) {
      setMenuOpen(false);
      sectionMenu.focus();
    }
  });

  const sectionLinks = [...sectionNav.querySelectorAll('a')];
  const sections = sectionLinks.map((link) => document.querySelector(link.hash));

  function highlightSection() {
    let currentIndex = 0;
    const readingLine = header.getBoundingClientRect().bottom + 56;
    for (const [index, section] of sections.entries()) {
      if (section.getBoundingClientRect().top <= readingLine) currentIndex = index;
    }
    // The final section can be shorter than the viewport.
    if (window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= root.scrollHeight - 3) {
      currentIndex = sections.length - 1;
    }
    for (const [index, link] of sectionLinks.entries()) {
      if (index === currentIndex) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  let pendingScroll = false;
  window.addEventListener('scroll', () => {
    if (pendingScroll) return;
    pendingScroll = true;
    requestAnimationFrame(() => {
      highlightSection();
      pendingScroll = false;
    });
  }, { passive: true });
  new ResizeObserver(() => {
    root.style.setProperty('--header-offset', (header.offsetHeight + 20) + 'px');
    highlightSection();
  }).observe(header);


  for (const list of document.querySelectorAll('[data-entry-list]')) {
    const items = [...list.querySelectorAll('[data-entry]')];
    const pageSize = 10;
    if (items.length <= pageSize) continue;
    const controls = list.querySelector('[data-list-tools]');
    const showMore = controls.querySelector('[data-show-more]');
    const count = controls.querySelector('[data-list-count]');
    let visibleCount = pageSize;

    function updateList() {
      for (const [index, item] of items.entries()) item.hidden = index >= visibleCount;
      count.textContent = visibleCount + ' of ' + items.length + ' shown';
      showMore.hidden = visibleCount >= items.length;
    }

    showMore.addEventListener('click', () => {
      const firstNewItem = items[visibleCount];
      visibleCount = Math.min(visibleCount + pageSize, items.length);
      updateList();
      const entryHeading = firstNewItem.querySelector('summary, h3');
      if (entryHeading.tagName !== 'SUMMARY') entryHeading.tabIndex = -1;
      entryHeading.focus();
    });
    controls.hidden = false;
    updateList();
  }

  const atlas = document.querySelector('.atlas-card');
  const locations = [...atlas.querySelectorAll('[data-location]')];
  const panels = [...atlas.querySelectorAll('[data-location-panel]')];
  for (const location of locations) {
    location.hidden = false;
    location.addEventListener('click', () => {
      for (const pin of locations) pin.setAttribute('aria-pressed', String(pin === location));
      for (const panel of panels) panel.hidden = panel.dataset.locationPanel !== location.dataset.location;
      atlas.dispatchEvent(new Event('nnll-location-change'));
    });
  }

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }, { threshold: .12 });
    for (const element of document.querySelectorAll('[data-reveal]')) observer.observe(element);
  }
})();
