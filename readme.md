# 刘源泉的海岛小屋 · Assignment 5

> 西北大学新媒体交互设计课程 · 个人网站设计与制作
>
> 在线网站：<https://lyq-123-lab.github.io/assignment5/>
>
> 本仓库包含可运行的个人网站、简历数据与课程要求的项目文档。网站为一人一题（站），主题为「海岛小屋」。

## 一、项目简介

「海岛小屋」把个人介绍、经历、相册、作品和联系方式组织成一次可探索的海岛漫游：观众先看到海岛全景，点击「踏上小岛」进入沙滩，再通过花、书、拍立得、姜饼人和信封五个物件进入不同板块。

- **花**：自我介绍，以信纸弹窗呈现。
- **书**：个人经历，以可翻页的书本呈现三段成长经历。
- **拍立得**：相册，支持分类筛选、图片放大、点赞和返回顶部。
- **姜饼人**：作品集，以滚动穿行方式展示四件代表作品，可打开详情和原作品链接。
- **信封**：联系我，展示邮箱与 GitHub，并支持复制邮箱。

视觉采用明亮海岛色、胶片颗粒、衬线标题与自然材质；交互强调探索感，但不用弹窗遮挡主要内容。

## 二、快速开始

网站为静态站点，无需安装依赖或执行构建。

```bash
git clone https://github.com/LYQ-123-lab/assignment5.git
cd assignment5
python -m http.server 8080
```

浏览器打开 <http://localhost:8080/>。也可以直接访问上面的 GitHub Pages 在线地址。

## 三、目录结构

```text
assignment5/
├── index.html                 # 首页：海岛全景、沙滩与介绍/联系弹窗
├── journey.html               # 二级页面：个人经历
├── album.html                 # 二级页面：相册
├── portfolio/
│   ├── index.html             # 二级页面：滚动作品集
│   ├── data.js                # 四件作品的数据与外部链接
│   ├── app.js                 # 滚动、粒子、作品详情、留言等交互
│   ├── styles.css
│   └── warm.css               # 作品集海岛暖色主题
├── assets/
│   ├── photo-1.png            # AI 生成的相册占位图
│   ├── photo-2.png
│   ├── photo-3.png
│   └── photo-4.png
├── other/
│   └── wave-alpha.png         # 作品集挥手人物（由视频逐帧抠图生成）
├── app.js                     # 首页交互
├── styles.css                 # 首页样式
├── texture.css                # 子页面统一质感补丁
├── album.js / album.css        # 相册逻辑与样式
├── journey.js / journey.css    # 经历页逻辑与样式
├── info.md                    # 简历原始信息与照片数据说明
├── readme.md                  # 项目说明书
├── plan.md                    # 项目计划
├── design.md                  # 设计规范
├── agent.md                   # Agent 行为准则
└── handoff.md                  # 交接说明
```

## 四、课程要求对照

| 老师要求 | 完成情况 |
|---|---|
| 个人简历 + 作品集 | 已完成；见「个人经历」「作品集」及 `info.md` |
| 4 次作业或 4 个代表作品（链接） | 已展示 4 个代表作品，均附原链接 |
| 项目文档 | 已提供 `readme.md`、`plan.md`、`design.md`、`agent.md`、`handoff.md` |
| 工具记录 | 见 `agent.md` 与 `handoff.md`，按实际使用情况记录 |
| GitHub Page / Cloudflare 部署 | 使用 GitHub Pages，见在线地址 |
| 交互 / 动效 | 见 `design.md` 交互清单 |
| 内容审核 / 合规 | 已做来源、隐私与版权检查；人工终审状态见 `handoff.md` |
| 17～18 周课堂汇报展示 | 本文档、设计规范与在线站点可用于汇报 |

## 五、代表作品

1. [傲慢与偏见 · 名著讲解视频](https://lyq-123-lab.github.io/pride-and-prejudice-video/)
2. [沉默的螺旋 · 意见气候交互实验室](https://lyq-123-lab.github.io/assignment3-spiral/)
3. [光影手记 · 观影博客](https://lyq-123-lab.github.io/blog-astro/)
4. [喜鹊谋杀案 · 传播分析演示](https://lyq-123-lab.github.io/magpie-murders-slides/)

作品数据集中在 `portfolio/data.js`，后续替换标题、介绍、封面或链接时修改该文件即可。

## 六、数据与版权说明

- `info.md` 是网站简历内容的唯一数据来源；姓名、邮箱、经历与作品链接以其中记录为准。
- 当前相册的 4 张图片为 **AI 生成的氛围占位图**，不是刘源泉本人的真实照片。正式提交前建议替换为本人照片；替换时同步更新 `info.md` 的图片来源说明。
- 挥手人物由真实挥手视频逐帧去除背景后合成，仅用于个人主页展示。
- 四件作品的封面与外链来自作者此前发布的公开项目；作品著作权归原作者所有。
- 页面不收集访客身份信息，也没有后端数据库。作品集留言仅保存在当前浏览器 `localStorage`，不会上传或跨设备同步。
- 字体使用系统字体回退，不下载第三方字体；运行时通过 CDN 加载 Three.js。

## 七、兼容性与已知限制

- 推荐使用最新版 Chrome、Edge、Firefox 或 Safari。
- 手机端提供触控滑动、纵向布局与简化动效；桌面端的完整悬停倾斜体验在触屏上不可用。
- 相册点赞为当前页面内的演示状态；作品集留言为浏览器本地存储，不是共享留言板。
- 网站需要联网加载 Three.js 和外部作品封面。外部作品仓库的可用性不由本仓库控制。
- 相册占位图、真实个人照片与最终成绩尚未人工验收，提交前请按 `handoff.md` 的清单复核。

## 八、相关文档

- [项目计划](plan.md)
- [设计规范](design.md)
- [Agent 行为准则](agent.md)
- [交接说明](handoff.md)
- [简历信息与数据来源](info.md)
