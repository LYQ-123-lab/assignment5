(function () {
  "use strict";

  var works = window.WORKS || [];
  var layers = Array.prototype.slice.call(document.querySelectorAll(".layer"));
  var total = layers.length;
  var tunnel = document.getElementById("tunnel");
  var starfield = document.getElementById("starfield");
  var particleStream = document.getElementById("particleStream");
  var scrollCue = document.getElementById("scrollCue");
  var progressFill = document.getElementById("progressFill");
  var progressLabel = document.getElementById("progressLabel");
  var dotsWrap = document.getElementById("dots");
  var guestbookDoor = document.getElementById("guestbookDoor");
  var guestbookModal = document.getElementById("guestbookModal");
  var modalClose = document.getElementById("modalClose");
  var doorStars = document.getElementById("doorStars");
  var workModal = document.getElementById("workModal");
  var workModalClose = document.getElementById("workModalClose");
  var wmBack = document.getElementById("wmBack");

  var SPACING = 1400;          // 每层之间的 Z 距离（加大=穿梭感更强）
  var current = 0;             // 当前层位置（浮点）
  var target = 0;              // 目标层位置
  var easing = 0.075;          // 缓动系数（加大=穿行更利落）
  var mouseX = 0, mouseY = 0;  // 鼠标位置

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function escapeHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ---------- 作品卡片 ---------- */
  function renderWorks() {
    var box = document.getElementById("workList");
    if (!box) return;
    box.innerHTML = works.map(function (w, idx) {
      var cover = w.cover
        ? '<img src="' + escapeHtml(w.cover) + '" alt="' + escapeHtml(w.title) + '" loading="lazy" onerror="this.style.display=\'none\'">'
        : '<div class="cover-fallback">✦</div>';
      var tags = (w.tags || []).map(function (t) { return "<span>" + escapeHtml(t) + "</span>"; }).join("");
      return '<article class="work-card" data-work-id="' + escapeHtml(w.id) + '" data-link="' + escapeHtml(w.link) + '" data-index="' + idx + '" role="button" tabindex="0" aria-label="查看作品：' + escapeHtml(w.title) + '">' +
        '<div class="work-cover">' + cover + '<span class="work-no">' + escapeHtml(w.no) + "</span></div>" +
        '<div class="work-body"><span class="work-cat">' + escapeHtml(w.category) + "</span>" +
        "<h3>" + escapeHtml(w.title) + "</h3>" +
        '<p class="work-sub">' + escapeHtml(w.subtitle) + "</p>" +
        '<p class="work-desc">' + escapeHtml(w.desc) + "</p>" +
        '<div class="work-tags">' + tags + "</div>" +
        '<span class="work-link">打开作品 →</span>' +
        "</div></article>";
    }).join("");
  }

  // 作品卡片悬停：切换走廊场景色
  // 作品卡片点击：跳转到作品链接
  function bindWorkCardHover() {
    var cards = document.querySelectorAll(".work-card");
    cards.forEach(function (card) {
      card.addEventListener("mouseenter", function () {
        var id = card.getAttribute("data-work-id");
        if (tunnel && id) {
          tunnel.className = "tunnel scene-" + id;
        }
      });
      card.addEventListener("mouseleave", function () {
        if (tunnel) {
          tunnel.className = "tunnel";
        }
      });
      // 整张卡片可点击
      card.addEventListener("click", function (e) {
        var url = card.getAttribute("data-link");
        if (url) {
          window.open(url, "_blank");
        }
      });
    });
  }

  /* ---------- 作品详情弹窗 ---------- */
  function openWorkDetail(id) {
    var work = works.find(function (w) { return w.id === id; });
    if (!work || !workModal) return;
    var coverBox = document.getElementById("wmCover");
    if (coverBox) {
      coverBox.innerHTML = work.cover
        ? '<img src="' + escapeHtml(work.cover) + '" alt="' + escapeHtml(work.title) + '">'
        : '<div class="wm-cover-fallback">✦</div>';
    }
    var cat = document.getElementById("wmCat"); if (cat) cat.textContent = work.category;
    var title = document.getElementById("wmTitle"); if (title) title.textContent = work.title;
    var sub = document.getElementById("wmSub"); if (sub) sub.textContent = work.subtitle;
    var desc = document.getElementById("wmDesc"); if (desc) desc.textContent = work.desc;
    var tags = document.getElementById("wmTags");
    if (tags) tags.innerHTML = (work.tags || []).map(function (t) { return "<span>" + escapeHtml(t) + "</span>"; }).join("");
    var open = document.getElementById("wmOpen"); if (open) open.href = work.link;
    workModal.classList.add("show");
    spawnBurstParticles(window.innerWidth / 2, window.innerHeight / 2, 14);
  }

  function closeWorkDetail() {
    if (!workModal) return;
    workModal.classList.remove("show");
    // 关键：关闭后回到作品展示层（第 2 层），而不是首页
    target = 2;
  }

  if (workModal) {
    var cardsBox = document.getElementById("workList");
    if (cardsBox) {
      cardsBox.addEventListener("click", function (event) {
        var card = event.target.closest(".work-card");
        if (!card) return;
        openWorkDetail(card.getAttribute("data-work-id"));
      });
      cardsBox.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        var card = event.target.closest(".work-card");
        if (!card) return;
        event.preventDefault();
        openWorkDetail(card.getAttribute("data-work-id"));
      });
    }
    if (workModalClose) workModalClose.addEventListener("click", closeWorkDetail);
    if (wmBack) wmBack.addEventListener("click", closeWorkDetail);
    workModal.addEventListener("click", function (e) {
      if (e.target === workModal) closeWorkDetail();
    });
  }

  /* ---------- 飞行粒子流（增强空间感） ---------- */
  function makeParticles() {
    // 飞行光点已按用户要求关闭，避免遮挡视线
    if (particleStream) particleStream.innerHTML = "";
    return;
    if (!particleStream) return;
    var count = window.innerWidth < 700 ? 18 : 36;
    var html = "";
    for (var i = 0; i < count; i++) {
      var angle = (Math.random() * 360).toFixed(1);
      var radius = (Math.random() * 40 + 10).toFixed(1);
      var dur = (2.5 + Math.random() * 4).toFixed(2);
      var delay = (Math.random() * 6).toFixed(2);
      var size = (1.5 + Math.random() * 2).toFixed(1);
      var x = Math.cos(angle * Math.PI / 180) * radius;
      var y = Math.sin(angle * Math.PI / 180) * radius;
      html += '<span class="particle" style="' +
        '--px: ' + x.toFixed(1) + 'vmax;' +
        '--py: ' + y.toFixed(1) + 'vmax;' +
        'width: ' + size + 'px; height: ' + size + 'px;' +
        'animation-duration: ' + dur + 's;' +
        'animation-delay: -' + delay + 's;' +
        'transform: translate(calc(-50% + ' + x.toFixed(1) + 'vmax), calc(-50% + ' + y.toFixed(1) + 'vmax)) translateZ(-800px);' +
        '"></span>';
    }
    particleStream.innerHTML = html;
  }

  /* ---------- 互动星星 ---------- */
  var stars = [];

  function makeStars() {
    if (!starfield) return;
    var count = window.innerWidth < 700 ? 30 : 60;
    var symbols = ["✦", "✧", "✦", "·", "✧", "✦"];
    var html = "";
    stars = [];
    for (var i = 0; i < count; i++) {
      // 星星只分布在屏幕四周，避开中间阅读区，防止干扰视线
      var left = (Math.random() * 100).toFixed(2);
      var edge = Math.random();
      var top;
      if (edge < 0.5) {
        top = (Math.random() * 22).toFixed(2);          // 上方 0-22%
      } else {
        top = (78 + Math.random() * 22).toFixed(2);     // 下方 78-100%
      }
      // 左右两侧中部也可以放少量
      if (edge >= 0.5 && edge < 0.65 && Math.random() > 0.5) {
        left = (Math.random() * 14).toFixed(2);
        top = (25 + Math.random() * 50).toFixed(2);
      }
      var size = (8 + Math.random() * 16).toFixed(1);
      var delay = (Math.random() * 5).toFixed(2);
      var dur = (2.5 + Math.random() * 3.5).toFixed(2);
      var sym = symbols[Math.floor(Math.random() * symbols.length)];
      html += '<span class="star" data-star style="left:' + left + "%;top:" + top +
        "%;font-size:" + size + "px;animation:twinkle " + dur + "s ease-in-out " + delay + 's infinite">' + sym + "</span>";
    }
    starfield.innerHTML = html;
    // 缓存星星元素和位置
    var els = starfield.querySelectorAll("[data-star]");
    els.forEach(function (el) {
      stars.push({ el: el, x: 0, y: 0 });
    });
    updateStarPositions();
  }

  function updateStarPositions() {
    stars.forEach(function (s) {
      var rect = s.el.getBoundingClientRect();
      s.x = rect.left + rect.width / 2;
      s.y = rect.top + rect.height / 2;
    });
  }

  // 鼠标移动：附近星星被"磁吸"过来并放大，同时背景做视差
  document.addEventListener("mousemove", function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    var nx = (mouseX / window.innerWidth - 0.5) * 2;   // -1 ~ 1
    var ny = (mouseY / window.innerHeight - 0.5) * 2;

    // 视差：人物、文字、走廊反向轻微移动
    var figure = document.querySelector(".enter-figure");
    var copy = document.querySelector(".enter-copy");
    if (figure) figure.style.translate = (nx * -14).toFixed(1) + "px " + (ny * -10).toFixed(1) + "px";
    if (copy) copy.style.translate = (nx * 8).toFixed(1) + "px " + (ny * 6).toFixed(1) + "px";
    if (tunnel) tunnel.style.translate = (nx * -8).toFixed(1) + "px " + (ny * -6).toFixed(1) + "px";

    if (!stars.length) return;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!s.x) continue;
      var dx = s.x - mouseX;
      var dy = s.y - mouseY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 130) {
        s.el.classList.add("near-mouse");
        // 磁吸：向鼠标方向偏移一点
        var pull = (1 - dist / 130) * 26;
        var px = -dx / (dist || 1) * pull;
        var py = -dy / (dist || 1) * pull;
        s.el.style.setProperty("--magx", px.toFixed(1) + "px");
        s.el.style.setProperty("--magy", py.toFixed(1) + "px");
      } else {
        s.el.classList.remove("near-mouse");
        s.el.style.setProperty("--magx", "0px");
        s.el.style.setProperty("--magy", "0px");
      }
    }
  });

  // 点击星星：爆开+粒子四散+重生
  if (starfield) {
    starfield.addEventListener("click", function (event) {
      var star = event.target.closest("[data-star]");
      if (!star) return;
      var rect = star.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      // 爆开动画（先清磁吸）
      star.classList.remove("near-mouse");
      star.style.setProperty("--magx", "0px");
      star.style.setProperty("--magy", "0px");
      star.classList.remove("burst");
      void star.offsetWidth;
      star.classList.add("burst");
      // 发射粒子
      spawnBurstParticles(cx, cy, 10);
      var el = star;
      setTimeout(function () {
        if (!el.parentNode) return;
        el.classList.remove("burst");
        el.style.left = (Math.random() * 100).toFixed(2) + "%";
        el.style.top = (Math.random() * 100).toFixed(2) + "%";
        updateStarPositions();
      }, 720);
    });
  }

  // 生成爆开粒子
  function spawnBurstParticles(x, y, count) {
    for (var i = 0; i < count; i++) {
      var p = document.createElement("div");
      p.className = "burst-particle";
      var angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      var dist = 40 + Math.random() * 60;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist;
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.setProperty("--dx", dx + "px");
      p.style.setProperty("--dy", dy + "px");
      document.body.appendChild(p);
      (function (el) {
        setTimeout(function () { el.remove(); }, 800);
      })(p);
    }
  }

  // 星星动画 keyframes（JS 注入，保证 CSS 简洁）
  var style = document.createElement("style");
  style.textContent = "@keyframes twinkle{0%,100%{opacity:.18;transform:scale(.8) rotate(0)}50%{opacity:1;transform:scale(1.3) rotate(40deg)}}";
  document.head.appendChild(style);

  /* ---------- 章节导航 ---------- */
  function buildDots() {
    if (!dotsWrap) return;
    var names = ["入口", "你好", "作品", "未完", "留言"];
    dotsWrap.innerHTML = layers.map(function (_, i) {
      return '<button type="button" class="dot' + (i === 0 ? " active" : "") +
        '" data-index="' + i + '" data-label="' + names[i] + '" aria-label="前往' + (names[i] || ("第" + (i + 1) + "章")) + '"></button>';
    }).join("");
  }

  function setActive(i) {
    if (dotsWrap) {
      Array.prototype.forEach.call(dotsWrap.children, function (d, idx) {
        d.classList.toggle("active", idx === i);
      });
    }
    if (progressFill) progressFill.style.height = (total > 1 ? (i / (total - 1)) * 100 : 0) + "%";
    if (progressLabel) progressLabel.textContent = String(i).padStart(2, "0") + " / " + String(total - 1).padStart(2, "0");
    // 给当前层加 active 类（触发入场动画）
    layers.forEach(function (layer, idx) {
      layer.classList.toggle("active", idx === i);
    });
    // 走廊背景恢复默认（离开作品层时）
    if (tunnel && i !== 2) {
      tunnel.className = "tunnel";
    }
  }

  if (dotsWrap) {
    dotsWrap.addEventListener("click", function (event) {
      var dot = event.target.closest(".dot");
      if (!dot) return;
      target = parseInt(dot.getAttribute("data-index"), 10) || 0;
    });
  }

  /* ---------- 渲染 3D 纵深 ---------- */
  function render() {
    current += (target - current) * easing;
    if (Math.abs(target - current) < 0.0005) current = target;

    layers.forEach(function (layer, i) {
      // 相对镜头的位置：负数=在镜头前方深处，正数=已经穿过镜头
      var d = current - i;
      var z = d * SPACING;
      // 透明度：远处渐显，穿过后渐隐
      var opacity = 1;
      if (d < -1.25) opacity = 0;
      else if (d < -0.3) opacity = (d + 1.25) / 0.95;
      else if (d > 0.6) opacity = Math.max(0, 1 - (d - 0.6) / 0.5);
      else opacity = 1;

      layer.style.transform = "translateZ(" + z.toFixed(1) + "px)";
      layer.style.opacity = opacity.toFixed(3);
      layer.style.pointerEvents = (Math.abs(d) < 0.5 && opacity > 0.6) ? "auto" : "none";
    });

    // 走廊环随进度推进（视差效果）
    var rings = document.querySelectorAll(".tunnel-ring");
    Array.prototype.forEach.call(rings, function (ring, idx) {
      var base = -1600 + idx * 340;
      var shift = (current * SPACING * 0.3) % 340;
      ring.style.transform = "translateZ(" + (base + shift).toFixed(1) + "px)";
    });

    if (scrollCue) scrollCue.classList.toggle("hidden", current > 0.3);
    setActive(Math.round(current));

    requestAnimationFrame(render);
  }

  /* ---------- 输入：滚轮 / 触摸 / 键盘 ---------- */
  var wheelLock = false;
  window.addEventListener("wheel", function (event) {
    event.preventDefault();
    if (wheelLock) return;
    if (workModal && workModal.classList.contains("show")) return;
    if (guestbookModal && guestbookModal.classList.contains("show")) return;
    var delta = event.deltaY;
    if (Math.abs(delta) < 2) return;
    target = clamp(target + (delta > 0 ? 1 : -1), 0, total - 1);
    wheelLock = true;
    setTimeout(function () { wheelLock = false; }, 320); // 穿行更利落
  }, { passive: false });

  var touchStartY = 0;
  window.addEventListener("touchstart", function (event) {
    touchStartY = event.touches[0].clientY;
  }, { passive: true });
  window.addEventListener("touchend", function (event) {
    var dy = touchStartY - event.changedTouches[0].clientY;
    if (Math.abs(dy) < 50) return;
    target = clamp(target + (dy > 0 ? 1 : -1), 0, total - 1);
  }, { passive: true });

  window.addEventListener("keydown", function (event) {
    // 模态框/作品详情打开时不响应滚动键
    if (guestbookModal && guestbookModal.classList.contains("show")) return;
    if (workModal && workModal.classList.contains("show")) return;
    if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      target = clamp(target + 1, 0, total - 1);
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      target = clamp(target - 1, 0, total - 1);
    }
  });

  /* ---------- 留言门交互 ---------- */
  // 生成门上的星星
  function makeDoorStars() {
    if (!doorStars) return;
    var html = "";
    var count = 8;
    for (var i = 0; i < count; i++) {
      var left = (10 + Math.random() * 80).toFixed(1);
      var top = (10 + Math.random() * 80).toFixed(1);
      var delay = (Math.random() * 4).toFixed(2);
      var dur = (3 + Math.random() * 3).toFixed(2);
      var size = (10 + Math.random() * 8).toFixed(1);
      var sym = Math.random() > 0.5 ? "✦" : "✧";
      html += '<span style="left:' + left + '%;top:' + top + '%;font-size:' + size +
        'px;animation-delay:' + delay + 's;animation-duration:' + dur + 's">' + sym + '</span>';
    }
    doorStars.innerHTML = html;
  }

  function openGuestbook() {
    if (!guestbookModal) return;
    // 先放一波星星粒子
    var doorRect = guestbookDoor.getBoundingClientRect();
    var cx = doorRect.left + doorRect.width / 2;
    var cy = doorRect.top + doorRect.height / 2;
    spawnBurstParticles(cx, cy, 16);
    // 延迟一点打开模态
    setTimeout(function () {
      guestbookModal.classList.add("show");
      // 再放一波更大的
      spawnBurstParticles(window.innerWidth / 2, window.innerHeight / 2, 20);
    }, 200);
  }

  function closeGuestbook() {
    if (!guestbookModal) return;
    guestbookModal.classList.remove("show");
  }

  if (guestbookDoor) {
    guestbookDoor.addEventListener("click", openGuestbook);
    guestbookDoor.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGuestbook();
      }
    });
  }
  if (modalClose) {
    modalClose.addEventListener("click", closeGuestbook);
  }
  if (guestbookModal) {
    guestbookModal.addEventListener("click", function (e) {
      if (e.target === guestbookModal) closeGuestbook();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && guestbookModal && guestbookModal.classList.contains("show")) {
      closeGuestbook();
    } else if (e.key === "Escape" && workModal && workModal.classList.contains("show")) {
      closeWorkDetail();
    }
  });

  /* ---------- 留言墙 ---------- */
  var KEY = "liu-sparkle-notes";
  function loadNotes() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveNotes(arr) {
    try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) {}
  }
  function renderNotes() {
    var box = document.getElementById("notes");
    if (!box) return;
    var arr = loadNotes();
    var count = document.getElementById("noteCount");
    if (count) count.textContent = arr.length + " 张便签";
    if (!arr.length) {
      box.innerHTML = '<p class="note-empty">还没有便签。写下第一句话，贴上去吧 ✦</p>';
      return;
    }
    var angles = [-2, 1.5, -1, 2, -1.5, 1, -0.5];
    box.innerHTML = arr.slice().reverse().map(function (n, i) {
      return '<div class="note" style="transform:rotate(' + angles[i % angles.length] + 'deg)">' +
        '<p class="note-name">' + escapeHtml(n.name) + "</p>" +
        '<p class="note-text">' + escapeHtml(n.message) + "</p>" +
        '<span class="note-time">' + escapeHtml(n.time || "") + "</span></div>";
    }).join("");
  }

  var form = document.getElementById("noteForm");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var nameEl = document.getElementById("visitorName");
      var msgEl = document.getElementById("visitorMessage");
      var name = (nameEl && nameEl.value.trim()) || "匿名访客";
      var msg = msgEl && msgEl.value.trim();
      if (!msg) { if (msgEl) msgEl.focus(); return; }
      var arr = loadNotes();
      var now = new Date();
      arr.push({
        name: name,
        message: msg,
        time: now.getFullYear() + "." + String(now.getMonth() + 1).padStart(2, "0") + "." + String(now.getDate()).padStart(2, "0")
      });
      saveNotes(arr);
      form.reset();
      var counter = document.getElementById("counter");
      if (counter) counter.textContent = "0 / 200";
      renderNotes();
      // 提交成功：闪星星特效
      var btn = form.querySelector(".submit-btn");
      if (btn) {
        var rect = btn.getBoundingClientRect();
        spawnSubmitSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    });
  }

  function spawnSubmitSparkles(x, y) {
    var symbols = ["✦", "✧", "★", "✦", "✧"];
    for (var i = 0; i < 8; i++) {
      var s = document.createElement("span");
      s.className = "submit-sparkle";
      s.textContent = symbols[i % symbols.length];
      var offsetX = (Math.random() - 0.5) * 120;
      var offsetY = -40 - Math.random() * 80;
      s.style.left = (x + offsetX) + "px";
      s.style.top = (y + offsetY) + "px";
      s.style.animationDelay = (i * 0.05) + "s";
      s.style.fontSize = (14 + Math.random() * 12) + "px";
      document.body.appendChild(s);
      (function (el) {
        setTimeout(function () { el.remove(); }, 1000);
      })(s);
    }
  }

  var msgInput = document.getElementById("visitorMessage");
  if (msgInput) {
    msgInput.addEventListener("input", function () {
      var counter = document.getElementById("counter");
      if (counter) counter.textContent = msgInput.value.length + " / 200";
    });
  }

  /* ---------- 全站交互增强 ---------- */
  function enhanceInteractions() {
    // 1) 点击空白处撒星星（避开按钮/卡片/输入框）
    document.addEventListener("click", function (event) {
      if (workModal && workModal.classList.contains("show")) return;
      if (guestbookModal && guestbookModal.classList.contains("show")) return;
      if (event.target.closest("button, a, input, textarea, .work-card, .guestbook-door, [data-star], .dot")) return;
      spawnBurstParticles(event.clientX, event.clientY, 8);
    });

    // 2) 作品卡片 3D 倾斜跟随鼠标
    var cards = document.querySelectorAll(".work-card");
    cards.forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = "perspective(700px) rotateY(" + (px * 10).toFixed(1) + "deg) rotateX(" + (-py * 10).toFixed(1) + "deg) translateY(-6px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });

    // 3) 爱好标签点击撒星星
    var hobbies = document.querySelectorAll(".hobbies span");
    hobbies.forEach(function (tag) {
      tag.style.cursor = "pointer";
      tag.addEventListener("click", function (e) {
        var rect = tag.getBoundingClientRect();
        spawnBurstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
        tag.classList.toggle("liked");
      });
    });

    // 4) 未完待续层：点击撒一把星星
    var moreInner = document.querySelector(".layer-more .layer-inner");
    if (moreInner) {
      moreInner.style.cursor = "pointer";
      moreInner.addEventListener("click", function (e) {
        if (e.target.closest("button, a")) return;
        for (var i = 0; i < 3; i++) {
          (function (n) {
            setTimeout(function () {
              spawnBurstParticles(
                window.innerWidth * (0.3 + Math.random() * 0.4),
                window.innerHeight * (0.35 + Math.random() * 0.3),
                12
              );
            }, n * 120);
          })(i);
        }
      });
    }

    // 5) 章节圆点悬停提示（用 title 属性，简单可靠）
    if (dotsWrap) {
      Array.prototype.forEach.call(dotsWrap.children, function (dot) {
        dot.title = dot.getAttribute("data-label") || "";
      });
    }
  }

  /* ---------- 初始化 ---------- */
  renderWorks();
  bindWorkCardHover();
  enhanceInteractions();
  makeStars();
  makeParticles();
  makeDoorStars();
  buildDots();
  renderNotes();
  setActive(0);
  requestAnimationFrame(render);

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      makeStars();
      makeParticles();
    }, 300);
  });

  // 窗口加载后更新星星位置
  window.addEventListener("load", function () {
    setTimeout(updateStarPositions, 500);
  });
})();
