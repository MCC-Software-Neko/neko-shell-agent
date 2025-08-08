#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const path = require('path');
const PermissionChecker = require('./src/utils/permissionChecker');
const PasswordManager = require('./src/utils/passwordManager');

// 项目信息
const packageInfo = require('./package.json');

const program = new Command();

program
    .name('neko-shell-agent')
    .description('🐱 Neko Shell Agent - AI 驱动的智能终端助手')
    .version(packageInfo.version);

// CLI 模式
program
    .command('cli')
    .alias('c')
    .description('启动 CLI 交互模式')
    .action(async () => {
        const permissionChecker = new PermissionChecker();
        const canContinue = await permissionChecker.checkAndWarn();
        
        if (!canContinue) {
            process.exit(0);
        }
        
        console.log(chalk.blue('🐱 启动 Neko Shell Agent CLI 模式...'));
        const NekoShellCLI = require('./src/cli/index');
        const cli = new NekoShellCLI();
        await cli.interactiveMode();
    });

// Web 模式
program
    .command('web')
    .alias('w')
    .description('启动 Web 界面服务器')
    .option('-p, --port <port>', '指定端口号', '3000')
    .option('-h, --host <host>', '指定主机地址', 'localhost')
    .action(async (options) => {
        const permissionChecker = new PermissionChecker();
        const canContinue = await permissionChecker.checkAndWarn();
        
        if (!canContinue) {
            process.exit(0);
        }
        
        // 检查是否设置了Web访问密码
        const PasswordManager = require('./src/utils/passwordManager');
        const passwordManager = new PasswordManager();
        
        if (!passwordManager.hasPassword()) {
            console.log(chalk.red.bold('\n❌ 错误: 未设置Web访问密码'));
            console.log(chalk.yellow('为了安全考虑，Web界面需要设置访问密码'));
            console.log(chalk.gray('请先运行以下命令设置密码:'));
            console.log(chalk.cyan('  npm run cli'));
            console.log(chalk.gray('然后在CLI中输入:'));
            console.log(chalk.cyan('  setpass'));
            console.log(chalk.gray('\n或者直接运行:'));
            console.log(chalk.cyan('  node index.js cli'));
            process.exit(1);
        }
        
        console.log(chalk.blue('🌐 启动 Neko Shell Agent Web 服务器...'));
        process.env.PORT = options.port;
        process.env.HOST = options.host;
        
        const WebServer = require('./src/web/server');
        const server = new WebServer();
        server.start(options.port);
    });

// 系统信息
program
    .command('info')
    .alias('i')
    .description('显示系统信息')
    .action(async () => {
        const SystemInfo = require('./src/utils/systemInfo');
        const systemInfo = new SystemInfo();
        
        console.log(chalk.blue('🖥️  获取系统信息...'));
        const info = await systemInfo.getSystemInfo();
        
        if (info.error) {
            console.log(chalk.red('❌ 错误:', info.error));
            return;
        }

        console.log(chalk.blue.bold('\n📊 系统信息'));
        console.log(chalk.blue('='.repeat(50)));
        
        if (info.os && !info.os.error) {
            console.log(chalk.cyan('操作系统:'), `${info.os.distro} ${info.os.release}`);
            console.log(chalk.cyan('内核版本:'), info.os.kernel);
            console.log(chalk.cyan('架构:'), info.os.arch);
            console.log(chalk.cyan('主机名:'), info.os.hostname);
        }

        if (info.shell && !info.shell.error) {
            console.log(chalk.cyan('Shell:'), `${info.shell.name} (${info.shell.path})`);
            if (info.shell.version !== 'unknown') {
                console.log(chalk.cyan('Shell版本:'), info.shell.version);
            }
        }

        if (info.datetime) {
            console.log(chalk.cyan('当前时间:'), info.datetime.local);
        }

        if (info.storage && !info.storage.error) {
            console.log(chalk.cyan('存储空间:'), `${info.storage.available}GB 可用 / ${info.storage.total}GB 总计`);
            console.log(chalk.cyan('使用率:'), `${info.storage.usagePercent}%`);
        }

        if (info.packages) {
            console.log(chalk.cyan('软件包:'));
            Object.entries(info.packages).forEach(([pm, data]) => {
                if (data.available && data.count > 0) {
                    console.log(chalk.gray(`  ${pm}: ${data.count} 个已安装`));
                }
            });
        }
        
        console.log(chalk.blue('='.repeat(50)));
    });

// 默认行为
program
    .action(async () => {
        const permissionChecker = new PermissionChecker();
        const canContinue = await permissionChecker.checkAndWarn();
        
        if (!canContinue) {
            process.exit(0);
        }
        
        console.log(chalk.blue.bold('🐱 欢迎使用 Neko Shell Agent!'));
        console.log(chalk.gray('请使用以下命令之一:'));
        console.log(chalk.cyan('  neko-shell-agent cli   '), chalk.gray('- 启动 CLI 交互模式'));
        console.log(chalk.cyan('  neko-shell-agent web   '), chalk.gray('- 启动 Web 界面'));
        console.log(chalk.cyan('  neko-shell-agent info  '), chalk.gray('- 显示系统信息'));
        console.log(chalk.cyan('  neko-shell-agent --help'), chalk.gray('- 显示帮助信息'));
        console.log('\n' + chalk.gray('默认启动 CLI 模式...'));
        
        // 默认启动 CLI 模式
        setTimeout(async () => {
            const NekoShellCLI = require('./src/cli/index');
            const cli = new NekoShellCLI();
            await cli.interactiveMode();
        }, 1000);
    });

// 解析命令行参数
if (process.argv.length === 2) {
    // 没有参数时显示欢迎信息并启动 CLI
    program.parse(['node', 'neko-shell-agent']);
} else {
    program.parse();
}