/* Reuse the theme's PhotoSwipe instance/UI on the integration landing only. */
(function () {
    'use strict';

    function init() {
        if (!document.body.classList.contains('page-masticadas-integracion')) return;
        var quote = document.getElementById('matias-quote');
        var brief = document.getElementById('matias-brief');
        var full = document.getElementById('matias-full');
        var toggle = document.querySelector('.mm-matias-toggle');
        if (quote && brief && full && toggle) {
            var animation;
            toggle.hidden = false;
            toggle.addEventListener('click', function () {
                var previousHeight = quote.getBoundingClientRect().height;
                if (animation) animation.cancel();
                var expand = toggle.getAttribute('aria-expanded') !== 'true';
                brief.hidden = expand;
                full.hidden = !expand;
                toggle.setAttribute('aria-expanded', String(expand));
                toggle.textContent = expand ? 'Leer menos' : 'Leer más';
                quote.classList.toggle('is-expanded', expand);
                if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && quote.animate) {
                    animation = quote.animate([
                        {height: previousHeight + 'px', overflow: 'hidden'},
                        {height: quote.getBoundingClientRect().height + 'px', overflow: 'hidden'}
                    ], {duration: 220, easing: 'ease-out'});
                }
            });
        }

        var root = document.querySelector('.pswp');
        var links = Array.from(document.querySelectorAll('[data-integration-photo]'));
        if (!root || typeof PhotoSwipe !== 'function' || typeof PhotoSwipeUI_Default !== 'function') return;

        links.forEach(function (link) {
            link.addEventListener('click', function (event) {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                var img = link.querySelector('img');
                var items = [{src: link.href, w: Number(img.getAttribute('width')) || img.naturalWidth,
                    h: Number(img.getAttribute('height')) || img.naturalHeight, alt: img.alt}];
                var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                var page = document.querySelector('.site') || document.querySelector('main');
                var wasInert = page && page.inert;
                var htmlOverflow = document.documentElement.style.overflow;
                var bodyOverflow = document.body.style.overflow;
                var scrollX = window.scrollX;
                var scrollY = window.scrollY;
                var gallery = new PhotoSwipe(root, PhotoSwipeUI_Default, items, {
                    bgOpacity: 0.94, history: false, closeOnScroll: false,
                    fullscreenEl: false, shareEl: false, zoomEl: false, counterEl: false,
                    captionEl: false, arrowEl: false, escKey: true, focus: true,
                    tapToToggleControls: false, timeToIdle: 0, timeToIdleOutside: 0,
                    showAnimationDuration: reduced ? 0 : 140,
                    hideAnimationDuration: reduced ? 0 : 140,
                    showHideOpacity: true,
                    closeElClasses: ['item', 'caption', 'zoom-wrap', 'ui', 'top-bar'],
                    getThumbBoundsFn: function () {
                        var rect = img.getBoundingClientRect();
                        return {x: rect.left, y: rect.top + scrollY, w: rect.width};
                    }
                });
                var close = root.querySelector('.pswp__button--close');
                root.setAttribute('aria-label', img.alt);
                root.setAttribute('aria-modal', 'true');
                close.setAttribute('aria-label', 'Cerrar fotografía');
                close.setAttribute('title', 'Cerrar (Escape)');

                function trapFocus(e) {
                    if (e.key !== 'Tab') return;
                    // Only the close control is needed for this single-photo view.
                    e.preventDefault();
                    close.focus({preventScroll: true});
                }

                function outsideClick(e) {
                    if (e.target.matches('.pswp__bg, .pswp__scroll-wrap, .pswp__item, .pswp__zoom-wrap')) gallery.close();
                }

                gallery.listen('imageLoadComplete', function (index, item) {
                    if (item.img) item.img.alt = img.alt;
                });
                gallery.listen('afterInit', function () {
                    root.querySelectorAll('.pswp__img').forEach(function (photo) { photo.alt = img.alt; });
                    document.documentElement.style.overflow = 'hidden';
                    document.body.style.overflow = 'hidden';
                    if (page) page.inert = true;
                    root.setAttribute('aria-hidden', 'false');
                    root.addEventListener('keydown', trapFocus);
                    root.addEventListener('click', outsideClick);
                    close.focus({preventScroll: true});
                });
                gallery.listen('destroy', function () {
                    root.removeEventListener('keydown', trapFocus);
                    root.removeEventListener('click', outsideClick);
                    document.documentElement.style.overflow = htmlOverflow;
                    document.body.style.overflow = bodyOverflow;
                    if (page) page.inert = wasInert;
                    root.setAttribute('aria-hidden', 'true');
                    root.removeAttribute('aria-modal');
                    window.scrollTo({left: scrollX, top: scrollY, behavior: 'instant'});
                    link.focus({preventScroll: true});
                });
                gallery.init();
            });
        });
    }

    if (document.readyState === 'complete') init();
    else document.addEventListener('DOMContentLoaded', init, {once: true});
})();
