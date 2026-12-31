/* Shared by every page: the phone menu, fade-in sections, and the interactive parts.
   Without this script the menu is simply open and everything is visible. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.querySelector('.bar');
    var button = bar.querySelector('.menu');

    function setMenu(open) {
      bar.classList.toggle('menu-open', open);
      button.setAttribute('aria-expanded', open);
    }
    button.addEventListener('click', function () { setMenu(!bar.classList.contains('menu-open')); });
    bar.querySelector('nav').addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bar.classList.contains('menu-open')) { setMenu(false); button.focus(); }
    });

    steps();
    filters();
    copyButtons();
    charts();

    if (!('IntersectionObserver' in window)) return;

    /* Home page: the name in the menu bar appears once the large name scrolls away. */
    var name = document.querySelector('.name');
    if (name) new IntersectionObserver(function (es) {
      bar.classList.toggle('at-top', es[0].isIntersecting);
    }, { rootMargin: '-56px 0px 0px 0px' }).observe(name);

    var reveal = new IntersectionObserver(function (es) {
      var n = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.transitionDelay = (n++ * 80) + 'ms';
        e.target.classList.add('in');
        reveal.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    root.classList.add('io');
    document.querySelectorAll('.rv').forEach(function (el) { reveal.observe(el); });
  });

  /* Research diagram: pick a step to read what it does. */
  function steps() {
    document.querySelectorAll('[data-steps]').forEach(function (flow) {
      var list = flow.querySelector('ol');
      var note = document.createElement('p');
      note.className = 'step-note';
      note.setAttribute('aria-live', 'polite');
      var buttons = [].map.call(list.children, function (li) {
        var b = document.createElement('button');
        b.type = 'button';
        while (li.firstChild) b.appendChild(li.firstChild);
        li.appendChild(b);
        b.addEventListener('click', function () { pick(b); });
        return b;
      });
      function pick(chosen) {
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === chosen); });
        note.textContent = chosen.querySelector('span').textContent;
      }
      list.after(note);
      flow.classList.add('steps');
      pick(buttons[0]);
    });
  }

  /* Publications: show all, papers, posters or award winners. Years with nothing to show are hidden. */
  function filters() {
    var bar = document.querySelector('.filters');
    if (!bar) return;
    bar.hidden = false;
    bar.addEventListener('click', function (e) {
      var chosen = e.target.closest('button');
      if (!chosen) return;
      var kind = chosen.dataset.show;
      bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === chosen); });
      document.querySelectorAll('.pubs section').forEach(function (year) {
        var shown = 0;
        year.querySelectorAll('li').forEach(function (li) {
          li.hidden = kind !== 'all' && li.dataset.kind.split(' ').indexOf(kind) < 0;
          if (!li.hidden) shown++;
        });
        year.hidden = !shown;
      });
    });
  }

  /* Contact: copy the email address. */
  function copyButtons() {
    document.querySelectorAll('[data-copy]').forEach(function (b) {
      var label = b.textContent, timer;
      b.hidden = false;
      b.setAttribute('aria-live', 'polite');
      function say(text) {
        b.textContent = text;
        clearTimeout(timer);
        timer = setTimeout(function () { b.textContent = label; }, 2000);
      }
      b.addEventListener('click', function () {
        if (!navigator.clipboard) return say('Couldn\u2019t copy');
        navigator.clipboard.writeText(b.dataset.copy).then(
          function () { say('Copied'); },
          function () { say('Couldn\u2019t copy'); });
      });
    });
  }

  /* Credit risk chart: hover, tap or tab to a group to highlight it. */
  function charts() {
    document.querySelectorAll('.dots.dw').forEach(function (wide) {
      var charts = [wide, wide.parentNode.querySelector('.dots.dt')];
      var note = document.createElement('p');
      var hint = 'Choose a group to see its share of borrowers and defaults.';
      var pinned = null;
      note.className = 'chart-note';
      note.textContent = hint;
      /* The numbers sit above the chart, and stay in view on phones, where the chart is tall. */
      var box = document.createElement('div');
      box.className = 'chart';
      wide.before(box);
      box.append(note, charts[0], charts[1]);

      function show(name) {
        var text = hint;
        charts.forEach(function (svg) {
          svg.classList.toggle('picked', !!name);
          svg.querySelectorAll('.grp').forEach(function (g) {
            var on = g.dataset.name === name;
            g.classList.toggle('on', on);
            if (on) text = g.dataset.name + '. ' + g.dataset.note;
          });
        });
        note.textContent = text;
      }
      function pin(g) {
        pinned = pinned === g.dataset.name ? null : g.dataset.name;
        charts.forEach(function (svg) {
          svg.querySelectorAll('.grp').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.name === pinned); });
        });
        show(pinned);
      }
      charts.forEach(function (svg) {
        svg.setAttribute('role', 'group');
        svg.querySelectorAll('.grp').forEach(function (g) {
          g.setAttribute('role', 'button');
          g.setAttribute('tabindex', '0');
          g.setAttribute('aria-pressed', 'false');
          g.setAttribute('aria-label', g.dataset.name + '. ' + g.dataset.note);
          g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(g.dataset.name); });
          g.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') show(pinned); });
          g.addEventListener('focus', function () { if (g.matches(':focus-visible')) show(g.dataset.name); });
          g.addEventListener('blur', function () { show(pinned); });
          g.addEventListener('click', function () { pin(g); });
          g.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pin(g); }
          });
        });
      });
    });
  }
})();
