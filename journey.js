(function () {
  "use strict";

  var currentChapter = 1;
  var totalChapters = 3;

  var chapters = document.querySelectorAll(".journey-chapter");
  var chapterItems = document.querySelectorAll(".chapter-item");
  var dots = document.querySelectorAll(".page-dot");
  var prevBtn = document.getElementById("prevChapter");
  var nextBtn = document.getElementById("nextChapter");
  var pageNumber = document.getElementById("pageNumber");

  var chapterNames = ["第 1 章", "第 2 章", "第 3 章"];

  function gotoChapter(n) {
    if (n < 1 || n > totalChapters) return;
    currentChapter = n;

    // 更新章节显示
    chapters.forEach(function (ch, i) {
      ch.classList.toggle("active", i === n - 1);
    });

    // 更新目录高亮
    chapterItems.forEach(function (item, i) {
      item.classList.toggle("active", i === n - 1);
    });

    // 更新页码点
    dots.forEach(function (dot, i) {
      dot.classList.toggle("active", i === n - 1);
    });

    // 更新页码
    if (pageNumber) {
      pageNumber.textContent = "— " + chapterNames[n - 1] + " —";
    }

    // 更新按钮状态
    if (prevBtn) prevBtn.disabled = n === 1;
    if (nextBtn) nextBtn.disabled = n === totalChapters;

    // 技能条动画
    if (n === 2) {
      setTimeout(function () {
        document.querySelectorAll(".skill-fill").forEach(function (bar) {
          var w = bar.style.width;
          bar.style.width = "0";
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              bar.style.width = w;
            });
          });
        });
      }, 300);
    }
  }

  // 按钮
  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      gotoChapter(currentChapter - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      gotoChapter(currentChapter + 1);
    });
  }

  // 目录点击
  chapterItems.forEach(function (item, i) {
    item.addEventListener("click", function () {
      gotoChapter(i + 1);
    });
  });

  // 页码点点击
  dots.forEach(function (dot, i) {
    dot.addEventListener("click", function () {
      gotoChapter(i + 1);
    });
  });

  // 键盘左右翻页
  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") gotoChapter(currentChapter - 1);
    if (e.key === "ArrowRight") gotoChapter(currentChapter + 1);
  });

  // 初始化
  gotoChapter(1);
})();
