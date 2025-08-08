# 贡献指南

感谢您对 Neko Shell Agent 项目的关注！我们欢迎所有形式的贡献。

## 🚀 快速开始

### 环境要求
- Node.js >= 14.0.0
- npm 或 yarn
- Git

### 本地开发设置

1. Fork 项目
```bash
git clone https://github.com/YOUR_USERNAME/neko-shell-agent.git
cd neko-shell-agent
```

2. 安装依赖
```bash
npm install
```

3. 复制环境配置
```bash
cp .env.example .env
```

4. 配置 OpenAI API（如果需要测试 AI 功能）
```bash
# 编辑 .env 文件
OPENAI_API_KEY=your_api_key_here
```

5. 启动开发
```bash
# CLI 模式
npm run cli

# Web 模式
npm run dev
```

## 📝 贡献类型

### Bug 报告
- 使用 GitHub Issues
- 提供详细的复现步骤
- 包含系统信息和错误日志
- 使用相关的标签

### 功能请求
- 在 Issues 中详细描述功能
- 解释使用场景和好处
- 考虑实现的复杂性

### 代码贡献
- Fork 项目
- 创建功能分支
- 遵循代码规范
- 编写测试（如果适用）
- 提交 Pull Request

## 🎯 开发规范

### 代码风格
- 使用 4 空格缩进
- 使用中文注释
- 变量和函数名使用 camelCase
- 类名使用 PascalCase
- 常量使用 UPPER_SNAKE_CASE

### 提交信息格式
```
类型(范围): 简短描述

详细描述（可选）

关闭的 Issue（可选）
```

类型包括：
- `feat`: 新功能
- `fix`: Bug 修复
- `docs`: 文档更新
- `style`: 代码格式化
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

示例：
```
feat(web): 添加命令历史记录功能

- 实现命令历史保存
- 添加历史记录查看界面
- 支持历史命令重新执行

Closes #123
```

### 分支规范
- `main`: 稳定版本
- `develop`: 开发分支
- `feature/*`: 功能开发
- `fix/*`: Bug 修复
- `hotfix/*`: 紧急修复

## 🧪 测试

### 运行测试
```bash
npm test
```

### 测试覆盖率
```bash
npm run test:coverage
```

### 手动测试清单
- [ ] CLI 模式正常启动
- [ ] Web 界面正常访问
- [ ] AI 命令生成功能
- [ ] 系统信息显示
- [ ] 权限检查机制
- [ ] 错误处理

## 📋 Pull Request 流程

1. **Fork 项目并创建分支**
```bash
git checkout -b feature/your-feature-name
```

2. **开发和测试**
- 编写代码
- 添加测试
- 确保所有测试通过
- 检查代码质量

3. **提交更改**
```bash
git commit -m "feat: 添加新功能"
git push origin feature/your-feature-name
```

4. **创建 Pull Request**
- 提供清晰的标题和描述
- 引用相关的 Issues
- 添加截图（如果有 UI 变更）
- 等待代码审查

5. **代码审查**
- 响应审查意见
- 进行必要的修改
- 确保 CI 通过

## 🔍 代码审查标准

### 功能性
- 功能是否按预期工作
- 是否有边界情况处理
- 错误处理是否完善

### 代码质量
- 代码是否清晰易读
- 是否遵循项目规范
- 是否有适当的注释

### 安全性
- 是否有安全风险
- 用户输入是否经过验证
- 权限检查是否完善

### 性能
- 是否有性能问题
- 内存使用是否合理
- 异步操作是否正确处理

## 📖 文档

### 文档更新
- README.md 更新
- API 文档
- 使用示例
- 配置说明

### 文档风格
- 使用清晰的中文
- 提供代码示例
- 包含截图（如果适用）
- 保持最新状态

## 🤝 社区准则

### 行为规范
- 尊重他人
- 建设性沟通
- 包容不同观点
- 帮助新贡献者

### 沟通渠道
- GitHub Issues: 问题报告和讨论
- GitHub Discussions: 一般讨论
- Pull Requests: 代码审查

## 🏷️ 版本发布

### 语义化版本
- MAJOR: 不兼容的 API 更改
- MINOR: 向后兼容的新功能
- PATCH: 向后兼容的问题修复

### 发布流程
1. 更新 CHANGELOG.md
2. 更新版本号
3. 创建 Git 标签
4. 发布 GitHub Release

## 📄 许可证

通过贡献代码，您同意您的贡献将在 CC0-1.0 许可证下发布。

## 🎉 致谢

感谢所有贡献者让 Neko Shell Agent 变得更好！

---

如有疑问，请随时在 Issues 中提问。
