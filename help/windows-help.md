# 🪟 Windows 安装教程

本教程将指导您在Windows系统上安装和配置Neko Shell Agent。

## 📋 系统要求

- Windows 7 或更高版本
- 管理员权限（部分步骤需要）
- 稳定的网络连接

## 🔧 步骤1: 安装Node.js

### 方法一：从官网下载（推荐）

1. 访问Node.js官网：https://nodejs.org/
2. 下载LTS版本（长期支持版本）
3. 运行下载的安装程序
4. 按照安装向导完成安装（建议保持默认设置）

### 方法二：使用包管理器

使用Chocolatey：
```powershell
# 以管理员身份运行PowerShell
choco install nodejs
```

使用Scoop：
```powershell
scoop install nodejs
```

### 验证安装

打开命令提示符或PowerShell，运行：
```cmd
node --version
npm --version
```

如果显示版本号，说明安装成功。

## 🌐 步骤2: 配置npm镜像源（中国大陆用户）

为了加速下载，建议配置淘宝镜像：

```cmd
npm config set registry https://registry.npmmirror.com
```

验证配置：
```cmd
npm config get registry
```

## 📥 步骤3: 获取项目代码

### 方法一：使用Git（推荐）

1. 安装Git：
   - 下载：https://git-scm.com/download/win
   - 运行安装程序，保持默认设置

2. 克隆项目：
```cmd
git clone https://github.com/MCC-Software-Neko/neko-shell-agent.git
cd neko-shell-agent
```

### 方法二：下载ZIP文件

1. 访问：https://github.com/MCC-Software-Neko/neko-shell-agent
2. 点击绿色"Code"按钮
3. 选择"Download ZIP"
4. 解压到你想要的目录
5. 进入解压后的文件夹

## 📦 步骤4: 安装依赖

在项目目录中运行：
```cmd
npm install
```

这可能需要几分钟时间，请耐心等待。

## ⚙️ 步骤5: 配置环境变量

1. 复制示例配置文件：
```cmd
copy .env.example .env
```

2. 编辑`.env`文件（使用记事本或您喜欢的编辑器）：
```
OPENAI_API_URL=https://api.openai.com/v1
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-3.5-turbo
```

### 获取AI API密钥

您需要从AI服务提供商获取API密钥：

- **OpenAI**: https://platform.openai.com/api-keys
- **硅基流动**: https://siliconflow.cn/
- **通义千问**: https://dashscope.aliyun.com/
- **智谱AI**: https://open.bigmodel.cn/
- **月之暗面**: https://platform.moonshot.cn/
- **百川AI**: https://platform.baichuan-ai.com/

## 🔐 步骤6: 设置Web访问密码（可选）

如果您希望保护Web界面，可以设置访问密码：

```cmd
npm run cli
```

在CLI界面中输入：
```
setpass
```

按提示设置密码。

## 🚀 步骤7: 运行程序

### CLI模式
```cmd
npm run cli
```

### Web模式
```cmd
npm run web
```

然后在浏览器中访问：http://localhost:3000

### 查看系统信息
```cmd
npm run info
```

## 🛠️ 常见问题

### 问题1：npm install失败
**解决方案：**
1. 清理npm缓存：`npm cache clean --force`
2. 删除`node_modules`文件夹和`package-lock.json`
3. 重新运行：`npm install`

### 问题2：端口被占用
**解决方案：**
1. 查找占用端口的进程：`netstat -ano | findstr :3000`
2. 终止进程：`taskkill /PID <进程ID> /F`
3. 或者修改端口（在代码中）

### 问题3：权限错误
**解决方案：**
1. 以管理员身份运行命令提示符
2. 或者使用：`npm install --no-optional`

### 问题4：命令输出乱码
**原因：** Windows系统编码问题
**解决方案：**
1. 设置控制台为UTF-8编码：
```cmd
chcp 65001
```
2. 或者在PowerShell中运行：
```powershell
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
```
3. 项目已自动处理大部分编码问题，如仍有乱码请报告Issue

### 问题5：Git克隆失败
**解决方案：**
1. 检查网络连接
2. 尝试使用HTTPS：`git clone https://github.com/MCC-Software-Neko/neko-shell-agent.git`
3. 或直接下载ZIP文件

## 🔄 更新程序

```cmd
git pull
npm install
```

## 📚 更多帮助

- [macOS安装教程](./macos-help.md)
- [Linux安装教程](./linux-help.md)
- [Termux安装教程](./termux-help.md)
- [项目主页](../README.md)

---

💡 **提示**：如果遇到其他问题，请查看项目的Issue页面或创建新的Issue。
