# Creator · 中文小说写作工具

[官网与实机截图](https://wenyuhang666.github.io/Creator-Downloads/) · [免费素材包](https://wenyuhang666.github.io/Creator-Downloads/#materials) · [所有版本](https://github.com/wenyuhang666/Creator-Downloads/releases)

| 系统 | 下载 | SHA-256 |
| --- | --- | --- |
| Windows x64 | [0.4.14 ZIP](https://github.com/wenyuhang666/Creator-Downloads/releases/download/v0.4.14/Creator-0.4.14-Windows-x64.zip) | [校验文件](https://github.com/wenyuhang666/Creator-Downloads/releases/download/v0.4.14/Creator-0.4.14-Windows-x64.zip.sha256) |
| macOS 15 及以上，Apple 芯片与 Intel | [0.4.4 通用 DMG](https://github.com/wenyuhang666/Creator-Downloads/releases/download/v0.4.4/Creator-0.4.4-macOS-Universal.dmg) | [校验文件](https://github.com/wenyuhang666/Creator-Downloads/releases/download/v0.4.4/Creator-0.4.4-macOS-Universal.dmg.sha256) |

### Windows 0.4.14 · 给长篇梳理线索

在普通写作模式打开「创作工具 → 故事脉络」，按章节或全书查看线索。用「问这本书」找原句时，默认在本机查找，不调用 AI。专注写作界面保持不变。

可在「书架 → 书库备份 → 第二备份位置」选另一块磁盘上的私人文件夹，保留最近三份未加密的整库备份。使用统计默认关闭。

### 书内导入文稿

空书页和作品菜单的「导入文稿」现在可以直接选文件。单个 TXT 或 Markdown 可以按章名分章，多选时按文件名排序，每个文件一章。.creatorbook 分章稿请单独选择。核对预览后再确认，章节追加到本书末尾。要选整个 TXT 文件夹，点书名旁「…」里的「导入文件夹」。要新建作品，仍可在书架点「导入书稿」。

Windows 每章自动保存最新稿，并保留一份本机 TXT。改稿前点「快照 → 保存快照」，每章最多 10 份，替换最早一份前会请你确认。恢复快照会替换当前正文。升级前请先处理应急稿，下载整库备份到其他磁盘。

0.4.6.1 及更早版本请先手动升级一次。从 0.4.7 起默认在后台检查并下载 Windows 更新，验证更新清单的签名和文件摘要。等书稿保存、备份完成并关闭所有窗口后，下一次打开原程序时生效。可在「书架 → 使用帮助」关闭或手动检查。更新时不上传书稿或密钥，断网仍可写作。

### 邮件反馈

在书架点「使用帮助」→「邮件反馈」，打开预填版本号和问题模板的邮件草稿。没有默认邮件客户端时，点「复制地址」和「复制模板」，在自己的邮箱写给 feedback@inftylink.com。应用不会自动发信或附上正文。请先核对内容，勿附上书稿、书库备份、密钥或密码。

Mac 用户请下载 [0.4.4 通用版](https://github.com/wenyuhang666/Creator-Downloads/releases/tag/v0.4.4)，支持 macOS 15 及以上的 Apple 芯片与 Intel 机型，未经 Apple 公证。Mac 版可手动写信至同一邮箱。

### 把旧稿带到 Creator

在书架点「导入书稿」，选择或拖入 TXT、Markdown、.creatorbook，或粘贴 Word、WPS 里的文字。整本书可预览分章，多选文本按文件名自然排序、一份一章。核对书名和章节后确认，新建独立作品并打开第一章。原稿和已有作品都会保留。导入完全在本机完成，单次文件和提交数据分别上限 32 MiB，最多 5,000 章。

### Windows 安装

Windows x64 预览版，尚未做 Windows 代码签名。下载 `Creator-0.4.14-Windows-x64.zip`，核对校验值后完整解压，双击 `Creator.exe`。推荐使用装有 Edge 或 Chrome 的电脑。第一次使用请先用几段样文练习保存和恢复。压缩包里有《开始使用》和《使用说明》，书架上的「使用帮助」也能离线查看。

**从旧版升级前**，先保存正文，在「书架 → 书库备份」中点「立即备份」，再点「下载所选备份」。在另一块磁盘留一份，完全退出旧版后再打开新版。各版本共用本机书库，请避免同时或交替运行。备份为明文，请妥善保管。

### 继续写作

- 新建作品、改书名及删除确认都在应用里完成。输入暂定书名，按回车提交或 Esc 取消。
- 「背景」提供素纸、水墨、摇滚和纯色。可选横线、方格或页边格。呼吸动效可以关闭、只在停笔时开启，或始终开启。系统减弱动效时保持静止。
- 「排版」支持本机字体、字号、行距、段距、版心宽度与首行缩进。Tab 可插入真实制表符。
- 修复删除当前章节后重复读取和快速切换菜单时点击受阻的问题。保留本地灵感库、免费素材包和全书检查。

无需注册即可离线写作。AI 默认关闭，启用前请核对将发送的文字、服务商和费用。若保存失败，请先保留窗口，将未保存内容另存到本机，再按帮助说明处理。

ZIP SHA-256 为 `1e43d38a0592d5c293fc328df41a810251b5da3693c828c9a6666742b91713ac`。

### 安装 Mac 版

打开 DMG，将 Creator 拖进「应用程序」，推出磁盘映像后再启动。Safari 打开本机书架。此预览版未使用 Developer ID 签名，未经 Apple 公证。遇到安全警告请暂停并核对来源，参阅 [Apple 说明](https://support.apple.com/zh-cn/102445)。

DMG SHA-256 为 `95a12783d1cd33b91a233a60037f2c27cb8b049b1b2959505e353bc7dc63e4f7`。

本仓库提供官网、桌面发行包与 macOS 打包脚本。应用构建代码、第三方许可和运行时重建说明在 ZIP 的 Notices 或 Creator.app/Contents/Resources/Notices 内。
