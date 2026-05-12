# WeLearn 自动填充答案脚本

油猴 (Tampermonkey) 用户脚本，用于自动提取并填入 WeLearn 平台作业答案。

## 功能

- 页面右上角显示迷你按钮，点击即可自动填充答案
- 支持选择题、填空题、文本题等多种题型
- 轻量无面板设计，仅显示短暂 Toast 提示
- 自动检测 `contentFrame` 内的答案区域

## 安装

1. 安装 [Tampermonkey](https://www.tampermonkey.net/) 浏览器扩展
2. 点击 Tampermonkey 图标 -> 添加新脚本
3. 将 `welearn-auto-fill.user.js` 的内容粘贴进去并保存
4. 打开 WeLearn 作业页面，点击右上角的 `⚡` 按钮即可

## 使用

打开包含 `contentFrame` 的 WeLearn 作业页面后，页面右上角会出现一个蓝色圆形按钮：

- 点击 `⚡` 按钮 → 自动提取并填入答案
- 填充完成后会显示 Toast 提示已填充的题目数量

## 许可证

MIT
