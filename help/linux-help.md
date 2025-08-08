# 🐧 Linux 安装教程

本教程将指导您在Linux系统上安装和配置Neko Shell Agent。

## 📋 系统要求

- Ubuntu 18.04+ / CentOS 7+ / Debian 10+ 或其他主流Linux发行版
- sudo权限
- 稳定的网络连接

## 🔧 步骤1: 安装Node.js

### Ubuntu/Debian系统

#### 方法一：使用NodeSource仓库（推荐）

```bash
# 更新包列表
sudo apt update

# 安装curl（如果尚未安装）
sudo apt install -y curl

# 添加NodeSource仓库
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -

# 安装Node.js
sudo apt install -y nodejs
```

#### 方法二：使用apt包管理器

```bash
sudo apt update
sudo apt install -y nodejs npm
```

#### 方法三：使用snap

```bash
sudo snap install node --classic
```

### CentOS/RHEL/Fedora系统

#### CentOS/RHEL 7+:

```bash
# 安装EPEL仓库
sudo yum install -y epel-release

# 添加NodeSource仓库
curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -

# 安装Node.js
sudo yum install -y nodejs npm
```

#### Fedora:

```bash
sudo dnf install -y nodejs npm
```

### Arch Linux

```bash
sudo pacman -S nodejs npm
```

### 使用Node Version Manager (nvm)

适用于所有Linux发行版：

```bash
# 安装nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 重启终端或执行
source ~/.bashrc

# 安装最新LTS版本
nvm install --lts
nvm use --lts
```

### 验证安装

```bash
node --version
npm --version
```

## 🌐 步骤2: 配置npm镜像源（中国大陆用户）

配置淘宝镜像：

```bash
npm config set registry https://registry.npmmirror.com
```

验证配置：
```bash
npm config get registry
```

## 📥 步骤3: 安装Git（如果需要）

### Ubuntu/Debian:
```bash
sudo apt install -y git
```

### CentOS/RHEL:
```bash
sudo yum install -y git
```

### Fedora:
```bash
sudo dnf install -y git
```

### Arch Linux:
```bash
sudo pacman -S git
```

## 📁 步骤4: 获取项目代码

### 方法一：使用Git（推荐）

```bash
git clone https://github.com/MCC-Software-Neko/neko-shell-agent.git
cd neko-shell-agent
```

### 方法二：下载ZIP文件

```bash
# 使用wget
wget https://github.com/MCC-Software-Neko/neko-shell-agent/archive/main.zip
unzip main.zip
cd neko-shell-agent-main

# 或使用curl
curl -L https://github.com/MCC-Software-Neko/neko-shell-agent/archive/main.zip -o main.zip
unzip main.zip
cd neko-shell-agent-main
```

## 📦 步骤5: 安装依赖

```bash
npm install
```

如果遇到权限问题：
```bash
# 设置npm全局目录权限
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.profile
source ~/.profile
```

## ⚙️ 步骤6: 配置环境变量

1. 复制示例配置文件：
```bash
cp .env.example .env
```

2. 编辑`.env`文件：
```bash
nano .env
# 或使用其他编辑器
vim .env
code .env  # 如果安装了VS Code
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

## 🔐 步骤7: 设置Web访问密码（可选）

如果您希望保护Web界面：

```bash
npm run cli
```

在CLI界面中输入：
```
setpass
```

## 🚀 步骤8: 运行程序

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

## 🔧 系统服务设置（可选）

创建systemd服务文件：

```bash
sudo tee /etc/systemd/system/neko-shell-agent.service > /dev/null <<EOF
[Unit]
Description=Neko Shell Agent
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$HOME/neko-shell-agent
ExecStart=/usr/bin/npm run web
Restart=always
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF
```

启用并启动服务：
```bash
sudo systemctl daemon-reload
sudo systemctl enable neko-shell-agent
sudo systemctl start neko-shell-agent
```

检查服务状态：
```bash
sudo systemctl status neko-shell-agent
```

## 🛠️ 常见问题

### 问题1：权限被拒绝
**解决方案：**
```bash
# 修复npm权限
sudo chown -R $(whoami) ~/.npm
```

### 问题2：端口被占用
**解决方案：**
```bash
# 查找占用端口的进程
sudo netstat -tlnp | grep :3000
# 或
sudo ss -tlnp | grep :3000

# 终止进程
sudo kill -9 <PID>
```

### 问题3：bcrypt编译失败
**解决方案：**

Ubuntu/Debian:
```bash
sudo apt install -y build-essential python3-dev
npm rebuild bcrypt --build-from-source
```

CentOS/RHEL:
```bash
sudo yum groupinstall -y "Development Tools"
sudo yum install -y python3-devel
npm rebuild bcrypt --build-from-source
```

### 问题4：防火墙阻止访问
**解决方案：**

Ubuntu (ufw):
```bash
sudo ufw allow 3000
```

CentOS/RHEL (firewalld):
```bash
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

### 问题5：内存不足
**解决方案：**
```bash
# 增加交换空间
sudo fallocate -l 1G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 永久启用
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 🔄 更新程序

```bash
git pull
npm install
```

如果使用systemd服务：
```bash
sudo systemctl restart neko-shell-agent
```

## 🧹 卸载程序

```bash
# 停止服务（如果使用systemd）
sudo systemctl stop neko-shell-agent
sudo systemctl disable neko-shell-agent
sudo rm /etc/systemd/system/neko-shell-agent.service

# 删除项目文件
rm -rf ~/neko-shell-agent

# 恢复npm配置（如果需要）
npm config delete registry
```

## 📚 更多帮助

- [Windows安装教程](./windows-help.md)
- [macOS安装教程](./macos-help.md)
- [Termux安装教程](./termux-help.md)
- [项目主页](../README.md)

---

💡 **提示**：如果遇到其他问题，请查看项目的Issue页面或创建新的Issue。
