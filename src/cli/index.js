#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const readline = require('readline');
const SystemInfo = require('../utils/systemInfo');
const AIAgent = require('../utils/aiAgent');
const CommandExecutor = require('../utils/commandExecutor');
const PasswordManager = require('../utils/passwordManager');

class NekoShellCLI {
    constructor() {
        this.systemInfo = new SystemInfo();
        this.aiAgent = new AIAgent();
        this.commandExecutor = new CommandExecutor();
        this.passwordManager = new PasswordManager();
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        this.setupEventListeners();
    }

    // 简单的加载指示器
    createSpinner(text) {
        let interval;
        const spinner = {
            start: () => {
                process.stdout.write(chalk.blue(`${text}... `));
                const frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
                let i = 0;
                interval = setInterval(() => {
                    process.stdout.write(`\r${chalk.blue(text)} ${chalk.cyan(frames[i])}`);
                    i = (i + 1) % frames.length;
                }, 100);
                return spinner;
            },
            stop: () => {
                if (interval) {
                    clearInterval(interval);
                    process.stdout.write(`\r${chalk.green(`${text} ✓`)}\n`);
                }
            },
            fail: (errorText) => {
                if (interval) {
                    clearInterval(interval);
                    process.stdout.write(`\r${chalk.red(`${errorText || text} ✗`)}\n`);
                }
            }
        };
        return spinner;
    }

    setupEventListeners() {
        this.commandExecutor.on('stdout', (data) => {
            process.stdout.write(chalk.green(data));
        });

        this.commandExecutor.on('stderr', (data) => {
            process.stderr.write(chalk.red(data));
        });

        this.commandExecutor.on('userInteractionNeeded', (data) => {
            console.log(chalk.yellow('\n⚠️  检测到命令需要用户交互，请手动接管终端操作'));
            console.log(chalk.cyan('输出内容:'), data.output);
        });

        this.commandExecutor.on('complete', (result) => {
            if (result.success) {
                console.log(chalk.green(`\n✅ 命令执行完成 (退出码: ${result.exitCode})`));
            } else {
                console.log(chalk.red(`\n❌ 命令执行失败 (退出码: ${result.exitCode})`));
            }
        });
    }

    async displaySystemInfo() {
        const spinner = this.createSpinner('获取系统信息').start();
        
        try {
            const info = await this.systemInfo.getSystemInfo();
            spinner.stop();

            console.log(chalk.blue.bold('\n🖥️  系统信息'));
            console.log(chalk.blue('='.repeat(50)));
            
            // 操作系统信息
            if (info.os && !info.os.error) {
                console.log(chalk.cyan('操作系统:'), `${info.os.distro} ${info.os.release}`);
                console.log(chalk.cyan('内核版本:'), info.os.kernel);
                console.log(chalk.cyan('架构:'), info.os.arch);
                console.log(chalk.cyan('主机名:'), info.os.hostname);
            }

            // Shell信息
            if (info.shell && !info.shell.error) {
                console.log(chalk.cyan('Shell:'), `${info.shell.name} (${info.shell.path})`);
                if (info.shell.version !== 'unknown') {
                    console.log(chalk.cyan('Shell版本:'), info.shell.version);
                }
            }

            // 时间信息
            if (info.datetime) {
                console.log(chalk.cyan('当前时间:'), info.datetime.local);
                console.log(chalk.cyan('时区:'), info.datetime.timezone);
            }

            // 存储信息
            if (info.storage && !info.storage.error) {
                console.log(chalk.cyan('存储空间:'), `${info.storage.available}GB 可用 / ${info.storage.total}GB 总计`);
                console.log(chalk.cyan('使用率:'), `${info.storage.usagePercent}%`);
            }

            // 软件包信息
            if (info.packages) {
                console.log(chalk.cyan('软件包:'));
                Object.entries(info.packages).forEach(([pm, data]) => {
                    if (data.available && data.count > 0) {
                        console.log(chalk.gray(`  ${pm}: ${data.count} 个已安装`));
                    }
                });
            }

            console.log(chalk.blue('='.repeat(50)));
        } catch (error) {
            spinner.fail('获取系统信息失败');
            console.error(chalk.red('错误:'), error.message);
        }
    }

    async interactiveMode() {
        await this.displaySystemInfo();
        console.log(chalk.green.bold('\n🐱 欢迎使用 Neko Shell Agent'));
        console.log(chalk.gray('输入您想要执行的操作，AI 将为您生成相应的命令'));
        console.log(chalk.gray('输入 "exit" 退出，"help" 查看帮助，”setpass“ 设置Web访问密码\n'));

        const askQuestion = () => {
            this.rl.question(chalk.blue('🐱 > '), async (input) => {
                const trimmedInput = input.trim();
                
                if (trimmedInput === 'exit') {
                    console.log(chalk.green('再见！'));
                    this.rl.close();
                    return;
                }
                
                if (trimmedInput === 'help') {
                    this.showHelp();
                    askQuestion();
                    return;
                }

                if (trimmedInput === 'status') {
                    await this.displaySystemInfo();
                    askQuestion();
                    return;
                }

                if (trimmedInput === 'setpass' || trimmedInput === 'setpassword') {
                    await this.setWebPassword();
                    askQuestion();
                    return;
                }

                if (!trimmedInput) {
                    askQuestion();
                    return;
                }

                await this.processUserInput(trimmedInput);
                askQuestion();
            });
        };

        askQuestion();
    }

