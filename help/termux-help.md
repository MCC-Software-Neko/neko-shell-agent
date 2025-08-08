# 📱 Termux 安装教程

本教程将指导您在Termux（Android终端模拟器）中安装和配置Neko Shell Agent。

## � 快速开始（TL;DR）

```bash
# 更新Termux
pkg update && pkg upgrade

# 安装依赖
pkg install git nodejs

# 克隆项目
git clone https://github.com/MCC-Software-Neko/neko-shell-agent.git
cd neko-shell-agent

# 使用Termux优化配置
wget https://raw.githubusercontent.com/MCC-Software-Neko/neko-shell-agent/main/package-termux.json
mv package.json package.json.backup
mv package-termux.json package.json

# 安装依赖
npm install

# 配置API密钥
cp .env.example .env
nano .env  # 编辑API密钥

# 启动Web服务
npm run web
```

## �📋 系统要求

- Android 7.0+ 
- Termux应用（从F-Droid或GitHub下载）
- 稳定的网络连接
- 至少1GB可用存储空间

## 📲 步骤1: 安装Termux

### 推荐方式：F-Droid

1. 下载F-Droid：https://f-droid.org/
2. 在F-Droid中搜索并安装Termux

### 备选方式：GitHub

1. 访问：https://github.com/termux/termux-app/releases
2. 下载最新的APK文件
3. 安装APK（需要允许安装未知来源应用）

⚠️ **注意**：不建议从Google Play Store安装Termux，因为版本可能过旧。

## 🔧 步骤2: 更新Termux软件包

打开Termux并运行：

```bash
# 更新软件包列表
pkg update

# 升级已安装的软件包
pkg upgrade
```

## 📦 步骤3: 安装必要软件

```bash
# 安装基本工具
pkg install git curl wget

# 安装Node.js
pkg install nodejs

# 验证安装
node --version
npm --version
```

## 🌐 步骤4: 配置npm镜像源（中国大陆用户）

配置淘宝镜像以加速下载：

```bash
npm config set registry https://registry.npmmirror.com
```

验证配置：
```bash
npm config get registry
```

## 🔑 步骤5: 设置存储权限

为了方便文件管理，设置存储权限：

```bash
termux-setup-storage
```

这将在设备上创建一个指向外部存储的符号链接。

## 📁 步骤6: 获取项目代码

### 方法一：使用Git（推荐）

```bash
# 进入合适的目录
cd ~/storage/shared

# 克隆项目
git clone https://github.com/MCC-Software-Neko/neko-shell-agent.git
cd neko-shell-agent
```

### 方法二：下载ZIP文件

```bash
# 下载zip文件
wget https://github.com/MCC-Software-Neko/neko-shell-agent/archive/main.zip

# 安装unzip工具
pkg install unzip

# 解压文件
unzip main.zip
cd neko-shell-agent-main
```

## 📦 步骤7: 安装依赖

⚠️ **重要**：Termux环境下bcrypt库存在兼容性问题，建议使用专用配置：

### 方法一：使用Termux专用配置（推荐）

```bash
# 下载专用的package文件
wget https://raw.githubusercontent.com/MCC-Software-Neko/neko-shell-agent/main/package-termux.json

# 备份原配置并替换
mv package.json package.json.backup
mv package-termux.json package.json

# 安装依赖
npm install
```

### 方法二：手动配置

如果上述方法不可用，可以手动处理bcrypt问题：

```bash
# 先尝试正常安装
npm install

# 如果bcrypt安装失败，卸载并使用替代方案
npm uninstall bcrypt
npm install bcryptjs

# 然后安装其他依赖
npm install iconv-lite
```

### 方法三：完整编译环境（高级用户）

如果必须使用原生bcrypt，可以尝试安装完整编译环境：

```bash
# 安装编译工具链
pkg install python make clang ndk-multilib

# 配置环境变量
export ANDROID_NDK_HOME=$PREFIX/libexec/ndk

# 重试安装
npm install
```

**注意**：方法三成功率不高，且配置复杂，建议使用方法一。

