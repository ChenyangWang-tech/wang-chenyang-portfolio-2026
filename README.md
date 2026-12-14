# 王晨阳 · Portfolio 2026

交互设计、AI 产品与营销设计作品集。

网站：https://ChenyangWang-tech.github.io/wang-chenyang-portfolio-2026/

## 本地预览

在本目录运行 python -m http.server 8080 ，在浏览器打开 http://localhost:8080 。

## 文件与部署

这是无需构建的静态网站。index.html 为首页，works.html 为作品集和详情页，portfolio/ 包含项目资源，vendor/ 包含浏览器端依赖。部分样式和交互脚本内联在 HTML 中。

GitHub Pages 从 codex/github-pages 分支的根目录发布；推送到该分支后自动更新。.nojekyll 保留原始静态文件结构。

此版本来自 2026-12-08 已发布的作品集；迁移时原样保留页面和资源。

## 2026-12-11 加载优化

首页封面合计约 0.77 MB，原高清资源保留。主内容无需等待图片或 WebGL；装饰背景延后初始化。详情长图分段为 WebP，按滚动位置加载；移除 Google 字体请求。开启节省流量时跳过 3D 背景。

## 2026-12-14 详情加载修复

作品详情使用 details/ 内的独立静态页面，样式内置，无 3D 或动画脚本依赖。详情页与图片提供加载失败时的重试入口。关于我仍由 works.html 提供，已移除阻塞脚本并提前内置样式。悬停等待 120 ms，最短切换间隔 500 ms。
