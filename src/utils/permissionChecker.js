const os = require('os');
const readline = require('readline');
const chalk = require('chalk');

class PermissionChecker {
    constructor() {
        this.isRoot = this.checkRootPermission();
    }

    checkRootPermission() {
        // 检查是否为root用户
        if (process.platform === 'win32') {
            // Windows系统检查管理员权限
            try {
                require('child_process').execSync('net session', { stdio: 'ignore' });
                return true;
            } catch (error) {
                return false;
            }
        } else {
            // Unix/Linux/macOS系统检查
            return process.getuid && process.getuid() === 0;
        }
    }

    async checkAndWarn() {
        if (!this.isRoot) {
            return true; // 非root用户，可以继续
        }

        // 显示警告信息
        console.log(chalk.red.bold('\n⚠️  ROOT 权限警告'));
        console.log(chalk.red('='.repeat(60)));
        console.log(chalk.yellow('检测到您正在以root/管理员权限运行此程序！'));
        console.log(chalk.yellow('这可能会带来以下风险:'));
        console.log(chalk.gray('  • AI生成的命令可能会对系统造成不可逆的损害'));
        console.log(chalk.gray('  • 错误的命令可能会删除重要的系统文件'));
        console.log(chalk.gray('  • 恶意或错误的操作可能会影响整个系统的稳定性'));
        console.log(chalk.gray('  • 程序可能会访问和修改任何系统资源'));
        console.log(chalk.red('='.repeat(60)));
        console.log(chalk.yellow('建议:'));
        console.log(chalk.gray('  • 使用普通用户权限运行此程序'));
        console.log(chalk.gray('  • 仔细审查每个AI生成的命令'));
        console.log(chalk.gray('  • 对于危险操作，建议手动执行'));
        console.log(chalk.red('='.repeat(60)));

        // 询问用户是否继续
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        return new Promise((resolve) => {
            const askConfirmation = () => {
                rl.question(chalk.yellow.bold('\n您确定要继续以root权限运行吗？ (输入 "I UNDERSTAND THE RISKS" 以继续，或按Enter退出): '), (answer) => {
                    const trimmedAnswer = answer.trim();
                    
                    if (trimmedAnswer === 'I UNDERSTAND THE RISKS') {
                        console.log(chalk.green('\n✅ 已确认风险，继续启动...'));
                        rl.close();
                        resolve(true);
                    } else if (trimmedAnswer === '') {
                        console.log(chalk.blue('\n👋 程序已退出，建议使用普通用户权限重新运行'));
                        rl.close();
                        resolve(false);
                    } else {
                        console.log(chalk.red('\n❌ 输入不正确，请输入 "I UNDERSTAND THE RISKS" 或按Enter退出'));
                        askConfirmation();
                    }
                });
            };

            askConfirmation();
        });
    }

    getRootWarningMessage() {
        if (!this.isRoot) {
            return null;
        }

        return {
            type: 'warning',
            title: 'ROOT权限警告',
            message: '您正在以root权限运行程序，请谨慎操作！',
            details: [
                'AI生成的命令具有完整的系统访问权限',
                '错误的操作可能会损坏系统',
                '建议仔细审查每个命令后再执行'
            ]
        };
    }

    isRunningAsRoot() {
        return this.isRoot;
    }

    getPermissionInfo() {
        const userInfo = os.userInfo();
        const platform = process.platform;
        
        return {
            username: userInfo.username,
            uid: userInfo.uid,
            gid: userInfo.gid,
            platform: platform,
            isRoot: this.isRoot,
            homedir: userInfo.homedir
        };
    }
}

module.exports = PermissionChecker;
