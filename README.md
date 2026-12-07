# 纸间 · 公众号排版

纯静态 Markdown 排版工作台。无需安装、API Key 或服务器，依赖已随项目附带。文章保存在当前浏览器的 localStorage，不上传正文；文章内远程图片会请求对应图片服务器。

## 使用

打开网站，粘贴 Markdown 或普通文字，选择主题、字号、行距和署名，点击「复制到公众号」，在公众号后台正文编辑区粘贴。支持标题、加粗、引用、列表、表格、代码块和 HTTPS 图片。

作者、编辑默认均为「待填写」，可以修改或清空隐藏。工具只排版，不改写文章或核查事实。普通文字不会自动推断小标题。Markdown Front Matter 当前不支持，请只粘贴正文。

自动复制需要 HTTPS 或 localhost 和浏览器剪贴板权限。不支持自动复制时，会打开手动复制弹窗。图片、外链以及部分样式可能被微信过滤，请在后台核对，图片建议另行上传。本文标题会包含在复制正文中，公众号后台标题栏需自行填写。

## 部署到 GitHub Pages

本目录是独立站点，只将本目录的内容提交到一个新的 GitHub 仓库。不要上传上层目录的文章、登录配置或其他项目文件。

1. 在 GitHub 创建空仓库，例如 `wechat-editor`。
2. 把本目录的内容上传到仓库根目录，包含 `.github/workflows/pages.yml` 和 `.nojekyll`，默认分支为 `main`。
3. 在仓库 Settings → Pages → Build and deployment 中选择 GitHub Actions。
4. 在 Actions 中运行 Deploy editor to GitHub Pages，成功后从部署结果打开网站。

也可使用 Deploy from a branch，选择 main 分支的根目录；此方式无需工作流。

本地预览：在本目录运行 `python -m http.server 4173 --bind 127.0.0.1`，打开 http://127.0.0.1:4173 。

## 第三方许可

`vendor/marked.js` 为 Marked 15.0.12，MIT 许可见 `vendor/marked-LICENSE.md`。
