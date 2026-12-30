(function () {
  "use strict";

  var photos = [
    { id: 1, img: "assets/photo-1.png", emoji: "☕", category: "daily", caption: "海边咖啡配小雏菊，下午慢慢过 ☕", date: "2025年10月15日", likes: 256, tags: ["#咖啡", "#日常", "#海边"], bg: "linear-gradient(135deg, #FF9A8B 0%, #FF6B6B 30%, #FFE66D 70%, #FFD93D 100%)" },
    { id: 2, img: "assets/photo-2.png", emoji: "🌊", category: "seaside", caption: "安静的沙滩，海浪一阵一阵拍过来 🐚", date: "2025年10月15日", likes: 189, tags: ["#海", "#沙滩", "#治愈"], bg: "linear-gradient(180deg, #A8D8EA 0%, #5FB4D4 50%, #3D93B8 100%)" },
    { id: 3, img: "assets/photo-3.png", emoji: "🌸", category: "flower", caption: "野餐垫、花束和一本书，刚刚好 🌼", date: "2025年3月22日", likes: 312, tags: ["#花", "#野餐", "#春天"], bg: "linear-gradient(135deg, #FFD6D4 0%, #FFAAA5 50%, #C7B8EA 100%)" },
    { id: 4, img: "assets/photo-4.png", emoji: "🌅", category: "sky", caption: "追着日落，橘子味的天空 ⛵", date: "2025年11月3日", likes: 145, tags: ["#日落", "#海边", "#天空"], bg: "linear-gradient(135deg, #FFE8CC 0%, #D4A574 60%, #C49A6C 100%)" },
    { id: 5, emoji: "🌴", category: "seaside", caption: "椰子树在风里摇啊摇 🌊", date: "2025年10月16日", likes: 201, tags: ["#椰子树", "#海岛"], bg: "linear-gradient(180deg, #A8E6CF 0%, #A8D8EA 50%, #FFE8CC 100%)" },
    { id: 6, emoji: "🎨", category: "daily", caption: "偶遇一面涂鸦墙，太好看了吧", date: "2025年9月28日", likes: 167, tags: ["#涂鸦", "#街拍"], bg: "linear-gradient(135deg, #FFAAA5 0%, #FFD3B6 40%, #A8E6CF 100%)" },
    { id: 7, emoji: "📚", category: "daily", caption: "今天也在认真看书 📖", date: "2025年11月20日", likes: 98, tags: ["#读书", "#学习"], bg: "linear-gradient(135deg, #E0D4F5 0%, #FFD6D4 100%)" },
    { id: 8, emoji: "🍜", category: "food", caption: "一碗热腾腾的面，幸福感爆棚", date: "2025年10月8日", likes: 234, tags: ["#美食", "#面", "#好吃"], bg: "linear-gradient(135deg, #FFE8D1 0%, #FFAAA5 60%, #FF8B94 100%)" },
    { id: 9, emoji: "🌙", category: "sky", caption: "今晚的月亮特别亮，还有星星作伴", date: "2025年12月1日", likes: 278, tags: ["#月亮", "#夜晚", "#星空"], bg: "linear-gradient(180deg, #2C3E50 0%, #4A5568 40%, #6B7AA1 70%, #C7B8EA 100%)" },
    { id: 10, emoji: "🌈", category: "sky", caption: "雨后的彩虹，幸运值 +100", date: "2025年8月14日", likes: 456, tags: ["#彩虹", "#幸运", "#雨后"], bg: "linear-gradient(180deg, #FFAAA5 0%, #FFD3B6 25%, #FFEAA7 45%, #A8E6CF 65%, #A8D8EA 85%, #C7B8EA 100%)" },
    { id: 11, emoji: "🐚", category: "seaside", caption: "今天捡到的贝壳，花纹好好看", date: "2025年10月17日", likes: 156, tags: ["#贝壳", "#海边", "#收集"], bg: "linear-gradient(135deg, #FFF5E1 0%, #FFD6D4 50%, #FFAAA5 100%)" },
    { id: 12, emoji: "🎵", category: "daily", caption: "最近单曲循环的歌，太好听了 🎧", date: "2025年11月10日", likes: 134, tags: ["#音乐", "#日常"], bg: "linear-gradient(135deg, #D4F1E4 0%, #A8D8EA 50%, #C7B8EA 100%)" }
  ];

  function escapeHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  var currentFilter = "all";
  var currentPhotoIdx = 0;
  var filteredPhotos = photos.slice();

  var grid = document.getElementById("albumGrid");
  var filters = document.getElementById("albumFilters");
  var viewer = document.getElementById("photoViewer");
  var viewerPhotoInner = document.getElementById("viewerPhotoInner");
  var viewerCaption = document.getElementById("viewerCaption");
  var viewerDate = document.getElementById("viewerDate");
  var viewerTags = document.getElementById("viewerTags");
  var viewerLikes = document.getElementById("viewerLikes");
  var backToTop = document.getElementById("backToTop");

  /* ---------- 渲染相册 ---------- */
  function renderAlbum() {
    grid.innerHTML = filteredPhotos.map(function (p, i) {
      var visual = p.img
        ? '<img src="' + p.img + '" alt="' + escapeHtml(p.caption) + '" loading="lazy">'
        : p.emoji;
      return '<div class="photo-item" data-id="' + p.id + '" data-idx="' + i + '" style="--delay:' + (i * 0.05) + 's">' +
        '<div class="photo-visual" style="background:' + p.bg + ';">' + visual + "</div>" +
        '<div class="photo-overlay">' +
        "<span>♡ " + p.likes + "</span>" +
        "<span>💬 " + Math.floor(p.likes / 5) + "</span>" +
        "</div></div>";
    }).join("");

    // 入场动画
    var items = grid.querySelectorAll(".photo-item");
    items.forEach(function (item, i) {
      item.style.opacity = "0";
      item.style.transform = "translateY(20px)";
      setTimeout(function () {
        item.style.transition = "all 0.5s ease";
        item.style.opacity = "1";
        item.style.transform = "translateY(0)";
      }, i * 60);
    });

    // 点击打开查看器
    items.forEach(function (item) {
      item.addEventListener("click", function () {
        var idx = parseInt(item.getAttribute("data-idx"), 10);
        openViewer(idx);
      });
    });
  }

  /* ---------- 筛选 ---------- */
  function filterPhotos(category) {
    currentFilter = category;

    // 更新按钮状态
    filters.querySelectorAll(".filter-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-filter") === category);
    });

    // 更新数据
    if (category === "all") {
      filteredPhotos = photos.slice();
    } else {
      filteredPhotos = photos.filter(function (p) { return p.category === category; });
    }

    renderAlbum();
  }

  if (filters) {
    filters.querySelectorAll(".filter-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterPhotos(btn.getAttribute("data-filter"));
      });
    });
  }

  /* ---------- 查看器 ---------- */
  function openViewer(idx) {
    currentPhotoIdx = idx;
    updateViewer();
    viewer.classList.add("show");
    document.body.style.overflow = "hidden";
  }

  function closeViewer() {
    viewer.classList.remove("show");
    document.body.style.overflow = "";
  }

  function updateViewer() {
    var p = filteredPhotos[currentPhotoIdx];
    if (!p) return;
    viewerPhotoInner.style.background = p.bg;
    viewerPhotoInner.style.fontSize = "120px";
    if (p.img) {
      viewerPhotoInner.innerHTML = '<img src="' + p.img + '" alt="' + escapeHtml(p.caption) + '">';
    } else {
      viewerPhotoInner.textContent = p.emoji;
    }
    viewerCaption.textContent = p.caption;
    viewerDate.textContent = p.date;
    viewerLikes.textContent = p.likes;

    viewerTags.innerHTML = p.tags.map(function (t) {
      return "<span>" + t + "</span>";
    }).join(" ");
  }

  if (viewer) {
    viewer.querySelector(".viewer-close").addEventListener("click", closeViewer);
    viewer.addEventListener("click", function (e) {
      if (e.target === viewer) closeViewer();
    });
    viewer.querySelector(".viewer-prev").addEventListener("click", function (e) {
      e.stopPropagation();
      currentPhotoIdx = (currentPhotoIdx - 1 + filteredPhotos.length) % filteredPhotos.length;
      updateViewer();
    });
    viewer.querySelector(".viewer-next").addEventListener("click", function (e) {
      e.stopPropagation();
      currentPhotoIdx = (currentPhotoIdx + 1) % filteredPhotos.length;
      updateViewer();
    });

    // 点赞
    var likeBtn = viewer.querySelector(".action-btn");
    if (likeBtn) {
      likeBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        likeBtn.classList.toggle("liked");
        var p = filteredPhotos[currentPhotoIdx];
        if (likeBtn.classList.contains("liked")) {
          viewerLikes.textContent = p.likes + 1;
          likeBtn.querySelector(".action-icon").textContent = "♥";
        } else {
          viewerLikes.textContent = p.likes;
          likeBtn.querySelector(".action-icon").textContent = "♡";
        }
      });
    }
  }

  // ESC 关闭
  document.addEventListener("keydown", function (e) {
    if (!viewer || !viewer.classList.contains("show")) return;
    if (e.key === "Escape") closeViewer();
    if (e.key === "ArrowLeft") {
      currentPhotoIdx = (currentPhotoIdx - 1 + filteredPhotos.length) % filteredPhotos.length;
      updateViewer();
    }
    if (e.key === "ArrowRight") {
      currentPhotoIdx = (currentPhotoIdx + 1) % filteredPhotos.length;
      updateViewer();
    }
  });

  /* ---------- 返回顶部 ---------- */
  window.addEventListener("scroll", function () {
    if (!backToTop) return;
    if (window.scrollY > 400) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }
  });

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 初始化 ---------- */
  renderAlbum();
})();
