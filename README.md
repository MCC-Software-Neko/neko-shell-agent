# 🐱 Neko Shell Agent

一个由AI驱动的智能终端助手，支持CLI和Web界面，帮助用户通过自然语言描述来执行终端命令。

## ⚠️ 重要警告

**本项目包含AI生成的代码。使用本软件的风险由用户自行承担。**

- 本项目的部分代码由人工智能生成
- 作者不对代码质量、安全性或功能正确性承担任何责任
- 使用前请仔细审查代码，特别是涉及系统操作的部分
- 建议在测试环境中充分验证后再用于生产环境
- 对于因使用本软件而造成的任何损失，作者概不负责

## ✨ 特性

- 🤖 **AI驱动**: 集成OpenAI API，理解自然语言并生成相应的终端命令
- 💻 **双界面**: 同时支持CLI命令行界面和精美的Web界面
- 📊 **系统监控**: 实时显示系统信息（操作系统、内核、存储空间、软件包等）
- 🛡️ **安全控制**: 智能风险评估，危险命令需要用户确认，Web界面身份验证
- 🔍 **命令解释**: AI可以详细解释命令的作用和潜在风险
- 🎨 **精美界面**: Web界面包含动画效果和现代化设计
- ⚡ **实时交互**: 支持命令执行过程中的实时输出和用户交互检测
- 🔐 **安全访问**: Web界面支持密码保护，密码以哈希形式存储

## 🚀 快速开始

### 📋 环境要求

- Node.js >= 14.0.0
- npm 或 yarn
- Git（推荐）

### 📖 详细安装教程

我们为不同平台准备了详细的安装教程，包含从安装Node.js到配置AI API的完整步骤：

- 🪟 **[Windows安装教程](./help/windows-help.md)** - 包含Node.js安装、npm镜像配置、编码问题解决等
- 🍎 **[macOS安装教程](./help/macos-help.md)** - 包含Homebrew、nvm等多种安装方式
- 🐧 **[Linux安装教程](./help/linux-help.md)** - 支持Ubuntu、CentOS、Arch等主流发行版
- 📱 **[Termux安装教程](./help/termux-help.md)** - 在Android设备上运行，包含bcrypt兼容性解决方案

### ⚡ 快速安装（有经验的用户）

1. **克隆项目**:
```bash
git clone https://github.com/MCC-Software-Neko/neko-shell-agent.git
cd neko-shell-agent
```

2. **安装依赖**:
```bash
npm install
```

3. **配置环境变量**:
```bash
cp .env.example .env
# 编辑 .env 文件，配置你的AI API信息
```

4. **设置Web访问密码**（可选）:
```bash
npm run cli
# 输入 setpass 设置密码
```

### 🤖 获取AI API密钥

您需要从以下AI服务提供商之一获取API密钥：

