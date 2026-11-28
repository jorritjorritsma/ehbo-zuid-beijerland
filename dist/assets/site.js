/* Laadt assets/site.json (cache-buster added) en vult gemarkeerde elementen:
   - [data-gallery="<pagina>"]      : strip-root wordt gevuld met fototegels uit site.json
   - [data-content="contact.text"]  : innerHTML uit site.json (HTML markup toegestaan)
   - [data-content-href="..."]      : href uit site.json
   - [data-content-src="..."]       : img src uit site.json (srcset gewist)
   - [data-faq="..."]               : accordion (FAQ) gevuld met [{q, a}] uit site.json
   Nieuwste nieuws-entry bovenaan in site.json plaatsen. */
(function () {
    'use strict';

    var base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function get(obj, path) {
        return String(path).split('.').reduce(function (o, k) {
            return (o && typeof o === 'object') ? o[k] : undefined;
        }, obj);
    }

    function photoColumn(photo, title) {
        return '' +
            '<div class="jw-tree-node jw-element jw-column jw-tree-container jw-responsive" style="width: 33.333333333333%">' +
                '<div class="jw-tree-node jw-element jw-image">' +
                    '<div class="jw-intent jw-element-image jw-element-content jw-element-image-is-left" style="width: 100%;">' +
                        '<picture class="jw-element-image__image-wrapper jw-image-is-square jw-intrinsic" style="padding-top: 100%;">' +
                            '<img class="jw-element-image__image jw-intrinsic__item" alt="' + esc(title) + '" src="' + esc(photo) + '" loading="lazy" width="800" height="800">' +
                        '</picture>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    function tileHtml(item) {
        var photos = (Array.isArray(item.photos) ? item.photos : [])
            .map(function (p) { return photoColumn(p, item.title || ''); })
            .join('');
        return '' +
            '<div class="jw-tree-node jw-element jw-strip jw-tree-container jw-responsive jw-strip--default jw-strip--style-color jw-strip--color-default jw-strip--padding-both jw-strip--vertical-padding-default jw-strip--border-shape-none">' +
                '<div class="jw-strip__background-container"><div class="jw-strip__background"></div></div>' +
                '<div class="jw-strip__content-container"><div class="jw-strip__content jw-responsive">' +
                    '<div class="jw-tree-node jw-element jw-image-text">' +
                        '<div class="jw-element-imagetext-text"><h2 class="jw-heading-100">' + esc(item.title || '') + '</h2></div>' +
                    '</div>' +
                    '<div class="jw-tree-node jw-element jw-spacer"><div class="jw-element-spacer-container" style="height: 5px"></div></div>' +
                    '<div class="jw-tree-node jw-element jw-columns jw-tree-container jw-responsive jw-tree-horizontal jw-columns--mode-flex jw-node-is-last-child">' +
                        photos +
                    '</div>' +
                '</div></div>' +
            '</div>';
    }

    function stripShell(inner) {
        return '' +
            '<div class="jw-tree-node jw-element jw-strip jw-tree-container jw-responsive jw-strip--default jw-strip--style-color jw-strip--color-default jw-strip--padding-both jw-strip--vertical-padding-default jw-strip--border-shape-none">' +
                '<div class="jw-strip__background-container"><div class="jw-strip__background"></div></div>' +
                '<div class="jw-strip__content-container"><div class="jw-strip__content jw-responsive">' + inner + '</div></div>' +
            '</div>';
    }

    var ARROW_SVG = '<svg class="jw-element-accordion__icon jw-element-accordion__icon--arrow" viewBox="0 0 14 14" xmlns="http://www.w3.org/2000/svg"><path d="M6.29399 11.7071C6.68448 12.0976 7.31864 12.0976 7.70914 11.7071L13.7071 5.70826C14.0976 5.31771 14.0976 4.68346 13.7071 4.29291C13.3166 3.90236 12.6825 3.90236 12.292 4.29291L7 9.58563L1.70802 4.29604C1.31753 3.90549 0.683365 3.90549 0.292871 4.29604C-0.0976236 4.68658 -0.0976236 5.32084 0.292871 5.71138L6.29086 11.7102L6.29399 11.7071Z" /></svg>';

    function faqItemHtml(item) {
        return '<details class="jw-element-accordion__item">' +
            '<summary class="jw-element-accordion__header">' +
                '<span class="jw-element-accordion__icon-button" aria-hidden="true">' + ARROW_SVG + '</span>' +
                '<h4 class="jw-element-accordion__heading">' + esc(item.q || '') + '</h4>' +
            '</summary>' +
            '<div class="jw-element-accordion__content"><div class="jw-element-accordion__content-wrap">' +
                (item.a || '') +
            '</div></div>' +
        '</details>';
    }

    function renderFaq(el, items) {
        el.innerHTML = items.map(faqItemHtml).join('');
    }

    function renderGallery(root, items) {
        root.insertAdjacentHTML('beforeend', items.map(tileHtml).join(''));
        var imgs = root.querySelectorAll('img');
        Array.prototype.forEach.call(imgs, function (img) {
            img.addEventListener('error', function () {
                var col = this.closest('.jw-column');
                if (col) { col.style.display = 'none'; }
            });
        });
    }

    function galleryError(root) {
        root.insertAdjacentHTML('beforeend', stripShell(
            '<div class="jw-tree-node jw-element jw-image-text"><div class="jw-element-imagetext-text">' +
                '<p>De foto\u2019s konden niet worden geladen. Probeer het later opnieuw.</p>' +
            '</div></div>'));
    }

    function fillContent(data) {
        Array.prototype.forEach.call(document.querySelectorAll('[data-content]'), function (el) {
            var v = get(data, el.getAttribute('data-content'));
            if (typeof v === 'string') {
                el.innerHTML = v.replace(/\{\{year\}\}/g, String(new Date().getFullYear()));
            }
        });
        Array.prototype.forEach.call(document.querySelectorAll('[data-content-href]'), function (el) {
            var v = get(data, el.getAttribute('data-content-href'));
            if (typeof v === 'string' && v) { el.setAttribute('href', v); }
        });
        Array.prototype.forEach.call(document.querySelectorAll('[data-content-src]'), function (el) {
            var v = get(data, el.getAttribute('data-content-src'));
            if (typeof v === 'string' && v) {
                el.setAttribute('src', v);
                el.removeAttribute('srcset');
            }
        });
    }

    function init() {
        fetch(base + 'site.json?v=' + Date.now(), { cache: 'no-store' })
            .then(function (r) {
                if (!r.ok) { throw new Error('HTTP ' + r.status); }
                return r.json();
            })
            .then(function (data) {
                var g = document.querySelector('[data-gallery]');
                if (g) {
                    var items = get(data, g.getAttribute('data-gallery'));
                    if (Array.isArray(items)) { renderGallery(g, items); } else { galleryError(g); }
                }
                fillContent(data);
                Array.prototype.forEach.call(document.querySelectorAll('[data-faq]'), function (el) {
                    var items = get(data, el.getAttribute('data-faq'));
                    if (Array.isArray(items)) { renderFaq(el, items); }
                });
            })
            .catch(function () {
                var g = document.querySelector('[data-gallery]');
                if (g) { galleryError(g); }
            });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
