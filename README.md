# Desk Portfolio

一张可以滚动、拖拽和点击的 3D 书桌，用来做个人作品集。纯 HTML、CSS 和 JavaScript，没有框架，也不需要构建。

**页面里的 Robin Lin / 林小满，以及所有学校、公司、项目和数字，都是虚构的示例内容。书桌上的卡通人物和猫由 AI（腾讯混元 3D）生成，[来源说明见下](#人物和猫的来源ai-生成)。**

## 打开

直接双击 `index.html` 就能看。也可以开一个本地服务：

```bash
python3 -m http.server 8000
```

然后访问 <http://localhost:8000>。部署时把整个文件夹放到任意静态托管即可。

## 有什么

- **3D 书桌**：手写 WebGL2。光照提前烘焙进贴图，运行时只投影贴图。
- **滚动镜头**：镜头跟着页面移动，依次停在书桌、书堆和键盘旁。
- **桌面系统**：电脑屏幕里可以打开软盘、画画、听音乐，还能逗猫。
- **四个项目页**：每个项目有一个可以操作的小演示。
- **履历列车**：七站时间线，带中文和日文字幕。
- **简历**：中英切换，可以直接打印或存成 PDF。

## 文件

| 文件 | 内容 |
| --- | --- |
| `index.html` | 页面结构，以及项目、简历和自我介绍的文字 |
| `main.js` `site.css` | 3D 渲染、滚动和基础样式 |
| `desk-pose.js` | 人物和猫随滚动变化的姿态 |
| `hero.js` `desk.css` | 首屏和屏幕里的小故事 |
| `play.js` `miso.js` `play.css` | 桌面系统、音乐、画板和猫 |
| `tour.js` `tour.css` | 书桌导览的三段文字 |
| `work.js` `work.css` | 项目页和小演示 |
| `line.js` `line.css` | 履历列车 |
| `resume.js` `resume.css` | 简历和打印样式 |
| `cjk.css` | 中文和日文字体 |
| `inspect.html` | 单独查看 3D 模型的页面 |
| `assets/` | 模型、贴图、图标和字体 |
| `source/` | 生成素材用的 Python 和 Blender 脚本 |

## 换成你自己的内容

1. 在 `index.html` 里替换姓名、邮箱、项目、简历和自我介绍。
2. 在 `line.js` 的 `stops` 和 `translations` 里改履历。每个日期都要包含四位年份。
3. 在 `hero.js` 的 `stories`、`tour.js` 的 `pages` 里改首屏和导览文字。
4. `play.js` 里还有通行证姓名和两条预览数字，`main.js` 里有复制用的邮箱。
5. 软盘和明信片由 `source/media.py`、`source/postcard.py` 生成。改完文字后运行：

   ```bash
   pip install fonttools brotli
   python3 source/media.py
   python3 source/postcard.py
   ```

6. 如果加了新的汉字，按 `assets/fonts/SOURCES.txt` 下载 Noto 字体，再运行 `python3 source/typefaces.py 字体文件夹`，否则新字会用系统字体显示。

## 关于 3D 源文件

`source/` 里有布景、烘焙和导出脚本，但不包含人物和猫的原始模型，所以不能直接重新渲染整张书桌。网页用到的模型和贴图都已经在 `assets/` 里，可以正常运行。

## 人物和猫的来源（AI 生成）

- **卡通人物**：参照一位真人的形象，用腾讯混元 3D 生成，再在 Blender 里重做材质和光照。它是卡通化的形象，不是照片，也不是真人扫描。
- **橘猫**：同样用腾讯混元 3D 生成，经过重建和减面后放进网页。
- **没有真人资料**：仓库里没有原型人物的照片、姓名或其他个人资料。页面里的 Robin Lin / 林小满是虚构角色，经历与原型人物无关。
- **请尊重肖像**：不要用这个人物冒充、丑化他人，或去辨认原型是谁。如果要用这套代码做自己的网站，请换成你自己的人物模型。
- **保留 AI 标注**：[腾讯混元 3D 用户服务协议](https://rule.tencent.com/rule/202501080004)要求，对外发布生成内容时要显著标明由人工智能生成。继续使用这些模型时，请保留页面底部的标注。

## 字体

自带字体使用 SIL Open Font License 1.1，来源和许可见 `assets/fonts/`。
