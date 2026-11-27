(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const fold = value => String(value).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const params = new URLSearchParams(location.search);
  const today = new Intl.DateTimeFormat('en-CA', {year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Istanbul'}).format(new Date());
  // Recheck dates on each visit, even when the static site has not been rebuilt.
  $$('[data-event-end]').forEach(element => {
    const ended = element.dataset.eventEnd && element.dataset.eventEnd < today;
    if (!ended || element.dataset.state === 'cancelled') return;
    element.dataset.state = 'past';
    const label = $('.tag', element);
    if (label) label.textContent = 'Geçmiş etkinlik';
    if (element.closest('.experiences-section')) element.hidden = true;
    if (element.matches('[data-event-detail]')) {
      const apply = $('a[href*="/iletisim/"]', element);
      if (apply) {
        apply.hidden = true;
        const note = $('.small-note', element);
        if (note) note.hidden = true;
        const message = document.createElement('p');
        message.className = 'booking-note';
        message.textContent = 'Bu buluşma sona erdi. Yeni etkinliklerimizi Etkinlikler & Deneyimler sayfasından takip edebilirsiniz.';
        element.append(message);
      }
    }
  });
  const homeEvents = $('.experiences-section .event-grid');
  if (homeEvents && $$('[data-event]',homeEvents).length && !$$('[data-event]',homeEvents).some(el=>!el.hidden)) {
    const text = document.createElement('p'); text.className = 'empty-state'; text.textContent = 'Bir sonraki buluşma hazırlanıyor. Yeni etkinliklerimizi Instagram’da duyuracağız.'; homeEvents.append(text);
  }
  let toastTimer;
  function toast(message) {
    const el = $('.toast');
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 4500);
  }
  function updateURL(entries) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(entries)) {
      if (value && value !== 'all' && value !== 'upcoming') url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, '', url);
  }

  const menuToggle = $('.menu-toggle');
  const nav = $('#main-nav');
  const mobile = matchMedia('(max-width: 1080px)');
  function closeMenu(returnFocus = false) {
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Menüyü aç');
    $$('.nav-group[open]').forEach(el => { el.open = false; });
    if (returnFocus) menuToggle.focus();
  }
  menuToggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  });
  mobile.addEventListener('change', () => closeMenu());
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
    const details = event.target.closest('.nav-group');
    $$('.nav-group[open]').forEach(el => { if (el !== details) el.open = false; });
    if (event.target.closest('.main-nav a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (nav.classList.contains('is-open')) closeMenu(true);
      else $$('.nav-group[open]').forEach(el => { el.open = false; $('summary',el).focus(); });
    }
  });

  const homeChips = $$('[data-home-region]');
  homeChips.forEach(button => button.addEventListener('click', () => {
    const region = button.dataset.homeRegion;
    homeChips.forEach(chip => {
      const selected = chip === button;
      chip.classList.toggle('active', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });
    const cards = $$('.home-hotel-grid [data-hotel]');
    cards.forEach(card => { card.hidden = region !== 'all' && card.dataset.region !== region; });
    $('.home-filter-status').textContent = `${cards.filter(card => !card.hidden).length} inceleme gösteriliyor.`;
  }));

  const hotelList = $('[data-hotel-list]');
  if (hotelList) {
    const search = $('#hotel-search');
    const region = $('#hotel-region');
    const type = $('#hotel-type');
    const cards = $$('[data-hotel]', hotelList);
    const assignOption = (select, value) => { if ([...select.options].some(x => x.value === value)) select.value = value; };
    function restoreHotelFilters() {
      const current = new URLSearchParams(location.search);
      search.value = current.get('q') || '';
      region.value = 'all'; type.value = 'all';
      assignOption(region, current.get('bolge'));
      assignOption(type, current.get('tip'));
      filterHotels(false);
    }
    function filterHotels(update = true) {
      const words = fold(search.value.trim()).split(/\s+/).filter(Boolean);
      let count = 0;
      cards.forEach(card => {
        const show = words.every(word => fold(card.dataset.search).includes(word)) && (region.value === 'all' || region.value === card.dataset.region) && (type.value === 'all' || type.value === card.dataset.type);
        card.hidden = !show;
        if (show) count++;
      });
      $('[data-results-count]').textContent = `${count} inceleme gösteriliyor`;
      $('[data-no-results]').hidden = count > 0 || cards.length === 0;
      if (update) updateURL({ q: search.value.trim(), bolge: region.value, tip: type.value });
    }
    search.addEventListener('input', () => filterHotels());
    region.addEventListener('change', () => filterHotels());
    type.addEventListener('change', () => filterHotels());
    $('[data-clear-filters]').addEventListener('click', () => { search.value = ''; region.value = 'all'; type.value = 'all'; filterHotels(); search.focus(); });
    window.addEventListener('popstate', restoreHotelFilters);
    restoreHotelFilters();
  }

  const eventList = $('[data-event-list]');
  if (eventList) {
    const tabs = $$('[data-event-tab]');
    const category = $('#event-category');
    const cards = $$('[data-event]');
    let selected = ['all','past','upcoming'].includes(params.get('durum')) ? params.get('durum') : 'upcoming';
    if ([...category.options].some(o => o.value === params.get('kategori'))) category.value = params.get('kategori');
    function filterEvents(update = true) {
      let count = 0;
      cards.forEach(card => {
        const stateMatches = selected === 'all' || (selected === 'past' ? card.dataset.state === 'past' : !['past','cancelled'].includes(card.dataset.state));
        const show = stateMatches && (category.value === 'all' || category.value === card.dataset.category);
        card.hidden = !show;
        if (show) count++;
      });
      tabs.forEach(button => { const active = button.dataset.eventTab === selected; button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active)); });
      $('[data-event-count]').textContent = `${count} etkinlik gösteriliyor`;
      $('[data-no-events]').hidden = count > 0;
      if (update) updateURL({durum:selected,kategori:category.value});
    }
    tabs.forEach(button => button.addEventListener('click', () => { selected = button.dataset.eventTab; filterEvents(); }));
    category.addEventListener('change', () => filterEvents());
    window.addEventListener('popstate', () => {
      const current = new URLSearchParams(location.search);
      selected = ['all','past','upcoming'].includes(current.get('durum')) ? current.get('durum') : 'upcoming';
      category.value = [...category.options].some(o=>o.value===current.get('kategori')) ? current.get('kategori') : 'all';
      filterEvents(false);
    });
    filterEvents(false);
  }

  const guideSearch = $('#guide-search');
  if (guideSearch) guideSearch.addEventListener('input', () => {
    const cards = $$('[data-guide]');
    cards.forEach(card => { card.hidden = !fold(card.dataset.search).includes(fold(guideSearch.value.trim())); });
    $('[data-no-guides]').hidden = cards.some(card => !card.hidden);
  });

  const form = $('[data-contact-form]');
  if (form) {
    const subject = $('#subject');
    const requestedSubject = params.get('konu');
    if ([...subject.options].some(option => option.value === requestedSubject)) subject.value = requestedSubject;
    const eventName = params.get('etkinlik');
    if (eventName) $('#message').value = `Merhaba, “${eventName.slice(0,200)}” etkinliği için katılım bilgisi almak istiyorum.`;
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const message = [
        'Merhaba Hotel2Go,',
        `Konu: ${String(data.get('subject')).trim()}`,
        `Ad soyad: ${String(data.get('name')).trim()}`,
        data.get('company') ? `Firma / marka: ${String(data.get('company')).trim()}` : '',
        '', String(data.get('message')).trim()
      ].filter((line, i) => line || i === 4).join('\n');
      const email = document.body.dataset.email;
      const channel = event.submitter?.value || 'whatsapp';
      if (channel === 'email' && email) {
        location.href = `mailto:${email}?subject=${encodeURIComponent(`Hotel2Go — ${data.get('subject')}`)}&body=${encodeURIComponent(message)}`;
        $('.form-status').textContent = 'E-posta uygulamanızda mesaj taslağı açılır. Göndermeyi uygulama üzerinden tamamlayın.';
      } else {
        const url = `https://wa.me/${document.body.dataset.whatsapp}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
        const status = $('.form-status');
        status.replaceChildren(document.createTextNode('WhatsApp’ta mesaj taslağını açıyoruz. Henüz mesaj gönderilmedi. Açılmadıysa '));
        const link = document.createElement('a');
        link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'buradan devam edin';
        link.style.textDecoration = 'underline'; status.append(link, document.createTextNode('.'));
      }
    });
  }

  const dialog = $('.lightbox-dialog');
  if (dialog) {
    const close = () => dialog.close();
    $$('[data-lightbox]').forEach(button => button.addEventListener('click', () => {
      const img = $('img',dialog);
      img.src = button.dataset.lightbox;
      img.alt = button.dataset.alt || '';
      $('p',dialog).textContent = button.dataset.alt || '';
      dialog.showModal();
    }));
    $('.lightbox-close',dialog).addEventListener('click', close);
    dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close(); } });
  }
  $$('[data-share]').forEach(button => button.addEventListener('click', async () => {
    const url = location.href;
    try {
      if (navigator.share) await navigator.share({ title: document.title, url });
      else { await navigator.clipboard.writeText(url); toast('Bağlantı kopyalandı.'); }
    } catch (error) {
      if (error.name === 'AbortError') return;
      const field = document.createElement('input'); field.value = url; field.readOnly = true; field.setAttribute('aria-label','Paylaşılacak bağlantı');
      const wrapper = document.createElement('div'); wrapper.className = 'share-fallback'; wrapper.append(field); button.after(wrapper); field.focus(); field.select();
      toast('Bağlantıyı seçip kopyalayabilirsiniz.');
    }
  }));
})();
