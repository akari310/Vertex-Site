(function () {
  var STORAGE_KEY = "vertex_lang";

  function readQueryLang() {
    try {
      var q = new URLSearchParams(window.location.search).get("lang");
      if (q === "en" || q === "vi") return q;
    } catch (e) {}
    return "";
  }

  function getInitialLang() {
    var q = readQueryLang();
    if (q) {
      try { localStorage.setItem(STORAGE_KEY, q); } catch (e) {}
      return q;
    }
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "vi" || saved === "en") return saved;
    } catch (e) {}
    return "en";
  }

  function injectSwitchStyles() {
    if (document.getElementById("vtx-lang-style")) return;
    var s = document.createElement("style");
    s.id = "vtx-lang-style";
    s.textContent =
      ".lang-switch{display:inline-flex;align-items:center;padding:3px;border-radius:999px;border:1px solid #494d64;background:#1e2030;gap:2px;flex:none}" +
      ".lang-switch button{border:0;background:transparent;color:#a5adcb;font:600 12.5px/1 system-ui,-apple-system,sans-serif;padding:6px 10px;border-radius:999px;cursor:pointer;letter-spacing:.04em;transition:background .15s,color .15s}" +
      ".lang-switch button:hover{color:#cad3f5}" +
      ".lang-switch button.on{background:#c6a0f6;color:#181926}";
    document.head.appendChild(s);
  }

  function cacheDefaults(root) {
    var attrs = [
      ["data-i18n", "textContent", "data-en"],
      ["data-i18n-html", "innerHTML", "data-en-html"],
    ];
    attrs.forEach(function (pair) {
      var list = root.querySelectorAll("[" + pair[0] + "]");
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (!el.hasAttribute(pair[2])) el.setAttribute(pair[2], el[pair[1]]);
      }
    });
    var ph = root.querySelectorAll("[data-i18n-ph]");
    for (var i = 0; i < ph.length; i++) {
      if (!ph[i].hasAttribute("data-en-ph")) ph[i].setAttribute("data-en-ph", ph[i].getAttribute("placeholder") || "");
    }
    var ar = root.querySelectorAll("[data-i18n-aria]");
    for (var i = 0; i < ar.length; i++) {
      if (!ar[i].hasAttribute("data-en-aria")) ar[i].setAttribute("data-en-aria", ar[i].getAttribute("aria-label") || "");
    }
    var imgs = root.querySelectorAll("[data-src-vi]");
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (!img.hasAttribute("data-src-en")) img.setAttribute("data-src-en", img.getAttribute("src") || "");
      if (!img.hasAttribute("data-alt-en")) img.setAttribute("data-alt-en", img.getAttribute("alt") || "");
    }
    var metaTitle = document.documentElement;
    if (!metaTitle.hasAttribute("data-title-en")) metaTitle.setAttribute("data-title-en", document.title);
    var md = document.querySelector('meta[name="description"]');
    if (md && !md.hasAttribute("data-en")) md.setAttribute("data-en", md.getAttribute("content") || "");
  }

  function applyDict(lang, dict) {
    var root = document;
    var nodes = root.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i], k = el.getAttribute("data-i18n");
      var val = lang === "vi" ? (dict[k] !== undefined ? dict[k] : el.getAttribute("data-vi")) : el.getAttribute("data-en");
      if (val !== null && val !== undefined) el.textContent = val;
    }
    var hnodes = root.querySelectorAll("[data-i18n-html]");
    for (var i = 0; i < hnodes.length; i++) {
      var el = hnodes[i], k = el.getAttribute("data-i18n-html");
      var val = lang === "vi" ? (dict[k] !== undefined ? dict[k] : el.getAttribute("data-vi-html")) : el.getAttribute("data-en-html");
      if (val !== null && val !== undefined) el.innerHTML = val;
    }
    var ph = root.querySelectorAll("[data-i18n-ph]");
    for (var i = 0; i < ph.length; i++) {
      var el = ph[i], k = el.getAttribute("data-i18n-ph");
      var val = lang === "vi" ? (dict[k] !== undefined ? dict[k] : el.getAttribute("data-vi-ph")) : el.getAttribute("data-en-ph");
      if (val !== null && val !== undefined) el.setAttribute("placeholder", val);
    }
    var ar = root.querySelectorAll("[data-i18n-aria]");
    for (var i = 0; i < ar.length; i++) {
      var el = ar[i], k = el.getAttribute("data-i18n-aria");
      var val = lang === "vi" ? (dict[k] !== undefined ? dict[k] : el.getAttribute("data-vi-aria")) : el.getAttribute("data-en-aria");
      if (val !== null && val !== undefined) el.setAttribute("aria-label", val);
    }
    var imgs = root.querySelectorAll("[data-src-vi]");
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var src = lang === "vi" ? img.getAttribute("data-src-vi") : img.getAttribute("data-src-en");
      var alt = lang === "vi" ? img.getAttribute("data-alt-vi") : img.getAttribute("data-alt-en");
      if (src && img.getAttribute("src") !== src) img.setAttribute("src", src);
      if (alt !== null && alt !== undefined) img.setAttribute("alt", alt);
    }
    if (lang === "vi" && dict._title) document.title = dict._title;
    else if (lang === "en" && document.documentElement.hasAttribute("data-title-en")) {
      document.title = document.documentElement.getAttribute("data-title-en");
    }
    var md = document.querySelector('meta[name="description"]');
    if (md) {
      var mc = lang === "vi" ? dict._desc : md.getAttribute("data-en");
      if (mc) md.setAttribute("content", mc);
    }
  }

  function updateButtons(lang) {
    var btns = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute("data-set-lang") === lang;
      btns[i].classList.toggle("on", active);
      btns[i].setAttribute("aria-pressed", active ? "true" : "false");
    }
  }

  var currentLang = getInitialLang();
  window.VERTEX_I18N = {
    getLang: function () { return currentLang; },
    setLang: function (lang) {
      if (lang !== "en" && lang !== "vi") lang = "en";
      currentLang = lang;
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
      document.documentElement.lang = lang;
      document.documentElement.setAttribute("data-lang", lang);
      cacheDefaults(document);
      applyDict(lang, window.VERTEX_DICT || {});
      updateButtons(lang);
      if (typeof window.onVertexLangChange === "function") {
        Promise.resolve(window.onVertexLangChange(lang)).finally(uncloak);
      } else {
        uncloak();
      }
    }
  };

  function uncloak() {
    var cl = document.getElementById("vi-cloak");
    if (cl && cl.parentNode) cl.parentNode.removeChild(cl);
  }

  function init() {
    injectSwitchStyles();
    cacheDefaults(document);
    var btns = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        window.VERTEX_I18N.setLang(this.getAttribute("data-set-lang"));
      });
    }
    window.VERTEX_I18N.setLang(currentLang);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
