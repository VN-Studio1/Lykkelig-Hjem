/* Lykkelig Hjem – språkbytte norsk/engelsk.
   Elementer merkes i HTML med:
     data-en="…"             engelsk tekst (erstatter textContent)
     data-en-html="…"        engelsk HTML (erstatter innerHTML)
     data-en-placeholder     engelsk placeholder
     data-en-aria-label      engelsk aria-label
     data-en-content         engelsk content (meta-tagger)
   Den norske originalen huskes første gang et element blir behandlet.
   Sider kan bruke LH.t(norsk, engelsk), LH.lang og LH.apply(element),
   og lytte på hendelsen "lh:lang" på window. */
(function () {
  var KEY = "lh-lang";
  var LH = window.LH = { lang: "no" };

  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "no") LH.lang = saved;
  } catch (e) {}

  document.documentElement.classList.add("js");

  LH.t = function (no, en) {
    return LH.lang === "en" && en != null ? en : no;
  };

  function each(root, sel, fn) {
    if (root.matches && root.matches(sel)) fn(root);
    if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll(sel), fn);
  }

  function swapAttr(el, enKey, attr, noKey) {
    if (el.dataset[noKey] === undefined) el.dataset[noKey] = el.getAttribute(attr) || "";
    el.setAttribute(attr, LH.lang === "en" ? el.dataset[enKey] : el.dataset[noKey]);
  }

  LH.apply = function (root) {
    root = root || document;
    var en = LH.lang === "en";

    each(root, "[data-en]", function (el) {
      if (el.dataset.no === undefined) el.dataset.no = el.textContent;
      el.textContent = en ? el.dataset.en : el.dataset.no;
    });
    each(root, "[data-en-html]", function (el) {
      if (el.dataset.noHtml === undefined) el.dataset.noHtml = el.innerHTML;
      el.innerHTML = en ? el.dataset.enHtml : el.dataset.noHtml;
    });
    each(root, "[data-en-placeholder]", function (el) { swapAttr(el, "enPlaceholder", "placeholder", "noPlaceholder"); });
    each(root, "[data-en-aria-label]", function (el) { swapAttr(el, "enAriaLabel", "aria-label", "noAriaLabel"); });
    each(root, "[data-en-content]", function (el) { swapAttr(el, "enContent", "content", "noContent"); });

    if (root === document) {
      document.documentElement.lang = en ? "en" : "nb";
      Array.prototype.forEach.call(document.querySelectorAll(".lang-btn"), function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.lang === LH.lang));
      });
    }
  };

  LH.set = function (lang) {
    if (lang !== "en" && lang !== "no") return;
    LH.lang = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    LH.apply(document);
    window.dispatchEvent(new CustomEvent("lh:lang", { detail: { lang: lang } }));
  };

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".lang-btn");
    if (!b) return;
    e.preventDefault();
    LH.set(b.dataset.lang);
  });

  LH.apply(document);
})();