- **[OpenAI](https://platform.openai.com/api-keys)** - 官方ChatGPT API
- **[硅基流动](https://siliconflow.cn/)** - 国内AI服务商，支持多种模型
- **[通义千问](https://dashscope.aliyun.com/)** - 阿里云AI服务
- **[智谱AI](https://open.bigmodel.cn/)** - GLM系列模型
- **[月之暗面](https://platform.moonshot.cn/)** - Kimi AI
- **[百川AI](https://platform.baichuan-ai.com/)** - 百川大模型

在`.env`文件中配置相应的API URL和密钥：
```env
OPENAI_API_URL=https://api.openai.com/v1
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-3.5-turbo
```

### 使用方法

#### CLI模式
```bash
# 启动交互式CLI
npm run cli
# 或
node index.js cli

# 显示系统信息
npm run info
# 或
node index.js info
```

#### Web界面
```bash
# 启动Web服务器
npm run web
# 或
node index.js web

# 指定端口启动
node index.js web --port 8080

# 开发模式（热重载）
npm run dev
```

然后在浏览器中访问 `http://localhost:3000`

## 📖 使用示例

### CLI模式示例
```
🐱 > 列出当前目录的所有文件
🤖 AI 分析结果:
理解: 用户想要查看当前目录下的所有文件和文件夹
命令: ls -la
风险等级: LOW
风险说明: 这是一个安全的只读操作，不会修改任何文件
是否执行此命令？ (y/n): y
```

### Web界面
1. 在输入框中描述你想做的事情，例如："检查磁盘使用情况"
2. AI会分析你的请求并生成相应的命令
3. 查看命令详情、风险等级和解释
4. 确认后执行命令，实时查看输出结果

## 🛠️ 项目结构

```
neko-shell-agent/
├── src/
│   ├── cli/            # CLI界面相关代码
│   │   └── index.js    # CLI主程序
│   ├── web/            # Web界面相关代码
│   │   ├── server.js   # Web服务器
│   │   └── public/     # 前端静态文件
│   │       ├── index.html
│   │       └── script.js
│   └── utils/          # 工具模块
│       ├── systemInfo.js    # 系统信息获取
│       ├── aiAgent.js       # AI接口集成
│       └── commandExecutor.js # 命令执行器
├── index.js            # 主入口文件
├── package.json
├── .env.example        # 环境变量示例
└── README.md
```

## 🔧 配置选项

### 环境变量

| 变量名 | 描述 | 默认值 |
|--------|------|--------|
| `OPENAI_API_URL` | OpenAI API地址 | `https://api.openai.com/v1` |
| `OPENAI_API_KEY` | OpenAI API密钥 | 无 |
| `OPENAI_MODEL` | 使用的AI模型 | `gpt-3.5-turbo` |
| `PORT` | Web服务器端口 | `3000` |
| `HOST` | Web服务器主机 | `localhost` |

### 支持的命令行参数

```bash
# 显示帮助
node index.js --help

# 启动CLI模式
node index.js cli

# 启动Web服务器
node index.js web [options]
  -p, --port <port>    指定端口号 (默认: 3000)
  -h, --host <host>    指定主机地址 (默认: localhost)

# 显示系统信息
node index.js info
```

## 🛡️ 安全特性

- **权限检查**: 启动时自动检测root/管理员权限，警告用户潜在风险
- **风险评估**: AI会评估每个命令的安全风险等级（LOW/MEDIUM/HIGH）
- **用户确认**: 高风险或需要确认的命令会要求用户明确同意
- **命令解释**: 提供详细的命令解释，帮助用户理解操作内容
- **交互检测**: 自动检测需要用户交互的命令，提醒用户手动处理

### Root权限警告

当检测到程序以root权限运行时，系统会显示详细的警告信息：

```
⚠️  ROOT 权限警告
============================================================
检测到您正在以root/管理员权限运行此程序！
这可能会带来以下风险:
  • AI生成的命令可能会对系统造成不可逆的损害
  • 错误的命令可能会删除重要的系统文件
  • 恶意或错误的操作可能会影响整个系统的稳定性
  • 程序可能会访问和修改任何系统资源
============================================================
建议:
  • 使用普通用户权限运行此程序
  • 仔细审查每个AI生成的命令
  • 对于危险操作，建议手动执行
============================================================

您确定要继续以root权限运行吗？ (输入 "I UNDERSTAND THE RISKS" 以继续，或按Enter退出):
```

用户必须输入完整的确认文本才能继续使用程序。

## 🎨 界面特色

### Web界面
- 现代化的渐变背景和毛玻璃效果
- 实时的粒子动画和背景动效
- 响应式设计，支持移动端
- 实时系统信息显示
- 终端输出实时流式显示

### CLI界面
- 彩色输出，易于阅读
- 加载动画和进度提示
- 智能的用户交互流程
- 清晰的状态反馈

## ❓ 常见问题

### Windows 用户

**Q: 命令输出显示乱码怎么办？**
A: 项目已自动处理大部分 Windows 编码问题。如仍有乱码，请：
1. 在命令行中运行 `chcp 65001` 设置UTF-8编码
2. 或在 PowerShell 中运行 `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8`
3. 如果问题持续，请提交Issue

**Q: 提示权限不足怎么办？**
A: 某些系统命令需要管理员权限，请以管理员身份运行命令提示符或PowerShell。

### 所有平台

**Q: AI 无法连接或响应错误？**
A: 请检查：
1. `.env` 文件中的 API 密钥是否正确
2. 网络连接是否正常
3. API 服务是否可用
4. API 密钥是否有足够的余额

**Q: Web界面无法访问？**
A: 请确认：
1. 是否已设置访问密码（`npm run cli` → `setpass 你的密码`）
2. 端口3000是否被占用
3. 防火墙是否阻止了连接

### Termux 用户

**Q: npm安装时bcrypt编译失败怎么办？**
A: Termux环境下建议使用专用配置：
1. 下载专用配置：`wget https://raw.githubusercontent.com/MCC-Software-Neko/neko-shell-agent/main/package-termux.json`
2. 替换配置：`mv package.json package.json.backup && mv package-termux.json package.json`
3. 重新安装：`npm install`

**Q: 某些系统信息无法获取？**
A: 这在Termux环境下是正常现象，程序会自动处理这些错误并继续运行。

**Q: 程序运行缓慢或内存不足？**
A: 尝试使用内存限制参数：`node --max_old_space_size=512 index.js web`

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 许可证

本项目采用 [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/) 许可证。

## 👨‍💻 作者

**MCC-Software-Neko**

---

**注意**: 使用本工具时请谨慎，特别是在执行系统级命令时。AI生成的命令可能存在风险，请在执行前仔细审查。
