// =========================================================
// CYM Music site interactivity
// =========================================================
document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.classList.toggle('is-active', open);
      if (header) header.classList.toggle('nav-is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.classList.remove('is-active');
        if (header) header.classList.remove('nav-is-open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- Sticky header on scroll ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');

    var backTop = document.querySelector('.back-to-top');
    if (backTop) backTop.classList.toggle('is-visible', window.scrollY > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Back to top ---------- */
  var backTopBtn = document.querySelector('.back-to-top');
  if (backTopBtn) {
    backTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el, i) {
      el.style.setProperty('--i', i % 8);
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Animated stat counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var counted = new WeakSet();
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !counted.has(entry.target)) {
          counted.add(entry.target);
          animateCount(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  }
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Video modal (hero "watch" button) ---------- */
  var watchBtns = document.querySelectorAll('[data-watch-video]');
  var modal = document.querySelector('.video-modal');
  if (watchBtns.length && modal) {
    var modalVideo = modal.querySelector('video');
    watchBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        modal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        if (modalVideo) { modalVideo.currentTime = 0; modalVideo.play(); }
      });
    });
    function closeModal() {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
      if (modalVideo) modalVideo.pause();
    }
    var closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ---------- Accordion ---------- */
  document.querySelectorAll('.accordion-item').forEach(function (item) {
    var trigger = item.querySelector('.accordion-trigger');
    var panel = item.querySelector('.accordion-panel');
    if (!trigger || !panel) return;
    trigger.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');
      // close siblings within the same accordion group
      var group = item.closest('.accordion');
      if (group) {
        group.querySelectorAll('.accordion-item.is-open').forEach(function (other) {
          if (other !== item) {
            other.classList.remove('is-open');
            other.querySelector('.accordion-panel').style.maxHeight = null;
          }
        });
      }
      item.classList.toggle('is-open', !isOpen);
      panel.style.maxHeight = !isOpen ? panel.scrollHeight + 'px' : null;
    });
  });

  /* ---------- Flip cards (Pick your instrument) ---------- */
  document.querySelectorAll('.flip-card').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('.flip-close')) {
        card.classList.remove('is-flipped');
        return;
      }
      card.classList.toggle('is-flipped');
    });
  });

  /* ---------- Pricing pay-frequency toggle ---------- */
  document.querySelectorAll('.pay-toggle').forEach(function (toggleGroup) {
    var buttons = toggleGroup.querySelectorAll('button');
    var scope = toggleGroup.getAttribute('data-scope');
    var targets = scope ? document.querySelectorAll('[data-scope-target="' + scope + '"] .price-table') : document.querySelectorAll('.price-table');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var mode = btn.getAttribute('data-mode');
        targets.forEach(function (table) {
          table.querySelectorAll('.price-per').forEach(function (c) { c.classList.toggle('is-hidden', mode !== 'per'); });
          table.querySelectorAll('.price-monthly').forEach(function (c) { c.classList.toggle('is-hidden', mode !== 'monthly'); });
        });
      });
    });
  });

  /* ---------- Form validation (Sign up / Contact) ---------- */
  document.querySelectorAll('form[data-validate]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      form.querySelectorAll('[required]').forEach(function (input) {
        var field = input.closest('.field');
        var ok = input.type === 'checkbox' ? input.checked : input.value.trim() !== '';
        if (input.type === 'email' && ok) {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        }
        if (field) field.classList.toggle('has-error', !ok);
        if (!ok) valid = false;
      });
      if (!valid) return;

      var btn = form.querySelector('[type="submit"]');
      var originalBtnText = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (res) {
        if (!res.ok) throw new Error('Request failed');
        var successBox = form.parentElement.querySelector('.form-success');
        if (successBox) {
          form.style.display = 'none';
          successBox.classList.add('is-visible');
        } else if (btn) {
          btn.disabled = false;
          btn.textContent = 'Thank you! Message received.';
          setTimeout(function () { btn.textContent = originalBtnText; form.reset(); }, 3200);
        }
      }).catch(function () {
        if (btn) { btn.disabled = false; btn.textContent = originalBtnText; }
        alert('Sorry, something went wrong sending your message. Please email us directly at info@cymmusic.co.uk.');
      });
    });
    form.querySelectorAll('input,textarea,select').forEach(function (input) {
      input.addEventListener('input', function () {
        var field = input.closest('.field');
        if (field) field.classList.remove('has-error');
      });
    });
  });

  /* ---------- Print form button ---------- */
  document.querySelectorAll('[data-print]').forEach(function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });

  /* ---------- Active nav link highlight ---------- */
  var path = window.location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  document.querySelectorAll('.main-nav a').forEach(function (link) {
    var href = link.getAttribute('href').replace(/\/+$/, '') || '/';
    if (href === path) link.classList.add('active');
  });
});
