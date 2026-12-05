(() => {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* меню */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });

    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* галерея */
  var gallery = document.querySelector('[data-gallery]');

  if (gallery) {
    var stage = gallery.querySelector('#spotlight-img');
    var caption = gallery.querySelector('#spotlight-caption');
    var counter = gallery.querySelector('#spotlight-count');
    var thumbs = Array.prototype.slice.call(gallery.querySelectorAll('.thumb'));
    var prev = gallery.querySelector('.spotlight__arrow--prev');
    var next = gallery.querySelector('.spotlight__arrow--next');
    var current = 0;
    var swapToken = 0;

    thumbs.forEach(function (thumb, index) {
      if (thumb.classList.contains('is-active')) current = index;
    });

    function show(index, moveFocus) {
      var total = thumbs.length;
      var target = (index + total) % total;
      var thumb = thumbs[target];
      var token = ++swapToken;

      thumbs.forEach(function (item, i) {
        var active = i === target;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      caption.textContent = thumb.getAttribute('data-caption');
      counter.textContent = (target + 1) + ' / ' + total;

      if (target !== current || stage.getAttribute('src') !== thumb.getAttribute('data-full')) {
        stage.classList.add('is-swapping');
        var loader = new Image();
        var finish = function () {
          if (token !== swapToken) return;
          stage.src = thumb.getAttribute('data-full');
          stage.alt = thumb.getAttribute('data-alt');
          stage.classList.remove('is-swapping');
        };
        loader.onload = finish;
        loader.onerror = finish;
        loader.src = thumb.getAttribute('data-full');
      }

      current = target;

      if (moveFocus) thumb.focus({ preventScroll: false });

      var strip = thumb.parentElement && thumb.parentElement.parentElement;
      if (strip && strip.scrollWidth > strip.clientWidth) {
        var left = thumb.parentElement.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
        strip.scrollTo({ left: left, behavior: 'smooth' });
      }
    }

    thumbs.forEach(function (thumb, index) {
      thumb.addEventListener('click', function () { show(index, false); });
    });

    if (prev) prev.addEventListener('click', function () { show(current - 1, false); });
    if (next) next.addEventListener('click', function () { show(current + 1, false); });

    gallery.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        show(current - 1, event.target.classList.contains('thumb'));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        show(current + 1, event.target.classList.contains('thumb'));
      }
    });
  }

  /* форма записи */
  var form = document.getElementById('booking-form');

  if (form) {
    var nameInput = form.querySelector('#f-name');
    var phoneInput = form.querySelector('#f-phone');
    var serviceInput = form.querySelector('#f-service');
    var commentInput = form.querySelector('#f-comment');
    var nameError = form.querySelector('#f-name-error');
    var phoneError = form.querySelector('#f-phone-error');
    var status = form.querySelector('#form-status');

    function setError(input, box, message) {
      box.textContent = message;
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', box.id);
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
    }

    function validate() {
      var ok = true;
      var name = nameInput.value.trim();
      var digits = phoneInput.value.replace(/\D/g, '');

      if (name.length < 2) {
        setError(nameInput, nameError, 'Укажите, как к вам обращаться.');
        ok = false;
      } else {
        setError(nameInput, nameError, '');
      }

      if (digits.length < 10 || digits.length > 12) {
        setError(phoneInput, phoneError, 'Введите телефон в формате +7 900 000-00-00.');
        ok = false;
      } else {
        setError(phoneInput, phoneError, '');
      }

      return ok;
    }

    nameInput.addEventListener('input', function () {
      if (nameInput.getAttribute('aria-invalid')) validate();
    });
    phoneInput.addEventListener('input', function () {
      if (phoneInput.getAttribute('aria-invalid')) validate();
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      status.textContent = '';

      if (!validate()) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var lines = [
        'Имя: ' + nameInput.value.trim(),
        'Телефон: ' + phoneInput.value.trim(),
        'Запрос: ' + serviceInput.value
      ];
      var comment = commentInput.value.trim();
      if (comment) lines.push('Комментарий: ' + comment);

      var subject = 'Заявка на запись: ' + serviceInput.value;
      var href = 'mailto:podologiaparkovyj@gmail.com'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(lines.join('\n'));

      status.textContent = 'Открываем почтовую программу с готовым письмом. Если она не открылась, позвоните: +7 995 380-60-60.';
      window.location.href = href;
    });
  }

  /* появление секций */
  var items = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });
  }
})();
