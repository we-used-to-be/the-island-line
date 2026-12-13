# 第三方资源与许可

本文件说明项目中第三方组件和资源的来源，不为项目原创部分另行授予许可。

## Three.js

[Three.js](https://github.com/mrdoob/three.js) 0.183.2 用于实时 3D 渲染。其 MIT 许可及版权声明见 [THREE-LICENSE.txt](THREE-LICENSE.txt)，构建时也会写入页面的 HTML 注释中。

## Stylized Nature MegaKit

树木和花灌木使用 Quaternius 的 [Stylized Nature MegaKit](https://quaternius.com/packs/stylizednaturemegakit.html) 标准版中的一小部分。资源按 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 提供。参见[原包许可说明](nature/License_Standard.txt)及[资源发布页](https://opengameart.org/content/stylized-nature-megakit)。

- 模型：`CommonTree_5`、`Pine_5`、`Bush_Common_Flowers`（glTF 及二进制缓冲区）。
- 纹理：`Bark_NormalTree.png`、`Leaves_NormalTree_C.png`、`Leaf_Pine_C.png`、`Flowers.png`。
- 处理：树模型的 glTF 描述已去掉未使用的树皮法线贴图引用。构建素材时，`pack.py` 对几何数据进行量化并将基础色和透明度纹理缩小、编码为 WebP，结果保存在 `grove-data.js`。场景中另有实例化、颜色变化和光照处理。

## 其他说明

- 界面及场景文字使用设备上可用的字体，不分发字体文件。
- 环境声和提示声由 Web Audio API 合成，不包含录音或歌曲。
- 构建工具 esbuild 及可选的植物资源处理工具 Pillow 不打包到网页中。其各自许可见 [esbuild](https://github.com/evanw/esbuild/blob/v0.25.12/LICENSE.md) 和 [Pillow](https://github.com/python-pillow/Pillow/blob/main/LICENSE)。
