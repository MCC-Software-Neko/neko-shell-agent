const si = require('systeminformation');
const { exec } = require('child_process');
const { promisify } = require('util');
const os = require('os');

const execAsync = promisify(exec);

class SystemInfo {
    constructor() {
        this.isWindows = os.platform() === 'win32';
    }

    // Windows下执行命令并处理编码
    async execWithEncoding(command) {
        if (!this.isWindows) {
            return await execAsync(command);
        }

        try {
            // Windows下设置UTF-8编码环境
            const options = {
                encoding: 'buffer',
                env: {
                    ...process.env,
                    PYTHONIOENCODING: 'utf-8'
                }
            };

            const { stdout, stderr } = await execAsync(command, options);
            
            // 处理输出编码
            const iconv = require('iconv-lite');
            
            let decodedStdout = '';
            let decodedStderr = '';
            
            if (stdout) {
                // 尝试UTF-8，失败则用GBK
                try {
                    const utf8Result = stdout.toString('utf8');
                    decodedStdout = utf8Result.includes('\uFFFD') ? 
                        iconv.decode(stdout, 'gbk') : utf8Result;
                } catch (e) {
                    decodedStdout = iconv.decode(stdout, 'gbk');
                }
            }
            
            if (stderr) {
                try {
                    const utf8Result = stderr.toString('utf8');
                    decodedStderr = utf8Result.includes('\uFFFD') ? 
                        iconv.decode(stderr, 'gbk') : utf8Result;
                } catch (e) {
                    decodedStderr = iconv.decode(stderr, 'gbk');
                }
            }

            return {
                stdout: decodedStdout,
                stderr: decodedStderr
            };
        } catch (error) {
            // 如果iconv-lite不可用，回退到普通执行
            return await execAsync(command);
        }
    }
    async getSystemInfo() {
        try {
            const [
                osInfo,
                time,
                storage,
                packageInfo,
                shellInfo
            ] = await Promise.all([
                this.getOSInfo(),
                this.getDateTime(),
                this.getStorageInfo(),
                this.getPackageInfo(),
                this.getShellInfo()
            ]);

            return {
                os: osInfo,
                datetime: time,
                storage: storage,
                packages: packageInfo,
                shell: shellInfo,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error('获取系统信息时出错:', error);
            return {
                error: '无法获取系统信息',
                timestamp: new Date().toISOString()
            };
        }
    }

    async getOSInfo() {
        try {
            const osInfo = await si.osInfo();
            const kernel = await si.system();
            
            return {
                platform: osInfo.platform,
                distro: osInfo.distro,
                release: osInfo.release,
                codename: osInfo.codename,
                kernel: osInfo.kernel,
                arch: osInfo.arch,
                hostname: osInfo.hostname,
                model: kernel.model,
                manufacturer: kernel.manufacturer
            };
        } catch (error) {
            return { error: '无法获取操作系统信息' };
        }
    }

    async getDateTime() {
        const now = new Date();
        return {
            iso: now.toISOString(),
            local: now.toLocaleString('zh-CN', {
                timeZone: 'Asia/Shanghai',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            }),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            timestamp: now.getTime()
        };
    }

    async getStorageInfo() {
        try {
            const fsSize = await si.fsSize();
            const totalStorage = fsSize.reduce((acc, fs) => {
                if (fs.mount === '/' || fs.mount.includes('C:')) {
                    return {
                        total: (fs.size / (1024 ** 3)).toFixed(2), // GB
                        used: (fs.used / (1024 ** 3)).toFixed(2),   // GB
                        available: (fs.available / (1024 ** 3)).toFixed(2), // GB
                        usagePercent: fs.use
                    };
                }
                return acc;
            }, {});

            return totalStorage;
        } catch (error) {
            return { error: '无法获取存储信息' };
        }
    }

    async getPackageInfo() {
        const packageManagers = [
            { name: 'apt', command: 'dpkg -l | wc -l', platform: ['linux'] },
            { name: 'yum', command: 'rpm -qa | wc -l', platform: ['linux'] },
            { name: 'brew', command: 'brew list | wc -l', platform: ['darwin'] },
            { name: 'choco', command: 'choco list --local-only | findstr /V "Chocolatey" | wc -l', platform: ['win32'] },
            { name: 'npm', command: 'npm list -g --depth=0 | grep -c "├──\\|└──"', platform: ['linux', 'darwin', 'win32'] }
        ];

        const results = {};
        const currentPlatform = process.platform;

        for (const pm of packageManagers) {
            if (pm.platform.includes(currentPlatform) || pm.platform.includes('all')) {
                try {
                    // 先检查包管理器是否存在
                    const checkCommand = pm.name === 'apt' ? 'which apt' : 
                                       pm.name === 'yum' ? 'which yum' :
                                       pm.name === 'brew' ? 'which brew' :
                                       pm.name === 'choco' ? 'where choco' :
                                       'which npm';
                    
                    await this.execWithEncoding(checkCommand);
                    
                    // 如果存在，获取包数量
                    const { stdout: packageOutput } = await this.execWithEncoding(pm.command);
                    const count = parseInt(packageOutput.trim()) || 0;
                    results[pm.name] = {
                        available: true,
                        count: count
                    };
                } catch (error) {
                    results[pm.name] = {
                        available: false,
                        count: 0,
                        error: '包管理器不可用或执行失败'
                    };
                }
            }
        }

        return results;
    }

    async getShellInfo() {
        try {
            const shellPath = process.env.SHELL || '/bin/sh';
            const shellName = shellPath.split('/').pop();
            
            // 获取Shell版本信息
            let version = 'unknown';
            try {
                let versionCommand;
                switch (shellName) {
                    case 'bash':
                        versionCommand = 'bash --version | head -1';
                        break;
                    case 'zsh':
                        versionCommand = 'zsh --version';
                        break;
                    case 'fish':
                        versionCommand = 'fish --version';
                        break;
                    case 'csh':
                    case 'tcsh':
                        versionCommand = 'tcsh --version | head -1';
                        break;
                    default:
                        versionCommand = `${shellName} --version 2>/dev/null || echo "version unknown"`;
                }
                
                const { stdout: versionOutput } = await this.execWithEncoding(versionCommand);
                version = versionOutput.trim().split('\n')[0];
            } catch (error) {
                // 如果获取版本失败，保持 unknown
            }

            return {
                name: shellName,
                path: shellPath,
                version: version,
                platform: process.platform,
                env: {
                    TERM: process.env.TERM || 'unknown',
                    LANG: process.env.LANG || 'unknown'
                }
            };
        } catch (error) {
            return { 
                error: '无法获取Shell信息',
                name: 'unknown',
                path: process.env.SHELL || 'unknown'
            };
        }
    }

    async refreshInfo() {
        return await this.getSystemInfo();
    }
}

module.exports = SystemInfo;
