/* Site search — no libraries, no external services.
   Loads /search.json (built by Jekyll) and searches it in the browser.
   - every word must match (falls back to partial matches if nothing does)
   - matches the start of words too: "regist" finds "registration"
   - a few everyday synonyms, so "price" finds "free" and "hotel" finds "accommodation"
   To add synonyms, edit SYNONYMS below. */
(function () {
  "use strict";

  var SYNONYMS = {
    cost: ["free", "fee", "price", "pay"],
    price: ["free", "fee", "cost"],
    fee: ["free", "cost", "price"],
    deadline: ["closes", "close", "2 april"],
    closing: ["closes", "deadline"],
    hotel: ["accommodation"],
    stay: ["accommodation"],
    venue: ["icc", "birmingham", "centenary"],
    where: ["venue", "icc", "birmingham"],
    when: ["dates", "october"],
    ecr: ["early career", "early-career"],
    eoi: ["expression of interest"],
    apply: ["expression of interest", "register"],
    register: ["registration"],
    signup: ["registration", "expression of interest"],
    data: ["privacy", "personal data"],
    gdpr: ["privacy", "data protection"],
    disabled: ["access", "accessibility"],
    wheelchair: ["access", "accessibility"],
    email: ["contact"]
  };

  var script = document.currentScript;
  var indexUrl = (script && script.getAttribute("data-index")) || "/search.json";
  var input = document.getElementById("search-page-input");
  var status = document.getElementById("search-status");
  var list = document.getElementById("search-results");
  var suggest = document.getElementById("search-suggest");
  var headerInput = document.getElementById("site-search-input");
  if (!input || !list) return;

  var docs = null;
  var timer = null;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function terms(q) {
    return q.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/)
      .filter(function (t) { return t.length > 1 || /\d/.test(t); });
  }

  function count(text, term) {
    var re = new RegExp("(^|[^\\p{L}\\p{N}])" + escapeRe(term), "giu");
    var m = text.match(re);
    return m ? m.length : 0;
  }

  /* Score one document for one term (and its synonyms). 0 = no match. */
  function scoreTerm(doc, term) {
    var variants = [term].concat(SYNONYMS[term] || []);
    var best = 0;
    variants.forEach(function (v, i) {
      var weight = i === 0 ? 1 : 0.6;
      var s = count(doc._title, v) * 10 + count(doc._desc, v) * 4 + Math.min(count(doc._content, v), 10);
      best = Math.max(best, s * weight);
    });
    return best;
  }

  function snippet(doc, ts) {
    var text = doc.content || doc.description || "";
    var lower = text.toLowerCase();
    var pos = -1;
    ts.some(function (t) {
      [t].concat(SYNONYMS[t] || []).some(function (v) {
        var i = lower.indexOf(v);
        if (i > -1 && (pos === -1 || i < pos)) pos = i;
        return false;
      });
      return false;
    });
    if (pos === -1) return escapeHtml(doc.description || text.slice(0, 180));
    var start = Math.max(0, pos - 80);
    if (start > 0) { var sp = text.indexOf(" ", start); if (sp > -1 && sp < pos) start = sp + 1; }
    var end = Math.min(text.length, pos + 140);
    var out = escapeHtml(text.slice(start, end));
    var all = [];
    ts.forEach(function (t) { all.push(t); (SYNONYMS[t] || []).forEach(function (v) { all.push(v); }); });
    all.sort(function (a, b) { return b.length - a.length; });
    out = out.replace(new RegExp("(" + all.map(function (t) { return escapeRe(escapeHtml(t)); }).join("|") + ")", "gi"), "<mark>$1</mark>");
    return (start > 0 ? "… " : "") + out + (end < text.length ? " …" : "");
  }

  function run(q) {
    var ts = terms(q);
    list.innerHTML = "";
    if (!ts.length) {
      status.textContent = "";
      if (suggest) suggest.hidden = false;
      return;
    }
    if (suggest) suggest.hidden = true;

    var scored = docs.map(function (d) {
      var per = ts.map(function (t) { return scoreTerm(d, t); });
      return {
        doc: d,
        all: per.every(function (s) { return s > 0; }),
        score: per.reduce(function (a, b) { return a + b; }, 0)
      };
    }).filter(function (r) { return r.score > 0; });

    var strict = scored.filter(function (r) { return r.all; });
    var partial = strict.length === 0 && scored.length > 0;
    var results = (partial ? scored : strict).sort(function (a, b) { return b.score - a.score; }).slice(0, 20);

    if (!results.length) {
      status.innerHTML = "No results for <strong>" + escapeHtml(q) + "</strong>. Try a different word, browse the <a href=\"" +
        indexUrl.replace(/search\.json$/, "faq/") + "\">FAQs</a>, or email the organisers.";
      return;
    }
    status.innerHTML = results.length + (results.length === 1 ? " result" : " results") + " for <strong>" + escapeHtml(q) + "</strong>" +
      (partial ? ". No page contains every word, so these are the closest matches." : "");

    list.innerHTML = results.map(function (r) {
      var d = r.doc;
      return "<li><p class=\"result-type\">" + escapeHtml(d.type) + "</p>" +
        "<h2><a href=\"" + escapeHtml(d.url) + "\">" + escapeHtml(d.title) + "</a></h2>" +
        "<p class=\"result-snippet\">" + snippet(d, ts) + "</p></li>";
    }).join("");
  }

  function update() {
    var q = input.value.trim();
    var url = new URL(window.location.href);
    if (q) url.searchParams.set("q", q); else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
    if (headerInput) headerInput.value = q;
    if (docs) run(q);
  }

  var initial = new URLSearchParams(window.location.search).get("q") || "";
  input.value = initial;
  if (headerInput) headerInput.value = initial;

  status.textContent = initial ? "Searching…" : "";

  fetch(indexUrl)
    .then(function (r) { return r.json(); })
    .then(function (data) {
      docs = data.map(function (d) {
        d._title = (d.title || "").toLowerCase();
        d._desc = (d.description || "").toLowerCase();
        d._content = (d.content || "").toLowerCase();
        return d;
      });
      run(input.value.trim());
    })
    .catch(function () {
      status.textContent = "Sorry, search is not available right now. Please try again later.";
    });

  input.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(update, 150);
  });
  input.form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  if (!initial) input.focus();
})();
