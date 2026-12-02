/* components/icons.js — inline SVG icons (stroke = currentColor) */
(function (FM) {
  'use strict';
  const svg = (d, size, cls) => '<svg' + (cls ? ' class="' + cls + '"' : '') + ' width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' + d + '</svg>';
  FM.IC = {
    bag: svg('<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>'),
    moon: svg('<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>', 18, 'theme-ico-light'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 18, 'theme-ico-dark'),
    menu: svg('<path d="M4 8h16M4 16h16"/>', 20),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', 16),
    left: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>', 16, 'flip'),
    right: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 16, 'flip'),
    wa: svg('<path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-3.9-1L4 20z"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>', 16),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 34),
    edit: svg('<path d="M4 20h4L19 9l-4-4L4 16v4z"/>', 16),
    trash: svg('<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>', 16),
    plus: svg('<path d="M12 5v14M5 12h14"/>', 16),
    upload: svg('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>', 16),
    out: svg('<path d="M15 4h4v16h-4M10 16l4-4-4-4M14 12H4"/>', 16),
    ext: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', 16)
  };
})(window.FM = window.FM || {});
