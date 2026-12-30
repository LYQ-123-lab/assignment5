(function () {
  "use strict";

  var body = document.body;
  var scenePanorama = document.getElementById("scenePanorama");
  var sceneBeach = document.getElementById("sceneBeach");
  var enterBtn = document.getElementById("enterBtn");
  var backBtn = document.getElementById("backBtn");
  var transitionOverlay = document.getElementById("transitionOverlay");
  var items = Array.prototype.slice.call(document.querySelectorAll(".beach-mat .item"));

  var currentScene = "panorama"; // panorama | beach
  var tiltBound = false;

  /* ---------- 轻微转场遮罩 ---------- */
  function flashTransition() {
    if (!transitionOverlay) return;
    transitionOverlay.style.opacity = "0.55";
    setTimeout(function () { transitionOverlay.style.opacity = "0"; }, 180);
  }

  /* ---------- 场景切换 ---------- */
  function goToBeach(instant) {
    if (currentScene === "beach") return;
    currentScene = "beach";
    body.classList.add("beach-mode");

    if (!instant) flashTransition();
    scenePanorama.classList.remove("active");

    setTimeout(function () {
      sceneBeach.classList.add("active");
    }, instant ? 0 : 260);

    // 物件用 CSS 类错峰弹入，避免 JS 延时导致半透明卡住
    items.forEach(function (item, i) {
      item.style.setProperty("--enter-delay", ((instant ? 0 : 260) + i * 90) + "ms");
      item.style.setProperty("--base-tilt", item.getAttribute("data-tilt") || "0deg");
      item.classList.remove("entered");
      void item.offsetWidth;
      item.classList.add("entered");
    });
  }

  function goToPanorama() {
    if (currentScene === "panorama") return;
    currentScene = "panorama";
    flashTransition();
    body.classList.remove("beach-mode");
    sceneBeach.classList.remove("active");
    setTimeout(function () {
      scenePanorama.classList.add("active");
      items.forEach(function (item) { item.style.transform = ""; });
    }, 280);
  }

  // 从子页面返回时带 ?beach=1 → 直接落在沙滩
  if (location.search.indexOf("beach=1") >= 0) {
    goToBeach(true);
  }

  if (enterBtn) enterBtn.addEventListener("click", function () { goToBeach(); });
  if (backBtn) backBtn.addEventListener("click", goToPanorama);

  if (scenePanorama) {
    scenePanorama.addEventListener("click", function (e) {
      if (e.target.closest(".cloud-nav-top") || e.target.closest(".enter-btn")) return;
      goToBeach();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && currentScene === "panorama") goToBeach();
    if (e.key === "Escape" && currentScene === "beach" && !document.querySelector(".modal.show")) goToPanorama();
  });

  /* ---------- 模态框控制 ---------- */
  var modalMap = { about: document.getElementById("modalAbout"), contact: document.getElementById("modalContact") };
  var currentModal = null;
  function openModal(name) {
    var modal = modalMap[name];
    if (!modal) return;
    closeModal();
    currentModal = name;
    modal.classList.add("show");
  }
  function closeModal() {
    if (!currentModal) return;
    var modal = modalMap[currentModal];
    if (modal) modal.classList.remove("show");
    currentModal = null;
  }

  document.querySelectorAll(".item[data-action]").forEach(function (item) {
    item.addEventListener("click", function (e) {
      var action = item.getAttribute("data-action");
      var base = item.getAttribute("data-tilt") || "0deg";
      if (action === "modal-about") { e.preventDefault(); openModal("about"); }
      else if (action === "modal-contact") { e.preventDefault(); openModal("contact"); }
      item.style.transform = "translateY(-6px) scale(0.94) rotate(" + base + ")";
      setTimeout(function () { item.style.transform = "translateY(0) rotate(" + base + ")"; }, 180);
    });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (item.getAttribute("data-action") === "modal-about") openModal("about");
        else if (item.getAttribute("data-action") === "modal-contact") openModal("contact");
      }
    });
  });

  document.querySelectorAll('.nav-chip[data-goto="about"]').forEach(function (chip) {
    chip.addEventListener("click", function (e) {
      e.preventDefault(); goToBeach();
      setTimeout(function () { openModal("about"); }, 780);
    });
  });
  document.querySelectorAll('.nav-chip[data-goto="contact"]').forEach(function (chip) {
    chip.addEventListener("click", function (e) {
      e.preventDefault(); goToBeach();
      setTimeout(function () { openModal("contact"); }, 780);
    });
  });

  document.querySelectorAll(".modal-close").forEach(function (btn) { btn.addEventListener("click", closeModal); });
  document.querySelectorAll(".modal-backdrop").forEach(function (bd) { bd.addEventListener("click", closeModal); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && currentModal) closeModal(); });

  /* ---------- 物件悬停：3D 倾斜跟随鼠标 ---------- */
  function bindItemTilt() {
    if (tiltBound) return;
    tiltBound = true;
    items.forEach(function (item) {
      var card = item.querySelector(".item-card");
      if (!card) return;
      item.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        var base = item.getAttribute("data-tilt") || "0deg";
        item.style.transform = "perspective(600px) rotateY(" + (px * 12).toFixed(1) + "deg) rotateX(" + (-py * 12).toFixed(1) + "deg) rotate(" + base + ") translateY(-8px)";
      });
      item.addEventListener("mouseleave", function () {
        var base = item.getAttribute("data-tilt") || "0deg";
        item.style.transform = "translateY(0) rotate(" + base + ")";
        hideHint();
      });
      // 悬停专属提示气泡
      var hint = item.getAttribute("data-hint");
      if (hint) {
        item.addEventListener("mouseenter", function () { showHint(hint); });
        item.addEventListener("focus", function () { showHint(hint); });
        item.addEventListener("blur", hideHint);
      }
    });
  }
  bindItemTilt();

  /* ---------- 悬停提示气泡 ---------- */
  var hintEl = document.getElementById("itemHint");
  function showHint(text) {
    if (!hintEl) return;
    hintEl.textContent = text;
    hintEl.classList.add("show");
  }
  function hideHint() {
    if (hintEl) hintEl.classList.remove("show");
  }

  /* ---------- 鼠标跟随柔光 ---------- */
  var glowEl = document.getElementById("cursorGlow");
  if (glowEl) {
    document.addEventListener("mousemove", function (e) {
      glowEl.style.left = e.clientX + "px";
      glowEl.style.top = e.clientY + "px";
    });
  }

  /* ---------- 鼠标视差（分层） ---------- */
  var parallaxEls = [
    { el: document.querySelector(".panorama-content"), k: -6 },
    { el: document.querySelector(".cover-polaroid"), k: 16 },
    { el: document.querySelector(".beach-mat"), k: 8 },
    { el: document.querySelector(".welcome-sign"), k: -10 }
  ].filter(function (o) { return o.el; });

  document.addEventListener("mousemove", function (e) {
    var nx = (e.clientX / window.innerWidth - 0.5) * 2;
    var ny = (e.clientY / window.innerHeight - 0.5) * 2;
    var bg = document.querySelector(".island-bg");
    if (bg) bg.style.translate = (nx * -10).toFixed(1) + "px " + (ny * -6).toFixed(1) + "px";
    parallaxEls.forEach(function (o) {
      if (currentScene === "beach" && o.el.classList.contains("panorama-content")) return;
      o.el.style.setProperty("--px", (nx * o.k).toFixed(1) + "px");
      o.el.style.setProperty("--py", (ny * o.k).toFixed(1) + "px");
    });
    if (hintEl) {
      hintEl.style.left = (e.clientX + 18) + "px";
      hintEl.style.top = (e.clientY - 14) + "px";
    }
  });

  /* ---------- 点击：涟漪光点 + 贝壳收集彩蛋 ---------- */
  var sparkSymbols = ["✦", "✧", "·", "✦"];
  function clickSpark(x, y, n) {
    for (var i = 0; i < (n || 7); i++) {
      var s = document.createElement("span");
      s.className = "click-spark";
      s.textContent = sparkSymbols[i % sparkSymbols.length];
      var angle = (i / (n || 7)) * Math.PI * 2 + Math.random() * 0.6;
      var dist = 28 + Math.random() * 46;
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.setProperty("--dx", (Math.cos(angle) * dist).toFixed(1) + "px");
      s.style.setProperty("--dy", (Math.sin(angle) * dist).toFixed(1) + "px");
      s.style.animationDelay = (i * 0.03) + "s";
      document.body.appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 760); })(s);
    }
  }
  function ripple(x, y) {
    var r = document.createElement("span");
    r.className = "click-ripple";
    r.style.left = x + "px"; r.style.top = y + "px";
    document.body.appendChild(r);
    setTimeout(function () { r.remove(); }, 900);
  }

  document.addEventListener("click", function (e) {
    var point = { x: e.clientX, y: e.clientY };
    // 贝壳/海星彩蛋：点击计数并散光
    var shell = e.target.closest(".beach-deco");
    if (shell && currentScene === "beach") {
      clickSpark(point.x, point.y, 10);
      var found = parseInt(document.getElementById("shellCount").getAttribute("data-count"), 10) || 0;
      found++;
      var badge = document.getElementById("shellCount");
      badge.setAttribute("data-count", found);
      badge.textContent = "拾到 " + found + " 枚海边小物 ✦";
      badge.classList.add("pop");
      setTimeout(function () { badge.classList.remove("pop"); }, 300);
      shell.classList.add("picked");
      setTimeout(function () { shell.classList.remove("picked"); }, 500);
      return;
    }
    if (e.target.closest(".item, .modal, .nav-chip, .enter-btn, .back-btn, .modal-close, a")) return;
    clickSpark(point.x, point.y, 6);
    if (currentScene === "beach") ripple(point.x, point.y);
  });

  /* ---------- 微光彩蛋 ---------- */
  var crabStyleAdded = false;
  function spawnGlimmer() {
    if (currentScene !== "beach") return;
    var g = document.createElement("div");
    g.textContent = "✦";
    g.style.cssText = "position:fixed;bottom:8%;font-size:18px;color:#c9a77c;opacity:.65;z-index:8;pointer-events:none;";
    if (!crabStyleAdded) {
      var s = document.createElement("style");
      s.textContent =
        "@keyframes glimmerA{0%{transform:translateX(0) translateY(0)}50%{transform:translateX(50vw) translateY(-14px)}100%{transform:translateX(110vw) translateY(0)}}" +
        "@keyframes glimmerB{0%{transform:scaleX(-1) translateX(0) translateY(0)}50%{transform:scaleX(-1) translateX(-50vw) translateY(10px)}100%{transform:scaleX(-1) translateX(-110vw) translateY(0)}}";
      document.head.appendChild(s);
      crabStyleAdded = true;
    }
    if (Math.random() > 0.5) { g.style.left = "-30px"; g.style.animation = "glimmerA 9s linear forwards"; }
    else { g.style.right = "-30px"; g.style.animation = "glimmerB 9s linear forwards"; }
    document.body.appendChild(g);
    setTimeout(function () { g.remove(); }, 9200);
  }
  (function scheduleGlimmer() {
    setTimeout(function () {
      if (currentScene === "beach") spawnGlimmer();
      scheduleGlimmer();
    }, 9000 + Math.random() * 9000);
  })();

  /* ---------- 闪光点缀 ---------- */
  var sparkles = document.getElementById("sparkles");
  if (sparkles) {
    var count = window.innerWidth < 700 ? 12 : 22;
    var html = "";
    for (var i = 0; i < count; i++) {
      html += '<span style="left:' + (Math.random() * 100).toFixed(1) + "%;top:" + (Math.random() * 100).toFixed(1) +
        "%;font-size:" + (8 + Math.random() * 9).toFixed(1) + "px;animation-delay:" + (Math.random() * 4).toFixed(1) + 's">✦</span>';
    }
    sparkles.innerHTML = html;
  }
})();
