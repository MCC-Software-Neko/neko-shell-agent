const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const SystemInfo = require('../utils/systemInfo');
const AIAgent = require('../utils/aiAgent');
const CommandExecutor = require('../utils/commandExecutor');
const PermissionChecker = require('../utils/permissionChecker');
const PasswordManager = require('../utils/passwordManager');

class WebServer {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.io = socketIo(this.server, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        
        this.systemInfo = new SystemInfo();
        this.aiAgent = new AIAgent();
        this.commandExecutors = new Map(); // 每个socket连接一个执行器
        this.permissionChecker = new PermissionChecker();
        this.passwordManager = new PasswordManager();
        this.authenticatedSessions = new Set(); // 已认证的会话
        
        this.setupMiddleware();
        this.setupRoutes();
        this.setupSocketHandlers();
    }

    setupMiddleware() {
        this.app.use(express.json());
        this.app.use(cookieParser());
        
        // 身份验证中间件
        this.app.use((req, res, next) => {
            // 如果未设置密码，允许访问
            if (!this.passwordManager.hasPassword()) {
                return next();
            }
            
            // 登录页面和认证API不需要验证
            if (req.path === '/login.html' || req.path === '/api/auth' || req.path === '/api/check-auth') {
                return next();
            }
            
            // 静态资源（CSS、JS等）在登录时也需要
            if (req.path.match(/\.(css|js|png|jpg|ico)$/)) {
                return next();
            }
            
            // 检查会话认证
            const sessionId = req.headers['x-session-id'] || req.headers['X-Session-ID'] || req.cookies.sessionId;
            if (sessionId && this.authenticatedSessions.has(sessionId)) {
                return next();
            }
            
            // 重定向到登录页面
            if (req.path === '/' || req.path === '/index.html') {
                return res.redirect('/login.html');
            }
            
            return res.status(401).json({ error: '需要身份验证' });
        });
        
        this.app.use(express.static(path.join(__dirname, 'public')));
    }

