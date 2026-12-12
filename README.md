# TANT A TEMPS DESIGN
中英双语品牌首页，桌面及移动端自适应。使用一日向旧站的品牌信息与原创空间照片。

## 本地预览与验证
Node.js 20+；运行 npm run build、npm test。将 dist 文件夹托管到静态网站服务即可。
首页编辑模型位于 tina/config.ts，结构化内容位于 content/home.json。启用 TinaCMS Cloud 管理前，需配置 GitHub Secrets：TINA_PUBLIC_CLIENT_ID、TINA_TOKEN，并执行 npx tinacms build。

## 发布配置
GitHub Actions 在 main 分支自动构建并发布 GitHub Pages。配置两个 Tina GitHub Secrets 后，流水线会一并生成 /admin 编辑器；未配置时主页仍会发布，但编辑器暂不生成。仓库启用 Pages 的 Actions 来源；阿里云 DNS 按 GitHub Pages 当前提供的 A/AAAA/CNAME 记录配置，并在 Pages 设置登记 www.tantatemps.com。DNS 记录需结合账户内 Pages 配置确认。