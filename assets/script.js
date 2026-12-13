/* Мобільне меню, поява блоків при скролі та перевірка форми на клієнті. */

(function () {
  'use strict';

  /* ---------- рядки інтерфейсу ----------
     Мову беремо з <html lang>, щоб один скрипт обслуговував обидві
     сторінки й не доводилось тримати дві копії файлу. */
  var STRINGS = {
    uk: {
      required: 'Заповніть, будь ласка, обовʼязкові поля.',
      sent: 'Дякуємо — ваше повідомлення надіслано (демоформа).'
    },
    cs: {
      required: 'Vyplňte prosím povinná pole.',
      sent: 'Děkujeme — zpráva byla odeslána (ukázkový formulář).'
    }
  };

  var T = STRINGS[(document.documentElement.lang || 'uk').slice(0, 2)] || STRINGS.uk;

  /* ---------- мобільне меню ---------- */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });

    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- перехід за якорями ----------
     Робимо в JS, а не покладаємось на рідний стрибок до фрагмента: треба
     відняти висоту липкої шапки, а деякі вбудовані переглядачі той стрибок
     взагалі ковтають. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;

    var id = a.getAttribute('href').slice(1);
    if (!id) return;

    var target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();

    var header = document.querySelector('.site-header');
    var offset = header ? header.offsetHeight : 0;
    var y = target.getBoundingClientRect().top + window.pageYOffset - offset;
    var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
    history.replaceState(null, '', '#' + id);
  });

  /* ---------- поява блоків при скролі ---------- */
  var items = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- контактна форма ---------- */
  var form = document.querySelector('.contact-form');
  if (!form) return;

  var note = form.querySelector('.form-note');

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var bad = [];
    form.querySelectorAll('[required]').forEach(function (input) {
      var ok = input.checkValidity() && input.value.trim() !== '';
      input.classList.toggle('invalid', !ok);
      if (!ok) bad.push(input);
    });

    if (bad.length) {
      note.textContent = T.required;
      bad[0].focus();
      return;
    }

    // Демошаблон: бекенду немає. Направте це на власний endpoint.
    note.textContent = T.sent;
    form.reset();
  });

  form.addEventListener('input', function (e) {
    if (e.target.classList.contains('invalid') && e.target.value.trim() !== '') {
      e.target.classList.remove('invalid');
    }
  });
})();
