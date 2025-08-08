const fs = require('fs');
const path = require('path');

// 优先使用bcrypt，如果不可用则使用bcryptjs（Termux兼容性）
let bcrypt;
try {
    bcrypt = require('bcrypt');
} catch (error) {
    try {
        bcrypt = require('bcryptjs');
        console.log('使用bcryptjs（Termux兼容模式）');
    } catch (fallbackError) {
        throw new Error('无法加载密码哈希库，请安装bcrypt或bcryptjs');
    }
}

class PasswordManager {
    constructor() {
        this.passwordFile = path.join(__dirname, '../../.password');
        this.saltRounds = 12;
    }

    /**
     * 设置或更改Web访问密码
     * @param {string} password - 新密码
     * @returns {Promise<boolean>} 是否成功
     */
    async setPassword(password) {
        try {
            if (!password || password.length < 6) {
                throw new Error('密码至少需要6个字符');
            }

            const hashedPassword = await bcrypt.hash(password, this.saltRounds);
            fs.writeFileSync(this.passwordFile, hashedPassword, 'utf8');
            
            // 设置文件权限为只有所有者可读写
            try {
                fs.chmodSync(this.passwordFile, 0o600);
            } catch (e) {
                // Windows可能不支持chmod，忽略错误
            }
            
            return true;
        } catch (error) {
            throw new Error(`设置密码失败: ${error.message}`);
        }
    }

    /**
     * 验证密码
     * @param {string} password - 要验证的密码
     * @returns {Promise<boolean>} 是否验证成功
     */
    async verifyPassword(password) {
        try {
            if (!fs.existsSync(this.passwordFile)) {
                return false; // 未设置密码
            }

            const hashedPassword = fs.readFileSync(this.passwordFile, 'utf8');
            return await bcrypt.compare(password, hashedPassword);
        } catch (error) {
            console.error('密码验证错误:', error.message);
            return false;
        }
    }

    /**
     * 检查是否已设置密码
     * @returns {boolean} 是否已设置密码
     */
    hasPassword() {
        return fs.existsSync(this.passwordFile);
    }

    /**
     * 删除密码文件
     * @returns {boolean} 是否成功删除
     */
    removePassword() {
        try {
            if (fs.existsSync(this.passwordFile)) {
                fs.unlinkSync(this.passwordFile);
                return true;
            }
            return false;
        } catch (error) {
            console.error('删除密码失败:', error.message);
            return false;
        }
    }
}

module.exports = PasswordManager;
