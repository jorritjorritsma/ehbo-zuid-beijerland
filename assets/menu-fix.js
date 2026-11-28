// On the desktop menu, let clicks on the submenu arrow of a parent item
// (Evenementen, cursussen) fall through to the link, so a single click opens
// the parent page. The submenu opens on hover via CSS. The mobile clone
// (nav.jw-menu-clone) keeps the vendor tap-to-toggle behavior.
document.querySelectorAll('nav.menu.jw-menu-copy .jw-menu-has-submenu > .jw-menu-link .jw-arrow').forEach(function (arrow) {
    ['click', 'touchstart'].forEach(function (type) {
        arrow.addEventListener(type, function (e) {
            e.stopPropagation();
        });
    });
});
