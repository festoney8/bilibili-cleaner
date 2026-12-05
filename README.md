<div align="center">
<img src="./images/cleaner-wordmark.svg" height="100" alt="bilibili-cleaner">
<h1>bilibili 页面净化大师</h1>
<a href="https://greasyfork.org/zh-CN/scripts/479861"><img alt="Greasyfork Version" src="https://img.shields.io/greasyfork/v/479861?style=flat-square"></a>
<a href="https://greasyfork.org/zh-CN/scripts/479861"><img alt="Downloads Total" src="https://img.shields.io/greasyfork/dt/479861?style=flat-square"></a>
<a href="https://greasyfork.org/zh-CN/scripts/479861"><img alt="Downloads Per Day" src="https://img.shields.io/greasyfork/dd/479861?style=flat-square"></a>
<a href="https://greasyfork.org/zh-CN/scripts/479861"><img alt="Rating" src="https://img.shields.io/greasyfork/rating-count/479861?style=flat-square"></a>
<br>
<br>

[简体中文](README.md) · [English](docs/i18n/README.en.md)

[安装使用](#安装) / [功能介绍](#功能介绍) / [浏览器适配](#浏览器适配) / [净化效果](#净化效果对比) / [插件兼容](#与其他-bilibili-插件的兼容性) / [数据备份](#数据导入与导出)
<br>
<br>

</div>

## 功能：页面净化优化、视频/评论/动态过滤

- **页面净化优化**：净化顶栏、视频列表、播放器、评论区等，去除无用元素，优化部分功能

- **视频过滤**：根据时长、UP 主、标题关键词、BV 号等筛选视频推荐

- **评论过滤**：根据用户名、关键词、评论类型、用户等级筛选评论

- **动态过滤**：根据用户名、视频标题等筛选动态

![视频过滤、评论过滤及页面布局设置预览](images/preview.svg)

## 安装

### 前提：允许运行用户脚本

Firefox 无需操作，Edge / Chrome 操作如下：

1. 右键单击脚本管理器（暴力猴/篡改猴/脚本猫）
2. 点击 "管理扩展程序"
3. 如果看到"允许运行用户脚本" 选项，打开这个选项开关
4. 启用 "开发者模式"
5. 重启浏览器

<details><summary>展开图解</summary>

![Chrome](images/how-to-install-on-chrome.svg)
![Edge](images/how-to-install-on-edge.svg)

</details>

### 版本选择

浏览器和脚本管理器需满足 [**浏览器适配**](#浏览器适配) 要求

| **更新源**   | **链接**                                                                                                         | **介绍**               |
| ------------ | ---------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Greasyfork   | [前往 Greasyfork 安装](https://greasyfork.org/zh-CN/scripts/479861)                                              | 稳定版                 |
| Github       | [点击安装](https://raw.githubusercontent.com/festoney8/bilibili-cleaner/release/bilibili-cleaner.github.user.js) | 测试版                 |
| JSDelivr CDN | [点击安装](https://cdn.jsdelivr.net/gh/festoney8/bilibili-cleaner@release/bilibili-cleaner.jsdelivr.user.js)     | 测试版，解决连接性问题 |

## 净化效果对比

<details><summary>展开查看</summary>

![](images/screenshot-filter.webp)

![](images/screenshot-video.webp)

![](images/screenshot-homepage.webp)

![](images/screenshot-dynamic.webp)

![](images/screenshot-popular.webp)

</details>

## 使用

> [!CAUTION]
>
> - **如果启用了大量功能、或屏蔽了大量内容，请定期备份**
> - **更换电脑或浏览器务必备份，[备份方法](#数据导入与导出)**

> [!IMPORTANT]
>
> - **重要：下列页面均有独立菜单，不同页面菜单不同，请在相应页面打开菜单进行设置**
> - **页面净化优化：**「首页、播放页、番剧播放页、直播间、搜索页、动态页、热门页、分区页」
> - **视频过滤：**「首页、播放页、搜索页、热门页、分区页、空间页」
> - **评论过滤：**「播放页、番剧播放页、动态页、空间页」
> - **动态过滤：**「动态页」
> - **快捷按钮：** 显示在页面角落的快捷组件，需手动启用
> - **夜间模式开关：** 快速切换日间、夜间模式

![在 B 站打开脚本管理器，选择菜单，再调整开关](images/usage-guide.svg)

## 功能介绍

### 1. 页面净化

- 净化新版 bilibili 网页，默认用户已登录，大会员体验最佳
- 混搭各种功能，调节浏览器缩放比例，可得到满意的页面效果
- 不做老版本页面适配，不做未登录状态适配
- 已知问题：
    - 给 UP 主充电时，若出现 **充电窗口载入失败 (报错NaN)**，请关闭通用项「URL参数净化」，刷新页面再充电
    - 特殊活动直播，调节脚本设置后需刷新页面才生效，弹幕净化不生效

### 2. 视频过滤

- **每个页面有独立的功能开关，但标题关键词黑、白名单全站共用一份**
- **白名单权限高于黑名单，命中白名单的视频不会被隐藏**
- 启用 UP 主过滤后，右键单击 UP 主即可屏蔽
- 启用 BV 号过滤后，右键单击视频标题即可屏蔽
- 「标题关键词过滤」和「标题关键词白名单」大小写不敏感，均支持正则
- 正则用 `/ ... /` 括起来，如：`/abc|\d+/`，无需flag（默认`ius`模式，大小写不敏感，支持跨行）
- 视频过滤在带 `index.html` 后缀的首页不生效，请使用无后缀首页 https://www.bilibili.com/

> [!NOTE]
>
> - **时长过滤不宜过长，推荐 60~90 秒**，否则会错过优质视频
> - **关键词不宜过于简单**，可能造成误伤，屏蔽过多视频影响浏览体验
> - **编写正则要慎重**，可能造成大量视频屏蔽和频繁载入
> - **编写白名单注意影响范围**，白名单权限高，可能会让不喜欢的视频出现
> - **屏蔽后，如果视频没有消失，很可能命中了白名单**
> - 你不喜欢的低创 UP 主可能在「热门视频、每周必看、排行榜」出没，记得去热门页屏蔽一波
> - 遇到喜欢的高质量 UP 主，可以顺手加入白名单
> - 这里有一些常见标题关键词整理：[查看](./NOTE.md)

### 3. 评论过滤

- 启用用户名过滤后，在评论区右键单击用户名即可屏蔽
- 关键词黑名单大小写不敏感。正则语法：`/abc|\d+/`，无需flag（默认`ius`模式，大小写不敏感，支持跨行）
- **白名单权限高于黑名单，命中白名单的评论不会被隐藏**
- **关键词不宜过于简单**，会误伤很多评论
- **编写正则要慎重**，可能造成大量评论屏蔽和频繁载入
- **屏蔽后，如果评论没有消失，很可能命中了白名单**

## 浏览器适配
<details>
<summary>Chrome / Edge 等 Chromium 内核浏览器</summary>

- **要求 Chromium 内核版本 >= 105**，内核版本过低会导致大量功能失效，如：无法净化顶栏

</details>

<details>
<summary>Firefox</summary>

- **Firefox 103~120，开启高级设定**
    - 打开网址 [about:config](about:config)，若出现风险提示，点击「接受风险并继续」
    - 搜索 `layout.css.has-selector.enabled` ，将这一项的开关改为 `true`，并刷新网页
- **Firefox >= 121，无需修改设定**

</details>

<details>
<summary>Safari</summary>

- 要求 Safari 版本 >= 15.4
- 未测试功能可用性

</details>

### 移动端

- 本插件专注 PC 端网页，不做移动端网页适配
- 若强行使用，建议 Firefox/Edge 手机版 + 篡改猴扩展

### 脚本管理器

| 脚本管理器                                                 | 是否支持 | MV3 标准 | 备注           |
| ---------------------------------------------------------- | -------- | -------- | -------------- |
| [Tampermonkey (篡改猴)](https://www.tampermonkey.net/)     | ✔️       | ✔️       | 完全测试，推荐 |
| [Violentmonkey (暴力猴)](https://violentmonkey.github.io/) | ✔️       | ✔️       | 部分测试       |
| [ScriptCat (脚本猫)](https://docs.scriptcat.org/)          | ✔️       | ✔️       | 部分测试       |
| Greasemonkey                                               | ❌️       | ❌️       | 未测试         |
| Stay                                                       | ❌️       | ❌️       | 无法运行       |

## 与其他 bilibili 插件的兼容性
（点击每行的空白部分可展开）
<details>
<summary><a href="https://github.com/the1812/Bilibili-Evolved">Bilibili-Evolved</a></summary>

- 绝大多数功能兼容，小部分功能重复，均不会产生崩坏

- **隐藏首页banner**
    - 使用「Evolved 夜间模式」时，开启 Evolved 的「隐藏顶部横幅」，关闭本脚本的「隐藏 banner」
    - 使用「Evolved 顶栏」时，开启 Evolved 的「隐藏顶部横幅」，关闭本脚本的「隐藏 banner」
    - 不使用「Evolved 顶栏」时，关闭 Evolved 的「隐藏顶部横幅」，开启本脚本的「隐藏 banner」

- **清爽首页、极简首页** 会接管首页布局，本脚本对其无效

</details>

<details>
<summary><a href="https://github.com/magicdawn/bilibili-gate">Bilibili-Gate</a></summary>

- **兼容**，Bilibili-Gate 自带 UP 主黑名单、标题关键词过滤，在首页无需使用本插件的过滤功能

</details>

<details>
<summary><a href="https://github.com/MotooriKashin/Bilibili-Old">Bilibili 旧播放页</a></summary>

- **不兼容**，旧播放页脚本完全接管页面，使用该脚本时请在脚本管理器中关闭本净化脚本，以免造成干扰

</details>

<details>
<summary><a href="https://github.com/xmcp/pakku.js">Pakku.js</a></summary>

- **兼容**，推荐搭配使用

</details>

<details>
<summary><a href="https://github.com/hakadao/BewlyBewly">BewlyBewly</a></summary>

- 不兼容 BewlyBewly 新版首页
- 兼容 BewlyBewly 使用原版 B 站首页

</details>

## 数据导入与导出

1. 在原设备的 B 站页面打开脚本管理器，选择「导入或导出设置」，点击「导出 JSON 文件」。
2. 将文件复制到目标设备，在该设备安装本脚本，打开同一菜单并点击「选择 JSON 文件」。
3. 选中文件后，同名设置被覆盖，其余设置保留，页面自动刷新。普通脚本更新会保留本地设置；跨设备传输需要手动重复上述步骤。

<details>
<summary>Tampermonkey 管理器的备份与存储工具</summary>

[导出备份](images/how-to-export.svg) · [还原备份](images/how-to-import.svg) · [云备份](images/how-to-backup-to-cloud-drive.svg)

[启用高级模式](images/how-to-edit-1.svg) → [打开编辑器](images/how-to-edit-2.svg) → [查看存储](images/how-to-edit-3.svg)

</details>

## 开发

<details>
<summary>分支</summary>

- main 用于发布测试版和稳定版。
- dev 用于开发，请向该分支提交 PR。
- release 由 CI 管理，用于存储 GitHub 和 JSDelivr 的发布文件。

</details>

<details>
<summary>环境要求</summary>

Node.js ≥ 24、pnpm ≥ 12，以及安装了 Tampermonkey 或 Violentmonkey 的新版 Chrome、Edge 或 Firefox。

</details>

<details>
<summary>编译运行</summary>

1. 克隆项目并运行 `pnpm i`。
2. 运行 `pnpm dev`，在自动打开的浏览器中安装开发脚本。Vue 和 SCSS 支持热更新，修改 TypeScript 会刷新页面。
3. 运行 `pnpm build`，在 `dist/` 查看构建产物。

</details>

<details>
<summary>目录介绍</summary>

- `src/modules/` 管理页面净化规则和内容过滤器。
- `src/components/` 提供可复用控件，`src/views/` 组合成面板和菜单。
- `src/stores/` 保存共享界面状态，`src/composables/` 封装响应式逻辑。
- `src/i18n/` 包含语言选择逻辑与翻译，`src/types/` 定义共享类型。
- `src/utils/` 包含页面识别、设置存储和迁移等工具。
- `images/` 保存界面素材和文档插图，`.github/workflows/` 定义 CI 流程，`dist/` 保存编译后的脚本。

</details>

## 鸣谢

- [vite-plugin-monkey](https://github.com/lisonge/vite-plugin-monkey)
- [vue.js](https://vuejs.org/)
- [vueuse](https://github.com/vueuse/vueuse)
- [pinia](https://github.com/vuejs/pinia)
- [tailwindcss](https://github.com/tailwindlabs/tailwindcss)
- [headlessui](https://github.com/tailwindlabs/headlessui)
