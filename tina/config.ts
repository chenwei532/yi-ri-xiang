import { defineConfig } from "tinacms";

const localizedText = (name: string, label: string) => ({
  type: "object" as const,
  name,
  label,
  fields: [
    { type: "string" as const, name: "zh", label: "中文" },
    { type: "string" as const, name: "en", label: "English" }
  ]
});

export default defineConfig({
  branch: process.env.GITHUB_BRANCH || "main",
  clientId: process.env.TINA_PUBLIC_CLIENT_ID,
  token: process.env.TINA_TOKEN,
  build: { outputFolder: "admin", publicFolder: "public" },
  media: { tina: { mediaRoot: "images", publicFolder: "public" } },
  schema: {
    collections: [
      {
        name: "home",
        label: "首页内容",
        path: "content",
        format: "json",
        match: { include: "home" },
        fields: [
          { type: "string", name: "studio", label: "工作室名称" },
          { type: "string", name: "brand", label: "中文品牌名" },
          { type: "string", name: "founder", label: "设计师" },
          { type: "string", name: "email", label: "联系邮箱" },
          {
            type: "object", name: "projects", label: "首页精选项目", list: true,
            fields: [
              { type: "string", name: "slug", label: "项目标识" },
              { type: "string", name: "category", label: "分类" },
              localizedText("title", "项目名称"),
              { type: "string", name: "location", label: "地点" },
              { type: "number", name: "year", label: "年份" },
              { type: "string", name: "image", label: "项目图片 URL" }
            ]
          }
        ]
      },
      {
        name: "projects",
        label: "项目目录与详情",
        path: "content",
        format: "json",
        match: { include: "projects" },
        fields: [
          {
            type: "object", name: "projects", label: "项目", list: true,
            fields: [
              { type: "string", name: "id", label: "项目标识" },
              { type: "string", name: "category", label: "分类（residential / commercial）" },
              localizedText("title", "项目名称"),
              localizedText("subtitle", "项目副标题"),
              localizedText("location", "地点"),
              { type: "string", name: "year", label: "年份" },
              localizedText("area", "面积或场地"),
              localizedText("description", "项目介绍"),
              { type: "string", name: "credits", label: "项目团队（每行一项）", list: true },
              { type: "string", name: "images", label: "Behance 图片 URL", list: true }
            ]
          }
        ]
      },
      {
        name: "products",
        label: "产品目录与详情",
        path: "content",
        format: "json",
        match: { include: "products" },
        fields: [
          {
            type: "object", name: "products", label: "家具与饰品", list: true,
            fields: [
              { type: "string", name: "id", label: "产品标识" },
              { type: "string", name: "category", label: "分类（furniture / objects）" },
              localizedText("title", "产品名称"),
              localizedText("subtitle", "产品副标题"),
              localizedText("description", "产品介绍"),
              { type: "string", name: "year", label: "年份" },
              { type: "string", name: "images", label: "图片 URL 或路径", list: true }
            ]
          }
        ]
      }
    ]
  }
});
