const { spawn } = require('child_process');
const EventEmitter = require('events');

class CommandExecutor extends EventEmitter {
    constructor() {
        super();
        this.currentProcess = null;
        this.isRunning = false;
    }

    async executeCommand(command, options = {}) {
        return new Promise((resolve, reject) => {
            if (this.isRunning) {
                reject(new Error('已有命令正在执行中'));
                return;
            }

            // 解析命令
            const args = this.parseCommand(command);
            const cmd = args.shift();

            this.isRunning = true;
            this.emit('start', { command, timestamp: new Date() });

            // 创建子进程
            this.currentProcess = spawn(cmd, args, {
                shell: true,
                stdio: ['pipe', 'pipe', 'pipe'],
                ...options
            });

            let stdout = '';
            let stderr = '';
            let hasUserInteraction = false;

            // 监听输出
            this.currentProcess.stdout.on('data', (data) => {
                const output = data.toString();
                stdout += output;
                
                // 检测是否需要用户交互
                if (this.detectUserInteraction(output)) {
                    hasUserInteraction = true;
                    this.emit('userInteractionNeeded', {
                        output: output,
                        fullOutput: stdout
                    });
                }

                this.emit('stdout', output);
            });

            this.currentProcess.stderr.on('data', (data) => {
                const output = data.toString();
                stderr += output;
                this.emit('stderr', output);
            });

            this.currentProcess.on('close', (code) => {
                this.isRunning = false;
                this.currentProcess = null;

                const result = {
                    command,
                    exitCode: code,
                    stdout,
                    stderr,
                    hasUserInteraction,
                    timestamp: new Date(),
                    success: code === 0
                };

                this.emit('complete', result);
                resolve(result);
            });

            this.currentProcess.on('error', (error) => {
                this.isRunning = false;
                this.currentProcess = null;
                
                const result = {
                    command,
                    error: error.message,
                    timestamp: new Date(),
                    success: false
                };

                this.emit('error', result);
                reject(result);
            });
        });
    }

    sendInput(input) {
        if (this.currentProcess && this.isRunning) {
            this.currentProcess.stdin.write(input + '\n');
            return true;
        }
        return false;
    }

    killProcess() {
        if (this.currentProcess && this.isRunning) {
            this.currentProcess.kill('SIGTERM');
            setTimeout(() => {
                if (this.currentProcess && this.isRunning) {
                    this.currentProcess.kill('SIGKILL');
                }
            }, 5000);
            return true;
        }
        return false;
    }

    parseCommand(command) {
        // 简单的命令解析，支持引号
        const args = [];
        let current = '';
        let inQuotes = false;
        let quoteChar = '';

        for (let i = 0; i < command.length; i++) {
            const char = command[i];
            
            if ((char === '"' || char === "'") && !inQuotes) {
                inQuotes = true;
                quoteChar = char;
            } else if (char === quoteChar && inQuotes) {
                inQuotes = false;
                quoteChar = '';
            } else if (char === ' ' && !inQuotes) {
                if (current.trim()) {
                    args.push(current.trim());
                    current = '';
                }
            } else {
                current += char;
            }
        }

        if (current.trim()) {
            args.push(current.trim());
        }

        return args;
    }

    detectUserInteraction(output) {
        const interactionPatterns = [
            /password:/i,
            /enter/i,
            /confirm/i,
            /\[y\/n\]/i,
            /\[yes\/no\]/i,
            /continue\?/i,
            /press any key/i,
            /waiting for input/i,
            /请输入/i,
            /确认/i,
            /继续/i
        ];

        return interactionPatterns.some(pattern => pattern.test(output));
    }

    getStatus() {
        return {
            isRunning: this.isRunning,
            hasActiveProcess: this.currentProcess !== null
        };
    }
}

module.exports = CommandExecutor;