    async processUserInput(userInput) {
        const spinner = this.createSpinner('AI 正在分析您的请求').start();
        
        try {
            // 获取系统上下文
            const systemContext = await this.systemInfo.getSystemInfo();
            const contextString = JSON.stringify(systemContext, null, 2);

            // 让 AI 生成命令
            const aiResponse = await this.aiAgent.generateCommand(userInput, contextString);
            spinner.stop();

            if (aiResponse.error) {
                console.log(chalk.red('❌ AI 服务错误:'), aiResponse.error);
                if (aiResponse.details) {
                    console.log(chalk.gray('详细信息:'), aiResponse.details);
                }
                return;
            }

            // 显示 AI 的分析结果
            console.log(chalk.blue('\n🤖 AI 分析结果:'));
            console.log(chalk.cyan('理解:'), aiResponse.explanation);
            console.log(chalk.cyan('命令:'), chalk.white.bold(aiResponse.command));
            console.log(chalk.cyan('风险等级:'), this.getRiskColor(aiResponse.riskLevel)(aiResponse.riskLevel.toUpperCase()));
            console.log(chalk.cyan('风险说明:'), aiResponse.riskExplanation);

            // 询问是否需要详细解释
            const needExplanation = await this.askConfirmation('需要详细解释此命令吗？ (y/n): ');
            if (needExplanation) {
                await this.explainCommand(aiResponse.command);
            }

            // 询问用户是否执行（所有命令都需要确认）
            const shouldExecute = await this.askConfirmation('是否执行此命令？ (y/n): ');
            if (!shouldExecute) {
                console.log(chalk.yellow('已取消执行'));
                return;
            }

            // 执行命令
            console.log(chalk.green('\n🚀 执行命令...'));
            await this.commandExecutor.executeCommand(aiResponse.command);

        } catch (error) {
            spinner.fail('处理请求时出错');
            console.error(chalk.red('错误:'), error.message);
        }
    }

    async explainCommand(command) {
        const spinner = this.createSpinner('获取命令详细解释').start();
        
        try {
            const explanation = await this.aiAgent.explainCommand(command);
            spinner.stop();

            if (explanation.error) {
                console.log(chalk.red('❌ 无法获取命令解释:'), explanation.error);
                return;
            }

            console.log(chalk.blue('\n📖 命令详细解释:'));
            console.log(chalk.cyan('说明:'), explanation.explanation);
            console.log(chalk.cyan('分解:'), explanation.breakdown);
            console.log(chalk.cyan('风险分析:'), explanation.risks);
            if (explanation.alternatives) {
                console.log(chalk.cyan('替代方案:'), explanation.alternatives);
            }
        } catch (error) {
            spinner.fail('获取命令解释失败');
            console.error(chalk.red('错误:'), error.message);
        }
    }

    async askConfirmation(question) {
        return new Promise((resolve) => {
            this.rl.question(chalk.yellow(question), (answer) => {
                resolve(answer.toLowerCase().startsWith('y'));
            });
        });
    }

    getRiskColor(riskLevel) {
        switch (riskLevel) {
            case 'low':
                return chalk.green;
            case 'medium':
                return chalk.yellow;
            case 'high':
                return chalk.red;
            default:
                return chalk.white;
        }
    }

    showHelp() {
        console.log(chalk.blue.bold('\n📚 帮助信息'));
        console.log(chalk.blue('='.repeat(30)));
        console.log(chalk.cyan('命令:'));
        console.log(chalk.gray('  exit      - 退出程序'));
        console.log(chalk.gray('  help      - 显示帮助'));
        console.log(chalk.gray('  status    - 显示系统信息'));
        console.log(chalk.gray('  setpass   - 设置Web访问密码'));
        console.log(chalk.gray('\n使用方法:'));
        console.log(chalk.gray('  直接输入您想要执行的操作，例如：'));
        console.log(chalk.gray('  "列出当前目录的文件"'));
        console.log(chalk.gray('  "检查磁盘使用情况"'));
        console.log(chalk.gray('  "更新系统软件包"'));
        console.log(chalk.blue('='.repeat(30)));
    }

    async setWebPassword() {
        return new Promise((resolve) => {
            console.log(chalk.blue.bold('\n🔐 设置Web访问密码'));
            console.log(chalk.gray('密码至少需要6个字符，用于保护Web界面访问'));
            
            // 隐藏输入的密码
            process.stdout.write(chalk.cyan('请输入新密码: '));
            process.stdin.setRawMode(true);
            process.stdin.resume();
            process.stdin.setEncoding('utf8');
            
            let password = '';
            const onData = async (char) => {
                if (char === '\u0003') { // Ctrl+C
                    process.stdout.write('\n');
                    console.log(chalk.yellow('操作已取消'));
                    process.stdin.setRawMode(false);
                    process.stdin.removeListener('data', onData);
                    resolve();
                    return;
                }
                
                if (char === '\r' || char === '\n') {
                    process.stdout.write('\n');
                    process.stdin.setRawMode(false);
                    process.stdin.removeListener('data', onData);
                    
                    if (password.length < 6) {
                        console.log(chalk.red('❌ 密码太短，至少需要6个字符'));
                        resolve();
                        return;
                    }
                    
                    try {
                        await this.passwordManager.setPassword(password);
                        console.log(chalk.green('✅ Web访问密码设置成功'));
                        console.log(chalk.gray('现在启动Web服务时将要求输入此密码'));
                    } catch (error) {
                        console.log(chalk.red('❌ 设置密码失败:'), error.message);
                    }
                    resolve();
                    return;
                }
                
                if (char === '\u007f') { // Backspace
                    if (password.length > 0) {
                        password = password.slice(0, -1);
                        process.stdout.write('\b \b');
                    }
                } else {
                    password += char;
                    process.stdout.write('*');
                }
            };
            
            process.stdin.on('data', onData);
        });
    }
}

// 如果直接运行此文件，启动交互模式
if (require.main === module) {
    (async () => {
        const cli = new NekoShellCLI();
        await cli.interactiveMode();
    })();
}

module.exports = NekoShellCLI;
