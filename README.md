# [michaelwong.space](https://michaelwong.space/) · 二两碘酊 MichaelWong

这里是二两碘酊的个人网站，收着诗文、照片、视频，还有一段信息学竞赛的回忆。

<p align="center">
  <a href="https://michaelwong.space/archive/photos/shenzhen/plate-07/#wong1066e"><img src="public/images/photography/shenzhen/plate-07/wong1066e-thumb.webp" width="32%" alt="深圳 · 落日下的城市天际线"></a>
  <a href="https://michaelwong.space/archive/photos/shots/tangshan/#mwg01576e"><img src="public/images/photography/shots/tangshan/mwg01576e-thumb.webp" width="32%" alt="唐山 · 从车窗望出去的站台"></a>
  <a href="https://michaelwong.space/archive/photos/campus/winter/#mwg01694e"><img src="public/images/photography/campus/winter/mwg01694e-thumb.webp" width="32%" alt="南开大学 · 路灯下的雪"></a>
</p>

<p align="center"><sub>深圳　·　唐山　·　南开大学　　点击照片，翻到它在「光影志」里的那一页。</sub></p>

## 从这里逛起

- [碘伏诗文](https://michaelwong.space/poetry-prose/)　按年份、文体、专题或词牌翻阅。只记得一句，也可以用原文找回整篇。
- [光影志](https://michaelwong.space/archive/photos/)　从工艺品展到旅行采风、校园四季。首页的封面题注也通往各自的相册。
- [个人档案](https://michaelwong.space/archive/)　从展柜里看看个人标识、竞赛回忆录和视频作品。
- [岁末记](https://michaelwong.space/archive/years/)　按年翻阅年度总结、诗文集和影像。
- [读者之选](https://michaelwong.space/poetry/2026/)　两篇一组，选出你喜欢的四篇诗词，保存自己的 2026 年度榜单。

**在线读书**　[《走过人生的复平面》](https://michaelwong.space/archive/memoir-reader/) · [《登峰集》](https://michaelwong.space/poetry/dengfeng/)

两本书共用 PDF 阅读器，支持目录跳转、全文查找和单页或连续阅读。阅读进度按书保存在当前浏览器里。

[关于我](https://michaelwong.space/about/) · [v2.2.0 辞旧迎新 · 更新日志](https://michaelwong.space/about/#turning-the-page) · [程序设计随笔](https://www.cnblogs.com/michaelwong007)

## 本地运行

建议使用 Node.js 22 和 npm。在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

默认访问 [localhost:4321](http://localhost:4321/)。如果端口已占用，以终端显示的地址为准。浏览内容、阅读 PDF 和导出评选榜单都无需配置邮箱。

运行 `npm run build` 检查生产构建。站点使用 Astro、TypeScript 和 MDX，内容页预先生成，邮件接口由 Vercel Functions 按请求执行。推送到 `master` 后，Vercel 自动部署正式站。

## 内容维护

| 要更新的内容 | 从哪里改起 |
| --- | --- |
| 首页封面 | [首页](src/pages/index.astro) 的 `selection` 引用相册里的照片 ID，`focus` 控制竖屏裁切位置。 |
| 诗文单篇 | [poetry.ts](src/data/poetry.ts) 合并 [writings.json](src/data/writings.json) 和 [essays.json](src/data/essays.json)。每篇的 `slug` 决定阅读页地址。 |
| 双月刊 | 在 [src/content/poetry](src/content/poetry/) 添加 MDX 期刊。单篇通过标题与原刊中的 `PoemLayout` 对应。 |
| 光影志 | [相册清单](src/data/photography.json)记录照片和拍摄信息，[远行期刊](src/data/photography-issues.json)组织分册。每张照片在 [图片目录](public/images/photography/) 下有 `.webp` 和 `-thumb.webp` 两个版本。 |
| 岁末记 | [years.ts](src/data/years.ts) 按年份关联[年度文章](src/data/years/)、[影像](src/data/videos.json)和[书籍](src/data/books.ts)。 |
| 在线阅读 | 在 [books.ts](src/data/books.ts) 配置 PDF、目录和印刷页码偏移。[阅读器组件](src/components/PdfReader.astro)负责布局，[交互脚本](src/scripts/pdfReader.ts)通过 PDF.js 实现翻页和查找。 |
| 年度评选 | [selection2026.ts](src/data/selection2026.ts) 定义分组，[bracket.ts](src/scripts/bracket.ts) 处理晋级，[selectionPoster.ts](src/scripts/selectionPoster.ts) 生成榜单。 |

### 邮件功能（可选）

实体书登记和年度评选投稿通过 Nodemailer 使用 126 邮箱发送。参考 [`.env.example`](.env.example)，将 `EMAIL_USER` 设为发件邮箱地址，将 `EMAIL_PASS` 设为 SMTP 授权码。请勿提交本地 `.env` 文件。

[实体书登记](src/pages/api/book-interest.ts)从 `import.meta.env` 读取配置，[年度评选](src/pages/api/poetry-2026.ts)从 `process.env` 读取。本地测试投稿时，请在启动开发服务器的终端中设置这两个环境变量。两个接口的收件人都写在源码中，复用项目时请先改为自己的地址。

---

本站在开发过程中使用了 AI 辅助。感谢 Astro、PDF.js 及其他开源项目的贡献者。
