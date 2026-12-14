(function () {
  "use strict";

  var SECRET_KEY = "myapphub_secret";
  var LAST_KEY = "myapphub_last"; // name of the last opened app (never credentials)

  // Static, trusted markup only (never built from registry data).
  function svg(inner) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + inner + "</svg>";
  }

  // App icons, keyed by meaning. Stroke style comes from CSS.
  var ICONS = {
    clipboard: svg('<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5h6V7H9z"/><path d="m9 14 2 2 4-4"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7.5 9 6 9-6"/>'),
    basket: svg('<path d="M4 10h16l-1.6 9a2 2 0 0 1-2 1.7H7.6a2 2 0 0 1-2-1.7L4 10Z"/><path d="m8 10 3-6M16 10l-3-6"/>'),
    home: svg('<path d="M4 11 12 4l8 7"/><path d="M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9"/><path d="m9.5 15 2 2 3.5-3.5"/>'),
    gauge: svg('<path d="M3.5 17a8.5 8.5 0 1 1 17 0"/><path d="m12 17 4-5"/><circle cx="12" cy="17" r="1.3"/>'),
    cake: svg('<path d="M4 20h16"/><path d="M5 20v-7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v7"/><path d="M5 16.5c2 1.4 3.5 1.4 5 0s3-1.4 4.5 0 3 1.4 4.5 0"/><path d="M12 12V9"/><path d="M12 4.5c1 1 1 2 0 3-1-1-1-2 0-3Z"/>'),
    trend: svg('<path d="M3 17 9 11l4 4 8-8"/><path d="M15 7h6v6"/>'),
    card: svg('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'),
    calendar: svg('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'),
    plane: svg('<path d="m21 4-8.5 17-2.5-7.5L2.5 11 21 4Z"/><path d="m10 13.5 5-5"/>'),
    heart: svg('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/>'),
    book: svg('<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>'),
    grid: svg('<rect x="4.5" y="4.5" width="6.5" height="6.5" rx="1.5"/><rect x="13" y="4.5" width="6.5" height="6.5" rx="1.5"/><rect x="4.5" y="13" width="6.5" height="6.5" rx="1.5"/><rect x="13" y="13" width="6.5" height="6.5" rx="1.5"/>'),
    phantom: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2v2.4"/><path d="M12 6.2l1.3 3.5 4.6 4.1v1.4l-4.4-1.4-.2 2.5 1.4 1v.6L12 17.4l-2.7.5v-.6l1.4-1-.2-2.5-4.4 1.4v-1.4l4.6-4.1L12 6.2Z"/>'),
    monitor: svg('<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16.5V20"/>'),
    printer: svg('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="1.5"/><path d="M7 14h10v6H7z"/>'),
    list: svg('<path d="M9 7h11M9 12h11M9 17h11"/><path d="M4 7h.01M4 12h.01M4 17h.01"/>'),
    cloud: svg('<path d="M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8.6 4.7 4.7 0 0 1 17.5 18H7Z"/>')
  };

  // First match wins. Order matters (e.g. "Home Helper Hub" is a pantry app, not "home").
  var ICON_RULES = [
    [/phantom|פאנטום/, "phantom"],
    [/big screen|\bscreen\b|מסך/, "monitor"],
    [/print|\bsign\b|הדפס|שלט/, "printer"],
    [/leaderboard|ranking|טבלה/, "list"],
    [/\bcloud\b|ענן/, "cloud"],
    [/task|todo|habit|משימ|הרגל/, "clipboard"],
    [/mail|inbox|דוא|מייל/, "mail"],
    [/pantry|food|grocer|kitchen|helper|מזון|מזווה|מטבח/, "basket"],
    [/routine|chore|home|שגר|בית/, "home"],
    [/hydraul|gauge|calculator|engineer|מחשבון|הידראול/, "gauge"],
    [/birthday|cake|party|הולדת|יומולדת/, "cake"],
    [/financ|budget|money|invest|stock|planning|כספ|תקציב|השקע|פיננס/, "trend"],
    [/subscri|billing|payment|מנוי|תשלום/, "card"],
    [/calendar|schedule|sync|לוח|יומן/, "calendar"],
    [/travel|trip|flight|טיול|טיסה/, "plane"],
    [/health|doctor|diet|fitness|בריאות|רופא|תזונה/, "heart"],
    [/book|read|study|learn|school|ספר|לימוד/, "book"]
  ];

  function iconKey(name) {
    var n = name.toLowerCase();
    for (var i = 0; i < ICON_RULES.length; i++) {
      if (ICON_RULES[i][0].test(n)) return ICON_RULES[i][1];
    }
    return "grid";
  }

  // Folders: apps whose name matches are shown together under one collapsible row.
  // Add a line here to make a new folder; apps need no other change.
  var FOLDERS = [
    { id: "phantom", name: "Phantom Navigator 70", icon: "phantom", match: /^phantom navigator 70\b/i, strip: /^phantom navigator 70\s*[-–—]?\s*/i, rootLabel: "The game" }
  ];

  var ADMIN_RE = /\s*[-–—]\s*admin$/i;
  var BACKUP_RE = /\s*[-–—]\s*backup$/i;

  // Contents sections, in page order. "more" appears only if a new app matches no rule.
  var SECTIONS = [
    { id: "home", kicker: "Home and life", title: "Around the house.", toc: "Home and personal life" },
    { id: "engineering", kicker: "Engineering", title: "The workshop.", toc: "Engineering" },
    { id: "events", kicker: "Special issue", title: "Big occasions.", toc: "Special events" },
    { id: "money", kicker: "Money and finance", title: "By the numbers.", toc: "Numbers and finance" },
    { id: "more", kicker: "More inside", title: "Everything else.", toc: "Everything else" }
  ];

  // Which section an app (or folder) belongs to, by its name. First match wins, so the order matters:
  // a birthday app is an event even if it is also "home", a mortgage calculator is money, not engineering.
  var SECTION_RULES = [
    [/birthday|wedding|anniversary|party|phantom|יום הולדת|יומולדת|חתונה|אירוע|מסיבה|פנטום/, "events"],
    [/financ|budget|money|invest|portfolio|subscri|billing|payment|invoice|mortgage|loan|email agent|כספ|תקציב|השקע|פיננס|מנוי|תשלום|משכנתא/, "money"],
    [/engi|\beng\b|hydraul|mechanic|coldplate|topology|\bcad\b|calculator|הנדס|הידראול|מחשבון/, "engineering"],
    [/home|house|family|habit|routine|chore|pantry|kitchen|school|book|library|learn|diet|health|travel|trip|weather|מזג|עדי בחוץ|בית|שגר|הרגל|משפח|ספר|לימוד|בריאות|טיול|מטבח/, "home"]
  ];

  function sectionOf(name) {
    var n = name.toLowerCase();
    for (var i = 0; i < SECTION_RULES.length; i++) {
      if (SECTION_RULES[i][0].test(n)) return SECTION_RULES[i][1];
    }
    return "more";
  }

  var els = {
    pager: document.getElementById("pager"),
    nav: document.getElementById("pagenav"),
    dots: document.getElementById("dots"),
    prev: document.getElementById("prev"),
    next: document.getElementById("next"),
    gate: document.getElementById("gate"),
    gateInput: document.getElementById("gate-input"),
    gateSubmit: document.getElementById("gate-submit"),
    gateError: document.getElementById("gate-error"),
    toast: document.getElementById("toast")
  };

  var groups = [];
  var pages = [];   // the .page elements, in reading order
  var current = 0;
  var maskers = []; // hide any revealed password
  var keyCards = {};
  var keysIndex = -1;
  var coverTeaser = null;
  var toastTimer = null;
  var settleTimer = null;
  var loadSeq = 0;

  function getStoredSecret() {
    try {
      return localStorage.getItem(SECRET_KEY) || "";
    } catch (e) {
      return "";
    }
  }

  function storeSecret(secret) {
    try {
      localStorage.setItem(SECRET_KEY, secret);
    } catch (e) {
      /* private browsing / storage blocked — app still works for this load */
    }
  }

  function clearStoredSecret() {
    try {
      localStorage.removeItem(SECRET_KEY);
    } catch (e) {}
  }

  function showGate(message) {
    els.gate.hidden = false;
    els.gateError.textContent = message || "";
    els.gateError.hidden = !message;
    setTimeout(function () { els.gateInput.focus(); }, 50);
  }

  function hideGate() {
    els.gate.hidden = true;
  }

  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.hidden = true; }, 1400);
  }

  function copyText(value, label, onOk) {
    if (!value) return;
    var done = function () { toast(label + " copied"); if (onOk) onOk(); };
    var fail = function () { toast("Couldn't copy"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done, fail);
    } else {
      try {
        var ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        done();
      } catch (e) {
        fail();
      }
    }
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function hasCreds(a) {
    return !!(a && (a.username || a.password));
  }

  function prettyUrl(u) {
    try {
      var x = new URL(u);
      return x.host.replace(/^www\./, "") + x.pathname.replace(/\/+$/, "");
    } catch (e) {
      return u;
    }
  }

  // "X - Admin" and "X - Backup" are shown under "X" when it exists; otherwise they stand alone.
  function buildGroups(apps) {
    var out = [];
    var byName = {};
    var extras = [];
    function addGroup(a) {
      var g = { main: a, admin: null, backup: null };
      out.push(g);
      return g;
    }
    apps.forEach(function (a) {
      if (ADMIN_RE.test(a.name) || BACKUP_RE.test(a.name)) extras.push(a);
      else byName[a.name.toLowerCase()] = addGroup(a);
    });
    extras.forEach(function (a) {
      var isAdmin = ADMIN_RE.test(a.name);
      var parent = byName[a.name.replace(isAdmin ? ADMIN_RE : BACKUP_RE, "").trim().toLowerCase()];
      if (parent) parent[isAdmin ? "admin" : "backup"] = a;
      else addGroup(a);
    });
    out.sort(function (x, y) { return x.main.name.localeCompare(y.main.name); });
    return out;
  }

  // Moves groups that belong to a folder into it (only when the folder has 2+ apps).
  function buildItems(list) {
    var items = [];
    var used = {};
    FOLDERS.forEach(function (f) {
      var kids = list.filter(function (g) { return f.match.test(g.main.name); });
      if (kids.length < 2) return;
      kids.forEach(function (g) { used[g.main.name] = true; });
      items.push({ folder: f, children: kids, sortName: f.name });
    });
    list.forEach(function (g) {
      if (!used[g.main.name]) items.push(g);
    });
    items.sort(function (x, y) {
      return (x.sortName || x.main.name).localeCompare(y.sortName || y.main.name);
    });
    return items;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function hasCreds(a) {
    return !!(a && (a.username || a.password));
  }

  function groupHasCreds(g) {
    return hasCreds(g.main) || hasCreds(g.admin) || hasCreds(g.backup);
  }

  function prettyUrl(u) {
    try {
      var x = new URL(u);
      return x.host.replace(/^www\./, "") + x.pathname.replace(/\/+$/, "");
    } catch (e) {
      return u;
    }
  }

  function extLink(cls, url, label, text) {
    var a = el("a", cls, text);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    if (label) a.setAttribute("aria-label", label);
    return a;
  }

  // "X - Admin" and "X - Backup" are shown under "X" when it exists; otherwise they stand alone.
  function buildGroups(apps) {
    var out = [];
    var byName = {};
    var extras = [];
    function addGroup(a) {
      var g = { main: a, admin: null, backup: null };
      out.push(g);
      return g;
    }
    apps.forEach(function (a) {
      if (ADMIN_RE.test(a.name) || BACKUP_RE.test(a.name)) extras.push(a);
      else byName[a.name.toLowerCase()] = addGroup(a);
    });
    extras.forEach(function (a) {
      var isAdmin = ADMIN_RE.test(a.name);
      var parent = byName[a.name.replace(isAdmin ? ADMIN_RE : BACKUP_RE, "").trim().toLowerCase()];
      if (parent) parent[isAdmin ? "admin" : "backup"] = a;
      else addGroup(a);
    });
    out.sort(function (x, y) { return x.main.name.localeCompare(y.main.name); });
    return out;
  }

  // Moves groups that belong to a folder into it (only when the folder has 2+ apps).
  function buildItems(list) {
    var items = [];
    var used = {};
    FOLDERS.forEach(function (f) {
      var kids = list.filter(function (g) { return f.match.test(g.main.name); });
      if (kids.length < 2) return;
      kids.forEach(function (g) { used[g.main.name] = true; });
      items.push({ folder: f, children: kids, sortName: f.name });
    });
    list.forEach(function (g) {
      if (!used[g.main.name]) items.push(g);
    });
    items.sort(function (x, y) {
      return (x.sortName || x.main.name).localeCompare(y.sortName || y.main.name);
    });
    return items;
  }

  function textButton(label, extraClass) {
    var b = el("button", "text-btn" + (extraClass ? " " + extraClass : ""), label);
    b.type = "button";
    return b;
  }

  function buildCredRow(label, full, value, isPassword) {
    var row = el("div", "cred");
    row.appendChild(el("span", "cred-label", label));

    var valueSpan = el("span", "cred-value", isPassword ? "••••••••" : value);
    row.appendChild(valueSpan);

    if (isPassword) {
      var revealed = false;
      var toggleBtn = textButton("Show");
      toggleBtn.setAttribute("aria-label", "Show password");
      toggleBtn.setAttribute("aria-pressed", "false");
      toggleBtn.addEventListener("click", function () {
        revealed = !revealed;
        valueSpan.textContent = revealed ? value : "••••••••";
        toggleBtn.textContent = revealed ? "Hide" : "Show";
        toggleBtn.setAttribute("aria-label", revealed ? "Hide password" : "Show password");
        toggleBtn.setAttribute("aria-pressed", revealed ? "true" : "false");
      });
      row.appendChild(toggleBtn);
      maskers.push(function () { if (revealed) toggleBtn.click(); });
    }

    var copyBtn = textButton("Copy");
    copyBtn.setAttribute("aria-label", "Copy " + full.toLowerCase());
    var copyTimer = null;
    copyBtn.addEventListener("click", function () {
      copyText(value, full, function () {
        copyBtn.textContent = "Copied";
        copyBtn.classList.add("done");
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("done");
        }, 1200);
      });
    });
    row.appendChild(copyBtn);

    return row;
  }

  function getLast() {
    try { return localStorage.getItem(LAST_KEY) || ""; } catch (e) { return ""; }
  }

  function remember(name) {
    try { localStorage.setItem(LAST_KEY, name); } catch (e) {}
    fillTeaser();
  }

  // ---------- one app ----------

  function buildApp(g, index, folder) {
    var m = g.main;
    var shown = m.name;
    var iconName = m.name;
    if (folder) {
      var rest = m.name.replace(folder.strip, "");
      shown = rest || folder.rootLabel;
      iconName = rest || m.name;
    }
    var li = el("li", "app");

    var tile = m.url ? extLink("tile t" + (index % 3), m.url) : el("span", "tile t" + (index % 3));
    tile.innerHTML = ICONS[iconKey(iconName.replace(ADMIN_RE, ""))];
    tile.setAttribute("aria-hidden", "true");
    if (m.url) {
      tile.tabIndex = -1;
      tile.addEventListener("click", function () { remember(m.name); });
    }
    li.appendChild(tile);

    var title = m.url ? extLink("app-title", m.url, "Open " + m.name) : el("div", "app-title");
    var name = el("span", "app-name", shown);
    name.dir = "auto";
    title.appendChild(name);
    if (m.url) {
      var host = el("span", "app-host", prettyUrl(m.url));
      host.dir = "ltr";
      title.appendChild(host);
      title.addEventListener("click", function () { remember(m.name); });
    }
    li.appendChild(title);

    var actions = el("div", "app-actions");
    if (m.url) {
      var open = extLink("act act-open", m.url, null, "Open →");
      open.tabIndex = -1;
      open.setAttribute("aria-hidden", "true");
      open.addEventListener("click", function () { remember(m.name); });
      actions.appendChild(open);
    }
    if (g.admin && g.admin.url) actions.appendChild(extLink("act", g.admin.url, "Open " + g.admin.name, "Admin"));
    if (groupHasCreds(g)) {
      var login = el("button", "act", "Login");
      login.type = "button";
      login.setAttribute("aria-label", "Show login for " + m.name);
      login.addEventListener("click", function () { showKey(m.name); });
      actions.appendChild(login);
    }
    if (g.backup && g.backup.url) actions.appendChild(extLink("act act-backup", g.backup.url, "Open " + g.backup.name, "Backup"));
    li.appendChild(actions);

    return li;
  }

  function buildAppList(list, folder) {
    var ul = el("ul", "apps");
    list.forEach(function (g, i) { ul.appendChild(buildApp(g, i, folder)); });
    return ul;
  }

  // ---------- which apps go on which page ----------

  function buildSections(items) {
    var isFolder = function (it) { return !!it.folder; };
    if (items.length && items.length <= 4 && !items.some(isFolder)) {
      return [{ kicker: "Your apps", title: "All in one place.", toc: "Your apps", list: items, folders: [] }];
    }
    var out = [];
    SECTIONS.forEach(function (s) {
      var mine = items.filter(function (it) { return sectionOf(it.folder ? it.folder.name : it.main.name) === s.id; });
      if (!mine.length) return;
      out.push({
        kicker: s.kicker, title: s.title, toc: s.toc,
        list: mine.filter(function (it) { return !it.folder; }),
        folders: mine.filter(isFolder)
      });
    });
    return out;
  }

  // ---------- pages ----------

  function newPage(cls, label) {
    var slot = el("section", "slot");
    var page = el("div", "page" + (cls ? " " + cls : ""));
    page.setAttribute("aria-label", label);
    slot.appendChild(page);
    els.pager.appendChild(slot);
    pages.push(page);
    page.appendChild(el("span", "folio"));
    return page;
  }

  function issueInfo() {
    var now = new Date();
    var sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    var dayOfYear = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(now.getFullYear(), 0, 1)) / 864e5) + 1;
    return {
      week: sunday.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
      number: Math.ceil(dayOfYear / 7)
    };
  }

  function teaser(tag, title, sub) {
    var node = el(tag, "teaser");
    var t = el("span", "teaser-title", title);
    t.dir = "auto";
    node.appendChild(t);
    node.appendChild(el("span", "teaser-sub", sub));
    return node;
  }

  // The first cover teaser: the app you opened last, one tap away.
  function fillTeaser() {
    if (!coverTeaser) return;
    coverTeaser.innerHTML = "";
    var last = getLast();
    var found = groups.filter(function (g) { return g.main.name === last && g.main.url; })[0];
    var g = found || groups.filter(function (x) { return x.main.url; })[0];
    if (!g) return;
    var link = teaser("a", g.main.name, found ? "Last opened →" : "Start here →");
    link.href = g.main.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.addEventListener("click", function () { setTimeout(function () { remember(g.main.name); }, 0); });
    coverTeaser.appendChild(link);
  }

  function buildCover(count) {
    var page = newPage("cover", "Cover");
    var info = issueInfo();

    page.appendChild(el("h1", "masthead", "My Apps"));
    var col = el("div", "cover-col");

    var meta = el("div", "cover-meta");
    var week = el("span", "cover-week", "Week of");
    week.appendChild(el("br"));
    week.appendChild(document.createTextNode(info.week));
    meta.appendChild(week);
    meta.appendChild(el("span", "cover-issue", "Issue " + info.number));
    col.appendChild(meta);

    var head = el("h2", "cover-head", count ? count + (count === 1 ? " app," : " apps,") : "Your apps,");
    head.appendChild(el("br"));
    head.appendChild(document.createTextNode("one place"));
    col.appendChild(head);

    var go = el("button", "cover-go", "See contents →");
    go.type = "button";
    go.addEventListener("click", function () { turn(1); });
    col.appendChild(go);

    var art = el("div", "cover-art");
    ["shape-field", "shape-sage", "shape-half"].forEach(function (c) {
      var shape = el("span", c);
      shape.setAttribute("aria-hidden", "true");
      art.appendChild(shape);
    });
    var teasers = el("div", "teasers");
    coverTeaser = el("div");
    teasers.appendChild(coverTeaser);
    art.appendChild(teasers);
    var phone = el("span", "phone");
    phone.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 6; i++) phone.appendChild(el("i"));
    art.appendChild(phone);
    col.appendChild(art);
    page.appendChild(col);
    return teasers;
  }

  function buildContents(sections, hasKeys) {
    var page = newPage("contents", "Contents");
    page.appendChild(el("h2", "headline thin", "Contents"));

    var search = el("input", "search");
    search.type = "search";
    search.placeholder = "Search all apps";
    search.setAttribute("aria-label", "Search apps");
    search.autocomplete = "off";
    search.enterKeyHint = "search";
    page.appendChild(search);

    var results = el("div", "results");
    page.appendChild(results);

    var hint = el("p", "hint");
    hint.appendChild(el("strong", "", "Tap a title"));
    hint.appendChild(document.createTextNode(" to turn to its page, or swipe."));
    page.appendChild(hint);

    function tocRow(number, label, target) {
      var b = el("button", "toc-row");
      b.type = "button";
      b.appendChild(el("span", "toc-num", String(number)));
      var t = el("span", "toc-name", label);
      t.dir = "auto";
      b.appendChild(t);
      b.addEventListener("click", function () { turn(target); });
      return b;
    }

    function fill() {
      var raw = search.value.trim();
      results.innerHTML = "";
      page.classList.toggle("searching", !!raw);
      hint.hidden = !!raw || !groups.length;
      if (raw) {
        var found = findApps(raw.toLowerCase());
        if (found.length) results.appendChild(buildAppList(found));
        else results.appendChild(buildEmpty("No match for “" + raw + "”", "Try another name."));
        return;
      }
      if (!groups.length) {
        results.appendChild(buildEmpty("No apps yet", "Tell Claude Code when you finish an app and it will show up here."));
        return;
      }
      sections.forEach(function (s, i) { results.appendChild(tocRow(i + 3, s.toc, i + 2)); });
      if (hasKeys) results.appendChild(tocRow(sections.length + 3, "The keys (logins)", sections.length + 2));
    }

    search.addEventListener("input", fill);
    fill();
  }

  // Matches an app, its Admin or Backup name, or the folder it belongs to.
  function findApps(q) {
    var has = function (a) { return !!a && a.name.toLowerCase().indexOf(q) !== -1; };
    return groups.filter(function (g) {
      return has(g.main) || has(g.admin) || has(g.backup) || FOLDERS.some(function (f) {
        return f.match.test(g.main.name) && f.name.toLowerCase().indexOf(q) !== -1;
      });
    });
  }

  function buildEmpty(title, sub) {
    var box = el("div", "empty");
    var t = el("div", "empty-title", title);
    t.dir = "auto";
    box.appendChild(t);
    box.appendChild(el("div", "empty-sub", sub));
    return box;
  }

  function buildSectionPage(s) {
    var page = newPage("", s.toc);
    page.appendChild(el("p", "kicker", s.kicker));
    var h = el("h2", "headline", s.title);
    h.dir = "auto";
    page.appendChild(h);
    if (s.list.length) page.appendChild(buildAppList(s.list));
    s.folders.forEach(function (it) {
      var sub = el("h3", "sub-head", it.folder.name);
      sub.dir = "auto";
      page.appendChild(sub);
      page.appendChild(buildAppList(it.children, it.folder));
    });
  }

  function buildKeys(list) {
    var page = newPage("keys", "The keys");
    page.appendChild(el("h2", "headline thin", "The keys"));
    list.forEach(function (g) {
      var card = el("article", "key");
      card.tabIndex = -1;
      var h = el("h3", "key-name", g.main.name);
      h.dir = "auto";
      card.appendChild(h);
      var parts = [["App", g.main], ["Admin", g.admin], ["Backup", g.backup]].filter(function (p) { return hasCreds(p[1]); });
      parts.forEach(function (p) {
        if (parts.length > 1 || p[0] !== "App") card.appendChild(el("div", "grp", p[0]));
        if (p[1].username) card.appendChild(buildCredRow("User", "Username", p[1].username, false));
        if (p[1].password) card.appendChild(buildCredRow("Pass", "Password", p[1].password, true));
      });
      keyCards[g.main.name] = { card: card, page: page };
      page.appendChild(card);
    });
  }

  function showKey(name) {
    var k = keyCards[name];
    if (!k) return;
    Object.keys(keyCards).forEach(function (n) { keyCards[n].card.classList.remove("target"); });
    k.card.classList.add("target");
    turn(keysIndex);
    k.page.scrollTop = k.card.offsetTop - 16;
    k.card.focus({ preventScroll: true });
  }

  // ---------- turning pages ----------

  function setCurrent(i) {
    if (i !== current) maskers.forEach(function (hide) { hide(); });
    current = i;
    pages.forEach(function (p, n) { p.parentNode.inert = n !== i; });
    Array.prototype.forEach.call(els.dots.children, function (d, n) {
      if (n === i) d.setAttribute("aria-current", "page");
      else d.removeAttribute("aria-current");
    });
    els.prev.disabled = i === 0;
    els.next.disabled = i === pages.length - 1;
  }

  function turn(i, instant) {
    if (!pages.length) return;
    i = Math.max(0, Math.min(pages.length - 1, i));
    var calm = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCurrent(i);
    els.pager.scrollTo({ left: i * els.pager.clientWidth, behavior: calm ? "auto" : "smooth" });
  }

  function reset() {
    els.pager.innerHTML = "";
    els.dots.innerHTML = "";
    pages = [];
    maskers = [];
    keyCards = {};
    keysIndex = -1;
    coverTeaser = null;
    current = 0;
  }

  // A single page used while loading, or when the list can't be fetched.
  function showNotice(title, sub, retry) {
    reset();
    var page = newPage("notice", title);
    page.appendChild(el("p", "kicker", "My Apps Hub"));
    page.appendChild(el("h2", "headline", title));
    if (sub) page.appendChild(el("p", "notice-sub", sub));
    if (retry) {
      var b = el("button", "solid-btn", "Try again");
      b.type = "button";
      b.addEventListener("click", retry);
      page.appendChild(b);
    }
    els.nav.hidden = true;
  }

  function render() {
    reset();
    var sections = buildSections(buildItems(groups));
    var withKeys = groups.filter(groupHasCreds);
    var teasers = buildCover(groups.length);
    buildContents(sections, withKeys.length > 0);
    sections.forEach(buildSectionPage);
    if (withKeys.length) {
      keysIndex = pages.length;
      buildKeys(withKeys);
      var keys = teaser("button", "The keys", "Page " + (keysIndex + 1) + " →");
      keys.type = "button";
      keys.addEventListener("click", function () { turn(keysIndex); });
      teasers.appendChild(keys);
    }
    fillTeaser();

    pages.forEach(function (p, i) {
      p.querySelector(".folio").textContent = (i + 1) + "/" + pages.length;
      var dot = el("button", "dot");
      dot.type = "button";
      dot.setAttribute("aria-label", "Page " + (i + 1) + ": " + p.getAttribute("aria-label"));
      dot.addEventListener("click", function () { turn(i); });
      els.dots.appendChild(dot);
    });
    els.nav.hidden = false;
    els.pager.scrollLeft = 0;
    setCurrent(0);
  }

  // ---------- data ----------

  function loadApps(secret) {
    showNotice("Loading…");
    var seq = ++loadSeq;
    var url = CONFIG.WEB_APP_URL + "?secret=" + encodeURIComponent(secret);
    var again = function () { loadApps(secret); };
    fetch(url)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (seq !== loadSeq) return; // a newer request already superseded this one
        if (data.error === "unauthorized") {
          clearStoredSecret();
          reset();
          showGate("Wrong passphrase. Try again.");
          return;
        }
        if (data.error) {
          showNotice("Something went wrong.", String(data.error), again);
          return;
        }
        groups = buildGroups(data.apps || []);
        hideGate();
        render();
      })
      .catch(function () {
        if (seq !== loadSeq) return;
        showNotice("Couldn't connect.", "Check your internet connection.", again);
      });
  }

  function tryUnlock() {
    var secret = els.gateInput.value;
    if (!secret) return;
    storeSecret(secret);
    loadApps(secret);
  }

  els.pager.addEventListener("scroll", function () {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(function () {
      var w = els.pager.clientWidth;
      if (w && pages.length) setCurrent(Math.round(els.pager.scrollLeft / w));
    }, 90);
  }, { passive: true });
  window.addEventListener("resize", function () { turn(current, true); });
  els.prev.addEventListener("click", function () { turn(current - 1); });
  els.next.addEventListener("click", function () { turn(current + 1); });
  document.addEventListener("keydown", function (e) {
    if (!els.gate.hidden || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === "ArrowLeft") turn(current - 1);
    if (e.key === "ArrowRight") turn(current + 1);
  });
  els.gateSubmit.addEventListener("click", tryUnlock);
  els.gateInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") tryUnlock();
  });

  var stored = getStoredSecret();
  if (stored) {
    loadApps(stored);
  } else {
    showGate();
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
