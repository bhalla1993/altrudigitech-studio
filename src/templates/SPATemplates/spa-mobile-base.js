(function () {
  function syncNavOffset() {
    var bar = document.querySelector('nav.navbar') || document.querySelector('header');
    if (!bar) return;
    var h = bar.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--spa-nav-offset', Math.ceil(h) + 'px');
  }

  syncNavOffset();
  window.addEventListener('resize', syncNavOffset);
  window.addEventListener('orientationchange', syncNavOffset);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncNavOffset);
  }
  requestAnimationFrame(syncNavOffset);

  document.querySelectorAll('header[data-spa-drawer-nav]').forEach(function (header) {
    var inner = header.querySelector('.nav-inner');
    var nav = header.querySelector('nav');
    if (!inner || !nav || inner.querySelector('.spa-menu-toggle')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spa-menu-toggle';
    btn.setAttribute('aria-label', 'Open menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    inner.insertBefore(btn, nav);

    function setOpen(open) {
      nav.classList.toggle('spa-nav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var icon = btn.querySelector('i');
      if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    }

    btn.addEventListener('click', function () {
      setOpen(!nav.classList.contains('spa-nav-open'));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });
  });
})();