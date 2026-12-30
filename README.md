# TANT A TEMPS DESIGN
中英双语品牌首页，桌面及移动端自适应。使用一日向旧站的品牌信息与原创空间照片。

## 本地预览与验证
Node.js 20+；运行 npm run build、npm test。将 dist 文件夹托管到静态网站服务即可。
首页编辑模型位于 tina/config.ts，结构化内容位于 content/home.json。启用 TinaCMS Cloud 管理前，需配置 GitHub Secrets：TINA_PUBLIC_CLIENT_ID、TINA_TOKEN，并执行 npx tinacms build。

## 发布配置
GitHub Actions 在 main 分支自动构建并发布 GitHub Pages。配置两个 Tina GitHub Secrets 后，流水线会一并生成 /admin 编辑器；未配置时主页仍会发布，但编辑器暂不生成。仓库启用 Pages 的 Actions 来源；阿里云 DNS 按 GitHub Pages 当前提供的 A/AAAA/CNAME 记录配置，并在 Pages 设置登记 www.tantatemps.com。DNS 记录需结合账户内 Pages 配置确认。

## 双语页面与搜索索引
构建时从现有 JSON 内容及页面模板生成中英文静态网页，无需 JavaScript 即可读取作品信息。中文使用根路径，英文使用 /en/；项目使用 /projects/<id>/，产品使用 /products/<id>/。旧 #projects/... 等分享链接继续跳转至对应页面。

每次构建自动更新 sitemap.xml、robots.txt、canonical、hreflang 与结构化数据；荣誉报道的图像归档详情保留可访问，但避免将内容较薄的单条档案作为独立搜索落地页。原有响应式 WebP 构建对所有语言和项目页生效。

如新增作品或产品，只需更新已有 content JSON 数据，构建将自动生成对应页面。
