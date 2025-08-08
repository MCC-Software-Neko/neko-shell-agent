# 🍎 macOS 安装教程

本教程将指导您在macOS系统上安装和配置Neko Shell Agent。

## 📋 系统要求

- macOS 10.14 或更高版本
- Xcode命令行工具
- 稳定的网络连接

## 🔧 步骤1: 安装Node.js

### 方法一：使用Homebrew（推荐）

1. 安装Homebrew（如果尚未安装）：
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

2. 安装Node.js：
```bash
brew install node
```

### 方法二：使用Node Version Manager (nvm)

1. 安装nvm：
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
```

2. 重启终端或运行：
```bash
source ~/.bash_profile
# 或者
source ~/.zshrc
```

3. 安装最新LTS版本的Node.js：
```bash
nvm install --lts
nvm use --lts
```

### 方法三：从官网下载

1. 访问Node.js官网：https://nodejs.org/
2. 下载macOS安装包
3. 运行安装程序

### 验证安装

```bash
node --version
npm --version
```

## 🌐 步骤2: 配置npm镜像源（中国大陆用户）

配置淘宝镜像以加速下载：

```bash
npm config set registry https://registry.npmmirror.com
```

验证配置：
```bash
npm config get registry
```

## 📥 步骤3: 获取项目代码

### 方法一：使用Git（推荐）

macOS通常预装Git，如果没有：
```bash
brew install git
```

克隆项目：
```bash
git clone https://github.com/MCC-Software-Neko/neko-shell-agent.git
cd neko-shell-agent
```

### 方法二：下载ZIP文件

1. 访问：https://github.com/MCC-Software-Neko/neko-shell-agent
2. 点击绿色"Code"按钮
3. 选择"Download ZIP"
4. 解压到你想要的目录
5. 使用终端进入解压后的文件夹

## 📦 步骤4: 安装依赖

在项目目录中运行：
```bash
npm install
```

## ⚙️ 步骤5: 配置环境变量

1. 复制示例配置文件：
```bash
cp .env.example .env
```

2. 编辑`.env`文件：
```bash
nano .env
# 或者使用其他编辑器
code .env  # VS Code
vim .env   # Vim
```

配置内容：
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

```bash
npm run cli
```

在CLI界面中输入：
```
setpass
```

按提示设置密码。

## 🚀 步骤7: 运行程序

### CLI模式
```bash
npm run cli
```

### Web模式
```bash
npm run web
```

然后在浏览器中访问：http://localhost:3000

### 查看系统信息
```bash
npm run info
```

## 🛠️ 常见问题

### 问题1：Permission denied
**解决方案：**
```bash
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

### 问题2：端口被占用
**解决方案：**
```bash
# 查找占用端口的进程
lsof -ti:3000
# 终止进程
kill -9 $(lsof -ti:3000)
```

### 问题3：Xcode命令行工具缺失
**解决方案：**
```bash
xcode-select --install
```

### 问题4：Homebrew相关问题
**解决方案：**
```bash
# 更新Homebrew
brew update
# 修复权限
brew doctor
```

### 问题5：bcrypt编译失败
**解决方案：**
```bash
# 安装Python和构建工具
brew install python
npm rebuild bcrypt --build-from-source
```

## 📱 系统集成

### 创建桌面快捷方式

创建启动脚本：
```bash
cat > ~/Desktop/neko-shell-agent.command << 'EOF'
#!/bin/bash
cd ~/path/to/neko-shell-agent
npm run web
EOF

chmod +x ~/Desktop/neko-shell-agent.command
```

### 添加到PATH

将项目添加到环境变量：
```bash
echo 'export PATH="$PATH:~/path/to/neko-shell-agent"' >> ~/.zshrc
source ~/.zshrc
```

## 🔄 更新程序

```bash
git pull
npm install
```

## 🧹 卸载程序

```bash
# 删除项目文件夹
rm -rf ~/path/to/neko-shell-agent

# 恢复npm配置（如果需要）
npm config delete registry
```

## 📚 更多帮助

- [Windows安装教程](./windows-help.md)
- [Linux安装教程](./linux-help.md)
- [Termux安装教程](./termux-help.md)
- [项目主页](../README.md)

---

💡 **提示**：如果遇到其他问题，请查看项目的Issue页面或创建新的Issue。