## ⚙️ 步骤8: 配置环境变量

1. 复制示例配置文件：
```bash
cp .env.example .env
```

2. 编辑`.env`文件：
```bash
# 使用nano编辑器
nano .env

# 或使用vim
vim .env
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

## 🔐 步骤9: 设置Web访问密码（可选）

如果您希望保护Web界面：

```bash
npm run cli
```

在CLI界面中输入：
```
setpass
```

## 🚀 步骤10: 运行程序

### CLI模式
```bash
npm run cli
```

### Web模式
```bash
npm run web
```

然后在手机浏览器中访问：http://localhost:3000

### 查看系统信息
```bash
npm run info
```

## 📱 Termux特定设置

### 防止Termux被杀死

1. 在Termux设置中启用"获取唤醒锁"
2. 将Termux添加到电池优化白名单
3. 在后台应用管理中允许Termux后台运行

### 创建快捷启动脚本

```bash
# 创建启动脚本
cat > ~/neko-start.sh << 'EOF'
#!/bin/bash
cd ~/storage/shared/neko-shell-agent
npm run web
EOF

chmod +x ~/neko-start.sh
```

使用时只需运行：
```bash
~/neko-start.sh
```

### 后台运行

使用tmux或screen在后台运行：

```bash
# 安装tmux
pkg install tmux

# 启动tmux会话
tmux new -s neko

# 在tmux中运行
npm run web

# 断开连接（程序继续运行）
# 按 Ctrl+B 然后按 D

# 重新连接会话
tmux attach -t neko
```

## 🛠️ 常见问题

### 问题1：npm install失败
**解决方案：**
```bash
# 清理缓存
npm cache clean --force

# 安装构建工具
pkg install python make clang

# 重新安装
npm install
```

### 问题2：端口访问问题
**解决方案：**
- 确保使用http://localhost:3000而不是127.0.0.1
- 检查防火墙设置
- 尝试使用http://192.168.x.x:3000（你的局域网IP）

### 问题3：bcrypt编译失败
**现象：** npm安装时提示bcrypt编译错误
**解决方案：**
```bash
# 方法1：使用Termux专用配置（推荐）
wget https://raw.githubusercontent.com/MCC-Software-Neko/neko-shell-agent/main/package-termux.json
mv package.json package.json.backup
mv package-termux.json package.json
npm install

# 方法2：手动替换bcrypt
npm uninstall bcrypt
npm install bcryptjs

# 方法3：尝试安装编译环境
pkg install python make clang ndk-multilib
export ANDROID_NDK_HOME=$PREFIX/libexec/ndk
npm install bcrypt --build-from-source
```

### 问题4：systeminformation模块错误
**现象：** 系统信息获取失败
**解决方案：**
```bash
# Termux环境下某些系统信息可能无法获取，这是正常现象
# 程序会自动处理这些错误并继续运行
```

### 问题5：权限被拒绝
**解决方案：**
```bash
# 确保有存储权限
termux-setup-storage

# 检查文件权限
ls -la
chmod +x index.js
```

## 🔄 更新程序

```bash
cd ~/storage/shared/neko-shell-agent
git pull
npm install
```

## 🧹 卸载程序

```bash
# 删除项目文件夹
rm -rf ~/storage/shared/neko-shell-agent

# 恢复npm配置（如果需要）
npm config delete registry

# 清理npm缓存
npm cache clean --force
```

## 📲 移动端优化建议

1. **使用横屏模式**：获得更好的终端体验
2. **安装键盘应用**：如Hacker's Keyboard，提供完整的键盘功能
3. **调整字体大小**：在Termux设置中调整合适的字体大小
4. **启用硬件键盘支持**：连接蓝牙键盘以获得更好的输入体验

## 📚 更多帮助

- [Windows安装教程](./windows-help.md)
- [macOS安装教程](./macos-help.md)
- [Linux安装教程](./linux-help.md)
- [项目主页](../README.md)
- [Termux官方文档](https://termux.dev/)

---

💡 **提示**：如果遇到其他问题，请查看项目的Issue页面或创建新的Issue。