    setupRoutes() {
        // 身份验证API
        this.app.post('/api/auth', async (req, res) => {
            try {
                const { password } = req.body;
                
                if (!password) {
                    return res.status(400).json({ error: '密码不能为空' });
                }
                
                const isValid = await this.passwordManager.verifyPassword(password);
                
                if (isValid) {
                    const sessionId = Date.now().toString(36) + Math.random().toString(36);
                    this.authenticatedSessions.add(sessionId);
                    
                    // 设置会话超时（24小时）
                    setTimeout(() => {
                        this.authenticatedSessions.delete(sessionId);
                    }, 24 * 60 * 60 * 1000);
                    
                    // 同时设置Cookie和返回sessionId
                    res.cookie('sessionId', sessionId, {
                        httpOnly: false, // 允许JavaScript访问，用于API请求
                        secure: false, // 在开发环境中不要求HTTPS
                        maxAge: 24 * 60 * 60 * 1000, // 24小时
                        sameSite: 'lax'
                    });
                    
                    res.json({ success: true, sessionId });
                } else {
                    res.status(401).json({ error: '密码错误' });
                }
            } catch (error) {
                res.status(500).json({ error: '身份验证失败' });
            }
        });
        
        // 检查认证状态
        this.app.get('/api/check-auth', (req, res) => {
            const hasPassword = this.passwordManager.hasPassword();
            const sessionId = req.headers['x-session-id'] || req.headers['X-Session-ID'] || req.cookies.sessionId;
            const isAuthenticated = !hasPassword || (sessionId && this.authenticatedSessions.has(sessionId));
            
            res.json({ 
                hasPassword,
                isAuthenticated,
                requiresAuth: hasPassword && !isAuthenticated
            });
        });

        // API 路由
        this.app.get('/api/system-info', async (req, res) => {
            try {
                const info = await this.systemInfo.getSystemInfo();
                // 添加权限信息
                info.permission = this.permissionChecker.getPermissionInfo();
                info.rootWarning = this.permissionChecker.getRootWarningMessage();
                res.json(info);
            } catch (error) {
                res.status(500).json({ error: '获取系统信息失败' });
            }
        });

        this.app.post('/api/generate-command', async (req, res) => {
            try {
                const { userInput } = req.body;
                const systemContext = await this.systemInfo.getSystemInfo();
                const result = await this.aiAgent.generateCommand(userInput, JSON.stringify(systemContext));
                res.json(result);
            } catch (error) {
                res.status(500).json({ error: '生成命令失败' });
            }
        });

        this.app.post('/api/explain-command', async (req, res) => {
            try {
                const { command } = req.body;
                const result = await this.aiAgent.explainCommand(command);
                res.json(result);
            } catch (error) {
                res.status(500).json({ error: '解释命令失败' });
            }
        });

        // 主页
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'public', 'index.html'));
        });
    }

    setupSocketHandlers() {
        this.io.on('connection', (socket) => {
            console.log('客户端连接:', socket.id);
            
            // 身份验证检查
            const checkAuth = () => {
                if (!this.passwordManager.hasPassword()) {
                    return true; // 未设置密码，允许访问
                }
                
                const sessionId = socket.handshake.headers['x-session-id'] || socket.handshake.headers['X-Session-ID'];
                return sessionId && this.authenticatedSessions.has(sessionId);
            };
            
            // 为每个连接创建命令执行器
            const executor = new CommandExecutor();
            this.commandExecutors.set(socket.id, executor);

            // 设置命令执行器事件监听
            executor.on('stdout', (data) => {
                socket.emit('command-output', { type: 'stdout', data });
            });

            executor.on('stderr', (data) => {
                socket.emit('command-output', { type: 'stderr', data });
            });

            executor.on('userInteractionNeeded', (data) => {
                socket.emit('user-interaction-needed', data);
            });

            executor.on('complete', (result) => {
                socket.emit('command-complete', result);
            });

            executor.on('error', (result) => {
                socket.emit('command-error', result);
            });

            // Socket 事件处理
            socket.on('get-system-info', async () => {
                if (!checkAuth()) {
                    socket.emit('auth-error', { message: '需要身份验证' });
                    return;
                }
                
                try {
                    const info = await this.systemInfo.getSystemInfo();
                    // 添加权限信息
                    info.permission = this.permissionChecker.getPermissionInfo();
                    info.rootWarning = this.permissionChecker.getRootWarningMessage();
                    socket.emit('system-info', info);
                } catch (error) {
                    socket.emit('error', { message: '获取系统信息失败' });
                }
            });

            socket.on('generate-command', async (data) => {
                if (!checkAuth()) {
                    socket.emit('auth-error', { message: '需要身份验证' });
                    return;
                }
                
                try {
                    const { userInput } = data;
                    const systemContext = await this.systemInfo.getSystemInfo();
                    const result = await this.aiAgent.generateCommand(userInput, JSON.stringify(systemContext));
                    socket.emit('command-generated', result);
                } catch (error) {
                    socket.emit('error', { message: '生成命令失败' });
                }
            });

            socket.on('explain-command', async (data) => {
                if (!checkAuth()) {
                    socket.emit('auth-error', { message: '需要身份验证' });
                    return;
                }
                
                try {
                    const { command } = data;
                    const result = await this.aiAgent.explainCommand(command);
                    socket.emit('command-explained', result);
                } catch (error) {
                    socket.emit('error', { message: '解释命令失败' });
                }
            });

            socket.on('execute-command', async (data) => {
                if (!checkAuth()) {
                    socket.emit('auth-error', { message: '需要身份验证' });
                    return;
                }
                
                try {
                    const { command } = data;
                    await executor.executeCommand(command);
                } catch (error) {
                    socket.emit('command-error', { error: error.message });
                }
            });

            socket.on('send-input', (data) => {
                const { input } = data;
                const success = executor.sendInput(input);
                socket.emit('input-sent', { success });
            });

            socket.on('kill-process', () => {
                const success = executor.killProcess();
                socket.emit('process-killed', { success });
            });

            socket.on('get-command-status', () => {
                const status = executor.getStatus();
                socket.emit('command-status', status);
            });

            socket.on('disconnect', () => {
                console.log('客户端断开连接:', socket.id);
                
                // 清理命令执行器
                const executor = this.commandExecutors.get(socket.id);
                if (executor) {
                    executor.killProcess();
                    this.commandExecutors.delete(socket.id);
                }
            });
        });
    }

    start(port = process.env.PORT || 3000) {
        this.server.listen(port, () => {
            console.log(`🌐 Web 服务器已启动: http://localhost:${port}`);
            console.log(`🐱 Neko Shell Agent Web 界面已就绪`);
        });
    }
}

// 如果直接运行此文件，启动服务器
if (require.main === module) {
    const server = new WebServer();
    server.start();
}

module.exports = WebServer;
