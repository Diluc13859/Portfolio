(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const toast = $('#toast');
  let toastTimer;

  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  // The profile image is intentionally fixed to image/grad.jpg.
  const profile = $('#profile-image');
  const profileFallback = $('#profile-fallback');
  if (profile && profileFallback) {
    profile.addEventListener('load', () => { profile.hidden = false; profileFallback.classList.add('hidden'); });
    profile.addEventListener('error', () => { profile.hidden = true; profileFallback.classList.remove('hidden'); });
    if (profile.complete && profile.naturalWidth > 0) profileFallback.classList.add('hidden');
    else if (profile.complete && profile.naturalWidth === 0) { profile.hidden = true; profileFallback.classList.remove('hidden'); }
  }

  // Verify the exact files requested by Arnold using HEAD requests from the local server.
  // This avoids broken previews and makes missing files obvious before they are provided.
  async function fileExists(path) {
    try {
      const response = await fetch(encodeURI(path), { method: 'HEAD', cache: 'no-store' });
      return response.ok;
    } catch (error) {
      console.warn(`Unable to check ${path}:`, error);
      return false;
    }
  }

  async function loadExternalLinks() {
    const grid = $('#wokwi-grid');
    if (!grid) return;
    try {
      const response = await fetch('links/links.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`links/links.json returned HTTP ${response.status}`);
      const entries = await response.json();
      if (!Array.isArray(entries)) throw new Error('links/links.json must contain a JSON array.');
      const validEntries = entries.filter(item => item && typeof item.title === 'string' && typeof item.url === 'string' && /^https:\/\//i.test(item.url));
      if (!validEntries.length) return;
      grid.replaceChildren();
      validEntries.forEach((entry, index) => {
        const link = document.createElement('a');
        link.className = 'wokwi-card';
        link.href = entry.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const number = document.createElement('span');
        number.className = 'wokwi-number';
        number.textContent = `SIM / ${String(index + 1).padStart(2, '0')}`;
        const icon = document.createElement('span');
        icon.className = 'wokwi-icon';
        icon.textContent = '⌁';
        const title = document.createElement('strong');
        title.textContent = entry.title;
        const open = document.createElement('span');
        open.className = 'wokwi-open';
        open.textContent = 'Open simulation ↗';
        link.append(number, icon, title, open);
        grid.appendChild(link);
      });
    } catch (error) {
      console.warn('External links list was not loaded; using links included in the page.', error);
    }
  }

  async function checkProjects() {
    const projects = [
      { id: 'popsy', path: 'projects/popsy.html' },
      { id: 'shop', path: 'projects/shop/index.html' },
      { id: 'excavator', path: 'projects/excavator.html' }
    ];

    let available = 0;
    await Promise.all(projects.map(async project => {
      const exists = await fileExists(project.path);
      const status = $(`[data-status-for="${project.id}"]`);
      const button = $(`.preview-project[data-preview="${project.path}"]`);
      const link = $(`[data-project-link="${project.id}"]`);
      const card = $(`[data-project="${project.id}"]`);

      if (exists) available++;
      if (status) {
        status.textContent = exists ? 'FILE READY' : 'AWAITING FILE';
        status.classList.toggle('is-ready', exists);
        status.classList.toggle('is-missing', !exists);
      }
      if (button) button.disabled = !exists;
      if (link) {
        link.setAttribute('aria-disabled', String(!exists));
        if (!exists) link.addEventListener('click', event => {
          event.preventDefault();
          notify(`Add ${project.path} to your portfolio folder first.`);
        });
      }
      if (card) card.classList.toggle('file-missing', !exists);
    }));
    const count = $('#project-count');
    if (count) count.textContent = `${available} / 03 AVAILABLE`;
  }

  async function checkVideos() {
    const cards = $$('.video-card');
    let available = 0;
    await Promise.all(cards.map(async card => {
      const filename = card.dataset.video;
      const path = `video/${filename}`;
      const exists = await fileExists(path);
      const video = $('video', card);
      const empty = $('.video-empty', card);
      const status = $('.asset-status', card);
      if (exists) {
        available++;
        card.classList.add('is-ready');
        if (empty) empty.hidden = true;
        if (video) {
          video.hidden = false;
          video.addEventListener('loadedmetadata', () => {
            card.classList.toggle('is-portrait', video.videoHeight > video.videoWidth);
            card.classList.toggle('is-landscape', video.videoWidth >= video.videoHeight);
          }, { once: true });
          video.addEventListener('error', () => notify(`${filename} exists, but the browser could not play its video codec.`), { once: true });
        }
        if (status) status.textContent = 'READY TO PLAY';
      } else {
        if (video) video.hidden = true;
        if (empty) empty.hidden = false;
        if (status) status.textContent = 'AWAITING FILE';
      }
    }));
    const count = $('#video-count');
    if (count) count.textContent = `${available} / 02 AVAILABLE`;
  }

  async function checkModels() {
    const cards = $$('.model-card');
    let available = 0;
    await Promise.all(cards.map(async card => {
      const filename = card.dataset.model;
      const path = `STL files/${filename}`;
      const exists = await fileExists(path);
      const button = $('[data-model-open]', card);
      const status = $('.asset-status', card);
      if (exists) {
        available++;
        card.classList.add('is-ready');
        if (button) button.disabled = false;
        if (status) status.textContent = 'MODEL READY';
      } else {
        card.classList.add('is-missing');
        if (button) button.disabled = true;
        if (status) status.textContent = 'AWAITING FILE';
      }
    }));
    const count = $('#model-count');
    if (count) count.textContent = `${available} / 08 AVAILABLE`;
  }

  function setupNavigation() {
    const toggle = $('#menu-toggle');
    const nav = $('#nav-links');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      nav.classList.toggle('open', !isOpen);
      document.body.classList.toggle('nav-open', !isOpen);
    });
    $$('a', nav).forEach(link => link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
      document.body.classList.remove('nav-open');
    }));
  }

  function setupReveal() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(item => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    items.forEach(item => observer.observe(item));
  }

  function setupProjectPreview() {
    const modal = $('#project-modal');
    const frame = $('#project-frame');
    const title = $('#project-modal-title');
    const openNew = $('#project-open-new');
    if (!modal || !frame) return;

    $$('.preview-project').forEach(button => button.addEventListener('click', () => {
      if (button.disabled) return;
      const path = button.dataset.preview;
      title.textContent = button.dataset.title || 'Project Preview';
      frame.src = path;
      openNew.href = path;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
    }));

    const close = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      frame.src = 'about:blank';
      document.body.classList.remove('modal-open');
    };
    $$('[data-close-project]').forEach(element => element.addEventListener('click', close));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  }

  function setupModelButtons() {
    const modal = $('#model-modal');
    const title = $('#model-modal-title');
    const download = $('#model-download');
    if (!modal) return;

    $$('[data-model-open]').forEach(button => button.addEventListener('click', () => {
      if (button.disabled) return;
      const path = button.dataset.modelOpen;
      title.textContent = button.dataset.modelTitle || 'STL Model';
      download.href = path;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      document.dispatchEvent(new CustomEvent('portfolio:open-stl', { detail: { path, title: title.textContent } }));
    }));

    const close = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      document.dispatchEvent(new CustomEvent('portfolio:close-stl'));
    };
    $$('[data-close-model]').forEach(element => element.addEventListener('click', close));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  }

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  setupNavigation();
  setupReveal();
  setupProjectPreview();
  setupModelButtons();
  loadExternalLinks();
  checkProjects();
  checkVideos();
  checkModels();
})();
