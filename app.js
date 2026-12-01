(function () {
  "use strict";

  var SECRET_KEY = "myapphub_secret";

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
    shield: svg('<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>'),
    phantom: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2v2.4"/><path d="M12 6.2l1.3 3.5 4.6 4.1v1.4l-4.4-1.4-.2 2.5 1.4 1v.6L12 17.4l-2.7.5v-.6l1.4-1-.2-2.5-4.4 1.4v-1.4l4.6-4.1L12 6.2Z"/>'),
    monitor: svg('<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16.5V20"/>'),
    printer: svg('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="1.5"/><path d="M7 14h10v6H7z"/>'),
    list: svg('<path d="M9 7h11M9 12h11M9 17h11"/><path d="M4 7h.01M4 12h.01M4 17h.01"/>'),
    cloud: svg('<path d="M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8.6 4.7 4.7 0 0 1 17.5 18H7Z"/>'),
    chevron: svg('<path d="m6 9 6 6 6-6"/>'),
    arrow: svg('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>')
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

  function iconFor(name) {
    var n = name.toLowerCase();
    for (var i = 0; i < ICON_RULES.length; i++) {
      if (ICON_RULES[i][0].test(n)) return ICONS[ICON_RULES[i][1]];
    }
    return ICONS.grid;
  }

  // Folders: apps whose name matches are shown together under one collapsible row.
  // Add a line here to make a new folder; apps need no other change.
  var FOLDERS = [
    { id: "phantom", name: "Phantom Navigator 70", icon: "phantom", match: /^phantom navigator 70\b/i, strip: /^phantom navigator 70\s*[-–—]?\s*/i, rootLabel: "The game" }
  ];

  var ADMIN_RE = /\s*[-–—]\s*admin$/i;
  var BACKUP_RE = /\s*[-–—]\s*backup$/i;

  var els = {
    search: document.getElementById("search"),
    status: document.getElementById("status"),
    count: document.getElementById("count"),
    list: document.getElementById("list"),
    gate: document.getElementById("gate"),
    gateInput: document.getElementById("gate-input"),
    gateSubmit: document.getElementById("gate-submit"),
    gateError: document.getElementById("gate-error"),
    toast: document.getElementById("toast")
  };

  var groups = [];
  var openKeys = {};
  var toastTimer = null;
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
    if (message) {
      els.gateError.textContent = message;
      els.gateError.hidden = false;
    } else {
      els.gateError.hidden = true;
    }
    setTimeout(function () { els.gateInput.focus(); }, 50);
  }

  function hideGate() {
    els.gate.hidden = true;
  }

  function setStatus(text, isError) {
    if (!text) {
      els.status.hidden = true;
      els.status.textContent = "";
      return;
    }
    els.status.hidden = false;
    els.status.className = isError ? "status error" : "status";
    els.status.textContent = text;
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

  function buildLogins(g) {
    var panel = el("div", "logins");
    var sections = [];
    if (hasCreds(g.main)) sections.push({ label: g.admin && hasCreds(g.admin) ? "App" : "", app: g.main });
    if (g.admin && hasCreds(g.admin)) sections.push({ label: "Admin", app: g.admin });
    if (g.backup && hasCreds(g.backup)) sections.push({ label: "Backup", app: g.backup });
    sections.forEach(function (s) {
      if (s.label) panel.appendChild(el("div", "grp", s.label));
      if (s.app.username) panel.appendChild(buildCredRow("User", "Username", s.app.username, false));
      if (s.app.password) panel.appendChild(buildCredRow("Pass", "Password", s.app.password, true));
    });
    return panel;
  }

  function buildEntry(g, folder) {
    var m = g.main;
    var shown = m.name;
    var iconName = m.name;
    if (folder) {
      var rest = m.name.replace(folder.strip, "");
      shown = rest || folder.rootLabel;
      iconName = rest || m.name;
    }
    var li = el("li", "entry");

    var link = m.url ? el("a", "entry-link") : el("div", "entry-link");
    if (m.url) {
      link.href = m.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", "Open " + m.name);
    }

    var stamp = el("span", "stamp");
    stamp.innerHTML = iconFor(iconName.replace(ADMIN_RE, ""));
    link.appendChild(stamp);

    var text = el("span", "entry-text");
    var name = el("span", "entry-name", shown);
    name.dir = "auto";
    text.appendChild(name);
    if (m.url) {
      var host = el("span", "entry-host", prettyUrl(m.url));
      host.dir = "ltr";
      text.appendChild(host);
    }
    link.appendChild(text);

    if (m.url) {
      var go = el("span", "");
      go.innerHTML = ICONS.arrow;
      go.firstChild.setAttribute("class", "entry-go");
      link.appendChild(go.firstChild);
    }
    li.appendChild(link);

    var showAdminLink = g.admin && g.admin.url;
    var showBackupLink = g.backup && g.backup.url;
    var showLogins = hasCreds(m) || hasCreds(g.admin) || hasCreds(g.backup);
    if (showAdminLink || showBackupLink || showLogins) {
      var actions = el("div", "actions");

      if (showAdminLink) {
        var admin = el("a", "admin-link");
        admin.href = g.admin.url;
        admin.target = "_blank";
        admin.rel = "noopener noreferrer";
        admin.setAttribute("aria-label", "Open " + g.admin.name);
        admin.innerHTML = ICONS.shield;
        admin.appendChild(el("span", "", "Admin"));
        actions.appendChild(admin);
      }

      var panel = null;
      if (showLogins) {
        var key = m.name.toLowerCase();
        panel = buildLogins(g);
        var isOpen = !!openKeys[key];
        panel.hidden = !isOpen;
        var btn = textButton(isOpen ? "Logins ▴" : "Logins ▾");
        btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        btn.addEventListener("click", function () {
          var open = panel.hidden;
          panel.hidden = !open;
          openKeys[key] = open;
          btn.textContent = open ? "Logins ▴" : "Logins ▾";
          btn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        actions.appendChild(btn);
      }

      if (showBackupLink) {
        var backup = el("a", "backup-link", "Backup");
        backup.href = g.backup.url;
        backup.target = "_blank";
        backup.rel = "noopener noreferrer";
        backup.setAttribute("aria-label", "Open " + g.backup.name);
        actions.appendChild(backup);
      }

      li.appendChild(actions);
      if (panel) li.appendChild(panel);
    }

    return li;
  }

  function buildFolder(item, forceOpen) {
    var f = item.folder;
    var key = "folder:" + f.id;
    var li = el("li", "entry folder");
    var isOpen = forceOpen || !!openKeys[key];

    var head = el("button", "entry-link folder-head");
    head.type = "button";
    head.setAttribute("aria-expanded", isOpen ? "true" : "false");
    head.setAttribute("aria-label", f.name + ", folder, " + item.children.length + " apps");

    var stamp = el("span", "stamp");
    stamp.innerHTML = ICONS[f.icon] || ICONS.grid;
    head.appendChild(stamp);

    var text = el("span", "entry-text");
    var name = el("span", "entry-name", f.name);
    name.dir = "auto";
    text.appendChild(name);
    text.appendChild(el("span", "entry-host", item.children.length + " apps & links"));
    head.appendChild(text);

    var chev = el("span", "");
    chev.innerHTML = ICONS.chevron;
    chev.firstChild.setAttribute("class", "folder-chev");
    head.appendChild(chev.firstChild);
    li.appendChild(head);

    var sub = el("ul", "sub");
    sub.hidden = !isOpen;
    item.children.forEach(function (g) { sub.appendChild(buildEntry(g, f)); });
    li.appendChild(sub);
    li.classList.toggle("open", isOpen);

    head.addEventListener("click", function () {
      var open = sub.hidden;
      sub.hidden = !open;
      openKeys[key] = open;
      li.classList.toggle("open", open);
      head.setAttribute("aria-expanded", open ? "true" : "false");
    });
    return li;
  }

  function buildEmpty(title, sub) {
    var box = el("li", "entry empty");
    var t = el("div", "empty-title", title);
    t.dir = "auto";
    box.appendChild(t);
    box.appendChild(el("div", "empty-sub", sub));
    return box;
  }

  function render(items, query) {
    els.list.innerHTML = "";
    if (items.length === 0) {
      els.list.appendChild(query
        ? buildEmpty("No match for “" + query + "”", "Try another name.")
        : buildEmpty("No apps yet", "Tell Claude Code when you finish an app and it will show up here."));
      return;
    }
    items.forEach(function (it) {
      els.list.appendChild(it.folder ? buildFolder(it, !!query) : buildEntry(it));
    });
  }

  function applyFilter() {
    var raw = els.search.value.trim();
    var q = raw.toLowerCase();
    var items = buildItems(groups);
    if (!q) {
      render(items, "");
      return;
    }
    var hits = function (g) {
      return g.main.name.toLowerCase().indexOf(q) !== -1 ||
        (g.admin && g.admin.name.toLowerCase().indexOf(q) !== -1) ||
        (g.backup && g.backup.name.toLowerCase().indexOf(q) !== -1);
    };
    var found = [];
    items.forEach(function (it) {
      if (!it.folder) {
        if (hits(it)) found.push(it);
        return;
      }
      // a folder shows all its apps when its own name matches, otherwise only the matching ones
      var kids = it.folder.name.toLowerCase().indexOf(q) !== -1 ? it.children : it.children.filter(hits);
      if (kids.length) found.push({ folder: it.folder, children: kids, sortName: it.sortName });
    });
    render(found, raw);
  }

  function loadApps(secret) {
    setStatus("Loading…");
    var seq = ++loadSeq;
    var url = CONFIG.WEB_APP_URL + "?secret=" + encodeURIComponent(secret);
    fetch(url)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (seq !== loadSeq) return; // a newer request already superseded this one
        if (data.error === "unauthorized") {
          clearStoredSecret();
          setStatus("");
          showGate("Wrong passphrase. Try again.");
          return;
        }
        if (data.error) {
          setStatus("Something went wrong: " + data.error, true);
          return;
        }
        groups = buildGroups(data.apps || []);
        els.count.textContent = groups.length === 1 ? "1 app or site" : groups.length + " apps & sites";
        els.count.hidden = false;
        setStatus("");
        hideGate();
        applyFilter();
      })
      .catch(function () {
        if (seq !== loadSeq) return;
        setStatus("Couldn't connect. Check your internet connection.", true);
      });
  }

  function tryUnlock() {
    var secret = els.gateInput.value;
    if (!secret) return;
    storeSecret(secret);
    loadApps(secret);
  }

  els.search.addEventListener("input", applyFilter);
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
