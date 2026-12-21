/* Motion layer runtime (see shared/static/css/motion.css).
   Runs only when the inline snippet in base.html has set `html.motion`. */
(function () {
    'use strict';

    var root = document.documentElement;
    if (!root.classList.contains('motion')) return;
    window.__motionBooted = true;

    var REVEAL_SELECTOR = '.site-main > .container > :is(.content-section, .page-title, .site-overview-page, .contact-section)';
    var STAGGER_SELECTOR = '.site-main > .container > .content-section > .section-inner > .section-list, .mobile-nav';

    /* ---- Kinetic title: wrap each word of the hero h1 in an animated span ---- */
    function splitWords(node, counter) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
            if (child.nodeType === 1) {
                splitWords(child, counter);
            } else if (child.nodeType === 3 && child.nodeValue.trim()) {
                var fragment = document.createDocumentFragment();
                child.nodeValue.split(/(\s+)/).forEach(function (part) {
                    if (!part) return;
                    if (/^\s+$/.test(part)) {
                        fragment.appendChild(document.createTextNode(part));
                        return;
                    }
                    var word = document.createElement('span');
                    word.className = 'kt-word';
                    word.style.setProperty('--i', counter.i++);
                    word.textContent = part;
                    fragment.appendChild(word);
                });
                node.replaceChild(fragment, child);
            }
        });
    }

    var heroTitle = document.querySelector('.hero-content h1');
    if (heroTitle) {
        // Inline-block words would reverse the word order of right-to-left scripts.
        // `dir` comes from the build (build.text_direction), the single source of truth.
        if (root.dir === 'rtl') {
            heroTitle.classList.add('kt-whole');
        } else {
            splitWords(heroTitle, { i: 0 });
        }
        heroTitle.classList.add('kt-ready');
    }

    /* ---- Scroll reveal ---- */
    var revealObserver = new IntersectionObserver(function (entries) {
        var batchIndex = 0;
        entries.forEach(function (entry) {
            // Also reveal what is already above the viewport (anchor jumps, restored scroll).
            if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) return;
            entry.target.style.setProperty('--reveal-delay', (entry.isIntersecting ? batchIndex++ * 90 : 0) + 'ms');
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll(REVEAL_SELECTOR).forEach(function (el) {
        revealObserver.observe(el);
    });

    /* ---- Stagger index for list items and mobile menu entries ---- */
    document.querySelectorAll(STAGGER_SELECTOR).forEach(function (list) {
        Array.prototype.forEach.call(list.children, function (item, index) {
            item.style.setProperty('--stagger', Math.min(index, 9));
        });
    });
})();
