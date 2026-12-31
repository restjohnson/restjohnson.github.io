/* Shared by every page: the phone menu, and sections that fade in as you scroll.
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
})();
