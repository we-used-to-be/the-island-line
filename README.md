# 海岛 · The Island Line

一段可交互的 3D 海岛旅程：坐电车环岛，看鲸鱼跃海，从清晨一路走到星空。

清晨的列车驶过海桥，鲸鱼从车窗外跃出。傍晚坐到另一侧，能看见小镇、风筝和海边的瀑布。到了夜里，再抬头找找那头鲸。

这是一座用 Three.js 和 WebGL 2 实时绘制的小岛。你可以跟车环岛、升空自由飞行，或在旅途中拍下照片，拼成自己的明信片。

## 上车

[在线游玩](https://we-used-to-be.github.io/the-island-line/) ｜ [离线版 HTML](docs/index.html)

下载 [docs/index.html](docs/index.html) 的原始文件，用支持 WebGL 2 的浏览器打开，即可离线运行。无需账号、服务器或安装依赖。仓库根目录的 `index.html` 是构建模板，不是可运行成品。

第一次来，可以先按 **V**，或点「宣传片」，看一遍 2 分 24 秒的《海岛一日》。按 **Esc** 随时回到原来的旅程。

| 操作 | 快捷键 |
| --- | --- |
| 跟车、车厢、电影、无人机、电车驾驶室、汽车驾驶座 | `1` – `6` |
| 车厢换边坐 | `B` |
| 无人机移动、升降、转动镜头 | `WASD`、`E` / `Q`、拖动鼠标 |
| 暂停或继续、环境声、隐藏界面、全屏 | 空格、`M`、`H`、`F` |
| 自动天光、夕阳、夜晚 | `C`、`L`、`N` |
| 拍照、打开手帖 | `P`、`J` |

触屏可直接使用画面上的按钮。无人机默认使用简易单杆，也可以切换到双杆模式。如果画面卡顿，先在右下角的设置里选择「流畅」，再尝试降低渲染比例或关闭阴影。

设置和手帖保存在当前浏览器。作品本身不上传照片。更换设备、浏览器或打开方式后，未必能读到原来的手帖；想留住的照片请另存为 PNG。

## 构建

推荐使用 Node.js 24 和 npm。在仓库根目录执行：

```sh
npm ci
npm run build
npm run check
```

构建会将脚本、着色器和资源打包到 `docs/index.html`。`npm run check` 在内存里重新构建并核对输出，检查已提交的页面是否与源码同步。

- `build.cjs` 按顺序组合共享作用域中的场景脚本。修改任一脚本后，请重新构建页面。
- `film.js` 控制宣传片分镜、世界时间和天光；`controls.js` 负责日常运镜、输入和界面。
- `island.js`、`ocean.js`、`scenery.js` 等绘制岛屿和海面；`journal.js` 管理拍照和手帖。
- `grove-data.js` 已包含打包后的植物资源。只有编辑 `nature/` 后才需用安装了 Pillow 的 Python 3 执行 `python pack.py`，随后重新构建。不同图像编码器可能产生不同的 WebP 字节。

## 静态托管

将 `docs/` 作为站点根目录即可。使用 GitHub Pages 时，可在 **Settings → Pages** 中选择 **Deploy from a branch**，来源设为 `main` 的 `/docs`。提交更新时请一并包含构建后的页面和 `docs/.nojekyll`。

## 提交检查与发版

- 提交前运行 `node scripts/check-public-tree.cjs`、`npm audit --audit-level=high` 和 `npm run check`。检查脚本仅扫描已纳入 Git 的文件，请先将拟提交文件加入暂存区。它能发现常见凭证和误提交的配置文件，但不是完整的安全扫描。
- 推送和 PR 会运行 **Verify public build**。如需阻止未通过校验的 PR 合入，可在仓库规则中将 `verify` 设为必需检查。Pages 继续从 `main /docs` 部署，不依赖 Release。
- 合并后，在当前 `main` 提交上创建版本标签（格式 `vX.Y.Z`），然后在 **Actions → Prepare release draft** 选择 `main` 运行并输入该标签。流程会核对标签指向、重新验证构建，并附上可离线运行的 HTML 和 SHA-256 校验文件。它只创建草稿，由维护者检查后手动发布。首次发版也可在本地创建标签并推送，再运行工作流。

## 资源与许可

本仓库公开源码供查阅，未为项目原创部分授予开源许可。第三方资源各自适用其原有许可，详见 [NOTICE.md](NOTICE.md)。
