// 身份验证管理
const sessionId = localStorage.getItem('sessionId');

// Socket.IO 连接，带身份验证头
const socket = io({
    extraHeaders: sessionId ? {
        'X-Session-ID': sessionId
    } : {}
});

// DOM 元素
const systemInfoEl = document.getElementById('system-info');
const userInputEl = document.getElementById('user-input');
const aiResponseEl = document.getElementById('ai-response');
const terminalEl = document.getElementById('terminal');
const connectionStatusEl = document.getElementById('connection-status');
const connectionIndicatorEl = document.getElementById('connection-indicator');

// 状态变量
let currentCommand = null;
let isCommandRunning = false;

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    checkAuthentication();
    initializeBackgroundAnimation();
    createFloatingParticles();
    loadSystemInfo();
    
    // 回车键提交
    userInputEl.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            generateCommand();
        }
    });
});

// 检查身份验证状态
async function checkAuthentication() {
    try {
        const sessionId = localStorage.getItem('sessionId');
        const response = await fetch('/api/check-auth', {
            headers: sessionId ? { 'X-Session-ID': sessionId } : {}
        });
        
        const result = await response.json();
        
        if (result.requiresAuth) {
            window.location.href = '/login.html';
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('认证检查失败:', error);
        return false;
    }
}

// Socket 事件监听
socket.on('connect', () => {
    connectionStatusEl.textContent = '已连接';
    connectionIndicatorEl.classList.remove('error');
    addTerminalOutput('✅ 已连接到服务器', 'success');
});

socket.on('disconnect', () => {
    connectionStatusEl.textContent = '连接断开';
    connectionIndicatorEl.classList.add('error');
    addTerminalOutput('❌ 与服务器连接断开', 'error');
});

socket.on('system-info', (info) => {
    displaySystemInfo(info);
});

socket.on('command-generated', (result) => {
    displayAIResponse(result);
});

socket.on('command-explained', (explanation) => {
    displayCommandExplanation(explanation);
});

socket.on('command-output', (data) => {
    addTerminalOutput(data.data, data.type);
});

socket.on('command-complete', (result) => {
    isCommandRunning = false;
    const status = result.success ? '✅ 完成' : '❌ 失败';
    addTerminalOutput(`\\n${status} (退出码: ${result.exitCode})`, 'info');
});

socket.on('command-error', (result) => {
    isCommandRunning = false;
    addTerminalOutput(`\\n❌ 错误: ${result.error}`, 'error');
});

socket.on('user-interaction-needed', (data) => {
    addTerminalOutput('\\n⚠️ 检测到需要用户交互，请手动处理', 'warning');
    addTerminalOutput(`输出: ${data.output}`, 'info');
});

socket.on('error', (error) => {
    addTerminalOutput(`❌ 错误: ${error.message}`, 'error');
});

socket.on('auth-error', (error) => {
    addTerminalOutput(`🔒 身份验证错误: ${error.message}`, 'error');
    localStorage.removeItem('sessionId');
    setTimeout(() => {
        window.location.href = '/login.html';
    }, 2000);
});

// 函数定义
function loadSystemInfo() {
    socket.emit('get-system-info');
}

function displaySystemInfo(info) {
    if (info.error) {
        systemInfoEl.innerHTML = `<div class="info-item"><span class="info-label">错误</span><span class="info-value">${info.error}</span></div>`;
        return;
    }

    let html = '';

    // 权限警告
    if (info.rootWarning) {
        html += `
            <div class="info-item" style="background: rgba(255, 107, 107, 0.2); border-left: 4px solid #ff6b6b;">
                <div style="width: 100%;">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                        <span style="font-size: 16px;">⚠️</span>
                        <span class="info-label" style="color: #ff6b6b;">${info.rootWarning.title}</span>
                    </div>
                    <div style="font-size: 0.9rem; color: #ffb3b3; margin-bottom: 8px;">
                        ${info.rootWarning.message}
                    </div>
                    <div style="font-size: 0.8rem; color: #ffcccc;">
                        ${info.rootWarning.details.map(detail => `• ${detail}`).join('<br>')}
                    </div>
                </div>
            </div>
        `;
    }

    // 用户权限信息
    if (info.permission) {
        const userColor = info.permission.isRoot ? '#ff6b6b' : '#51cf66';
        const userIcon = info.permission.isRoot ? '👑' : '👤';
        html += `
            <div class="info-item">
                <span class="info-label">${userIcon} 当前用户</span>
                <span class="info-value" style="color: ${userColor};">${info.permission.username}</span>
            </div>
        `;
    }

    // 操作系统信息
    if (info.os && !info.os.error) {
        html += `
            <div class="info-item">
                <span class="info-label">操作系统</span>
                <span class="info-value">${info.os.distro} ${info.os.release}</span>
            </div>
            <div class="info-item">
                <span class="info-label">内核</span>
                <span class="info-value">${info.os.kernel}</span>
            </div>
            <div class="info-item">
                <span class="info-label">架构</span>
                <span class="info-value">${info.os.arch}</span>
            </div>
            <div class="info-item">
                <span class="info-label">主机名</span>
                <span class="info-value">${info.os.hostname}</span>
            </div>
        `;
    }

    // Shell信息
    if (info.shell && !info.shell.error) {
        html += `
            <div class="info-item">
                <span class="info-label">Shell</span>
                <span class="info-value">${info.shell.name}</span>
            </div>
        `;
        if (info.shell.version !== 'unknown') {
            html += `
                <div class="info-item">
                    <span class="info-label">Shell版本</span>
                    <span class="info-value">${info.shell.version}</span>
                </div>
            `;
        }
    }

    // 时间信息
    if (info.datetime) {
        html += `
            <div class="info-item">
                <span class="info-label">当前时间</span>
                <span class="info-value">${info.datetime.local}</span>
            </div>
        `;
    }

    // 存储信息
    if (info.storage && !info.storage.error) {
        html += `
            <div class="info-item">
                <span class="info-label">存储空间</span>
                <span class="info-value">${info.storage.available}GB / ${info.storage.total}GB</span>
            </div>
            <div class="info-item">
                <span class="info-label">使用率</span>
                <span class="info-value">${info.storage.usagePercent}%</span>
            </div>
        `;
    }

    // 软件包信息
    if (info.packages) {
        Object.entries(info.packages).forEach(([pm, data]) => {
            if (data.available && data.count > 0) {
                html += `
                    <div class="info-item">
                        <span class="info-label">${pm.toUpperCase()} 包</span>
                        <span class="info-value">${data.count} 个</span>
                    </div>
                `;
            }
        });
    }

    systemInfoEl.innerHTML = html;
}

function generateCommand() {
    const userInput = userInputEl.value.trim();
    if (!userInput) return;

    addTerminalOutput(`🐱 > ${userInput}`, 'input');
    
    // 显示加载状态
    aiResponseEl.innerHTML = '<div class="loading"></div> AI 正在分析您的请求...';
    aiResponseEl.classList.add('show');

    socket.emit('generate-command', { userInput });
    userInputEl.value = '';
}

function displayAIResponse(result) {
    if (result.error) {
        aiResponseEl.innerHTML = `
            <div style="color: #ff6b6b;">
                <strong>❌ 错误:</strong> ${result.error}
                ${result.details ? `<br><small>${result.details}</small>` : ''}
            </div>
        `;
        return;
    }

    currentCommand = result.command;
    
    const riskClass = `risk-${result.riskLevel}`;
    
    aiResponseEl.innerHTML = `
        <div>
            <h3>🤖 AI 分析结果</h3>
            <p><strong>理解:</strong> ${result.explanation}</p>
            <div class="command-display">${result.command}</div>
            <p><strong>风险等级:</strong> <span class="risk-indicator ${riskClass}">${result.riskLevel.toUpperCase()}</span></p>
            <p><strong>风险说明:</strong> ${result.riskExplanation}</p>
            
            <div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">
                <button class="btn" onclick="explainCommand()">详细解释</button>
                <button class="btn btn-success" onclick="executeCommand()">执行命令</button>
                <button class="btn btn-danger" onclick="cancelCommand()">取消</button>
            </div>
        </div>
    `;
}

function displayCommandExplanation(explanation) {
    if (explanation.error) {
        addTerminalOutput(`❌ 解释命令失败: ${explanation.error}`, 'error');
        return;
    }

    const explanationHtml = `
        <div style="margin-top: 15px; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 8px;">
            <h4>📖 命令详细解释</h4>
            <p><strong>说明:</strong> ${explanation.explanation}</p>
            <p><strong>分解:</strong> ${explanation.breakdown}</p>
            <p><strong>风险分析:</strong> ${explanation.risks}</p>
            ${explanation.alternatives ? `<p><strong>替代方案:</strong> ${explanation.alternatives}</p>` : ''}
        </div>
    `;
    
    aiResponseEl.innerHTML += explanationHtml;
}

function executeCommand() {
    if (!currentCommand || isCommandRunning) return;

    isCommandRunning = true;
    addTerminalOutput(`\\n🚀 执行命令: ${currentCommand}`, 'info');
    socket.emit('execute-command', { command: currentCommand });
}

function explainCommand() {
    if (!currentCommand) return;
    
    // 显示加载状态
    addTerminalOutput('🔍 正在获取命令详细解释...', 'info');
    socket.emit('explain-command', { command: currentCommand });
}

function cancelCommand() {
    currentCommand = null;
    aiResponseEl.classList.remove('show');
    addTerminalOutput('❌ 命令已取消', 'warning');
}

function addTerminalOutput(text, type = 'output') {
    const timestamp = new Date().toLocaleTimeString();
    const className = type === 'error' ? 'terminal-error' : 
                     type === 'input' ? 'terminal-input' : 
                     'terminal-output';
    
    const outputEl = document.createElement('div');
    outputEl.className = className;
    outputEl.textContent = `[${timestamp}] ${text}`;
    
    terminalEl.appendChild(outputEl);
    terminalEl.scrollTop = terminalEl.scrollHeight;
}

// 背景动画
function initializeBackgroundAnimation() {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    const particles = [];
    const particleCount = 50;
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2 + 1;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.fill();
        }
    }
    
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        // 连接近距离的粒子
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 * (1 - distance / 100)})`;
                    ctx.stroke();
                }
            }
        }
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// 浮动粒子
function createFloatingParticles() {
    const container = document.querySelector('.floating-particles');
    
    function createParticle() {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
        particle.style.animationDelay = Math.random() * 2 + 's';
        
        container.appendChild(particle);
        
        // 动画结束后移除元素
        particle.addEventListener('animationend', () => {
            particle.remove();
        });
    }
    
    // 定期创建新粒子
    setInterval(createParticle, 300);
}

// 工具函数
function formatBytes(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}
