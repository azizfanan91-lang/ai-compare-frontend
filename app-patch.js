/* QueryMix — small follow-ups layered over app.js.
   index.html loads this right after app.js; both are deferred, so app.js is ready first. */
(function () {
  "use strict";
  if (typeof window.t !== "function" || typeof window.localizeFallbackNote !== "function") return;

  // 1. When the model a visitor picked is busy, the server appends a fixed Arabic note
  //    to the answer. The panel header already says which model answered, so the note is
  //    removed from the answer body instead of repeating the same sentence underneath it.
  window.localizeFallbackNote = function (text) {
    if (typeof text !== "string") return text;
    var i = text.search(/—\s*ملاحظة:/);
    if (i === -1) return text;
    return text.slice(0, i).replace(/[\s\u2066-\u2069\u200e\u200f]+$/, "");
  };

  // 2. The fallback note names the model that answered with its display name ("Nemotron 3.5
  //    Lightning"), not its id, so previewLabel would call it "another model" in the header.
  //    Keep a name that is already a name.
  var origPreviewLabel = window.previewLabel;
  if (typeof origPreviewLabel === "function") {
    window.previewLabel = function (id) {
      var label = origPreviewLabel.apply(this, arguments);
      if (label === window.t("fallbackModel") && typeof id === "string" &&
          id.indexOf("/") === -1 && id.indexOf(":") === -1 && /^[A-Z0-9]/.test(id)) return id;
      return label;
    };
  }

  // 3. A message already on screen follows a language switch immediately, instead of
  //    staying in the old language until the visitor presses the button again.
  //    Remember which key produced each message the app has rendered.
  var seen = {};
  var origT = window.t;
  window.t = function (key) {
    var value = origT.apply(this, arguments);
    if (arguments.length === 1 && typeof key === "string" && typeof value === "string") seen[value] = key;
    return value;
  };
  function relabel(el) {
    var current = (el.textContent || "").trim();
    var key = seen[current];
    if (!key) return;
    var next = window.t(key);
    if (next && next !== current) el.textContent = next;
  }
  function relabelMessages() {
    var banners = document.querySelectorAll("#previewResults .banner");
    for (var i = 0; i < banners.length; i++) relabel(banners[i]);
    var limit = document.getElementById("limitBanner");
    if (limit && !limit.classList.contains("hidden")) relabel(limit);
  }
  var origSetLanguage = window.setLanguage;
  if (typeof origSetLanguage === "function") {
    window.setLanguage = function () {
      var result = origSetLanguage.apply(this, arguments);
      relabelMessages();
      return result;
    };
  }
})();
