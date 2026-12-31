/*
    Node — theme switching and the command menu, both bound once: pages
    change in place (instant navigation swaps <main>) and this chrome
    persists across them — see the page-changes note at the end.
*/
(function () {
    'use strict';

    var root = document.documentElement;
    var STORAGE_KEY = 'node-theme';

    /* ---------------------------------------------------------------
       Theme

       The page already carries the saved choice — the inline script in
       the layout head stamps it before first paint. This half only
       handles switching, and it stores nothing until someone actually
       chooses, so an unsaved visitor keeps following the operating
       system for as long as they never touch the control.
       --------------------------------------------------------------- */
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

    function currentTheme() {
        var attribute = root.getAttribute('data-theme');
        if (attribute === 'dark' || attribute === 'light') return attribute;
        return prefersDark.matches ? 'dark' : 'light';
    }

    function paintThemeLabels() {
        var next = currentTheme() === 'dark' ? 'Light mode' : 'Dark mode';
        var labels = document.querySelectorAll('[data-theme-label]');
        for (var i = 0; i < labels.length; i++) labels[i].textContent = next;
    }

    function toggleTheme() {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch (error) {}
        paintThemeLabels();
    }

    paintThemeLabels();

    // Someone who has never chosen still follows the OS while the page
    // is open, so the labels have to keep up with it.
    if (prefersDark.addEventListener) {
        prefersDark.addEventListener('change', function () {
            if (!root.getAttribute('data-theme')) paintThemeLabels();
        });
    }

    var themeButtons = document.querySelectorAll('[data-theme-toggle]');
    for (var t = 0; t < themeButtons.length; t++) {
        themeButtons[t].addEventListener('click', toggleTheme);
    }

    /* ---------------------------------------------------------------
       The command menu

       A native <dialog>, so focus trapping, inertness behind the
       backdrop, and Escape all come from the platform. Everything below
       is the parts the platform does not give you: filtering, roving
       selection, and the hotkey.
       --------------------------------------------------------------- */
    var dialog = document.querySelector('[data-menu]');

    if (!dialog || typeof dialog.showModal !== 'function') return;

    var input = dialog.querySelector('[data-menu-input]');
    var empty = dialog.querySelector('[data-menu-empty]');
    var groups = dialog.querySelectorAll('[data-menu-group]');
    var items = dialog.querySelectorAll('[data-menu-item]');
    var openers = document.querySelectorAll('[data-menu-open]');
    var active = -1;

    // Cache the searchable text once; it never changes.
    var haystacks = [];
    for (var h = 0; h < items.length; h++) {
        haystacks.push(items[h].textContent.replace(/\s+/g, ' ').trim().toLowerCase());
    }

    function visibleItems() {
        var visible = [];
        for (var i = 0; i < items.length; i++) {
            if (!items[i].hidden) visible.push(items[i]);
        }
        return visible;
    }

    function setActive(index) {
        var visible = visibleItems();
        for (var i = 0; i < items.length; i++) items[i].removeAttribute('data-active');

        if (!visible.length) {
            active = -1;
            return;
        }

        if (index < 0) index = visible.length - 1;
        if (index > visible.length - 1) index = 0;

        active = index;
        visible[index].setAttribute('data-active', 'true');
        // `nearest` keeps the list still when the row is already on screen.
        visible[index].scrollIntoView({ block: 'nearest' });
    }

    function filter(term) {
        var needle = term.replace(/\s+/g, ' ').trim().toLowerCase();
        var matches = 0;

        for (var i = 0; i < items.length; i++) {
            var hit = !needle || haystacks[i].indexOf(needle) !== -1;
            items[i].hidden = !hit;
            if (hit) matches++;
        }

        // A group heading with nothing under it reads as a dead end.
        for (var g = 0; g < groups.length; g++) {
            groups[g].hidden = !groups[g].querySelector('[data-menu-item]:not([hidden])');
        }

        if (empty) empty.hidden = matches !== 0;
        setActive(0);
    }

    function openMenu() {
        if (dialog.open) return;
        dialog.showModal();
        input.value = '';
        filter('');
        input.focus();
    }

    function closeMenu() {
        if (dialog.open) dialog.close();
    }

    for (var o = 0; o < openers.length; o++) {
        openers[o].addEventListener('click', openMenu);
    }

    input.addEventListener('input', function () {
        filter(input.value);
    });

    dialog.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive(active + 1);
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive(active - 1);
            return;
        }

        if (event.key === 'Enter') {
            var visible = visibleItems();
            if (active < 0 || !visible[active]) return;
            event.preventDefault();
            visible[active].click();
        }
    });

    // Clicking the backdrop closes. The panel sits inside a full-size
    // flex wrapper, so "outside" means the click landed on the wrapper
    // or the dialog itself rather than on any of the panel's children.
    dialog.addEventListener('click', function (event) {
        if (!event.target.closest('.menu-panel')) closeMenu();
    });

    for (var a = 0; a < items.length; a++) {
        items[a].addEventListener('mousemove', function (event) {
            var visible = visibleItems();
            var index = visible.indexOf(event.currentTarget);
            if (index !== -1 && index !== active) setActive(index);
        });

        if (items[a].getAttribute('data-menu-action') === 'theme') {
            items[a].addEventListener('click', function () {
                toggleTheme();
                closeMenu();
            });
        }
    }

    document.addEventListener('keydown', function (event) {
        if (event.key !== 'k' && event.key !== 'K') return;
        if (!event.metaKey && !event.ctrlKey) return;
        event.preventDefault();
        if (dialog.open) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    // ⌘ is a lie on anything that is not a Mac.
    if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
        var hotkeys = document.querySelectorAll('[data-menu-hotkey]');
        for (var k = 0; k < hotkeys.length; k++) hotkeys[k].textContent = 'Ctrl K';
    }

    /* ---------------------------------------------------------------
       Page changes

       Pages change in place: instant navigation swaps <main> and keeps
       the island, the dialog and the footer, so everything above binds
       once and nothing inside <main> is script-driven. The one thing to
       do is close a menu that was used to get here — the new page should
       not open behind the old dialog — and hand focus to the page.
       --------------------------------------------------------------- */
    document.addEventListener('instant:navigated', function (event) {
        if (!dialog.open) return;
        closeMenu();
        if (event.detail && event.detail.main) {
            try {
                event.detail.main.focus({ preventScroll: true });
            } catch (error) {}
        }
    });
})();
