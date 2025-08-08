const axios = require('axios');
require('dotenv').config();

class AIAgent {
    constructor() {
        this.apiUrl = process.env.OPENAI_API_URL || 'https://api.openai.com/v1';
        this.apiKey = process.env.OPENAI_API_KEY;
        this.model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
        
        if (!this.apiKey) {
            console.warn('警告: 未设置 OPENAI_API_KEY，请在 .env 文件中配置');
        }
    }

    async generateCommand(userInput, systemContext = '') {
        if (!this.apiKey) {
            return {
                error: '未配置 OpenAI API Key，请在 .env 文件中设置 OPENAI_API_KEY'
            };
        }

        const systemPrompt = `你是一个终端AI助手。用户会告诉你他们想要做的事情，你需要返回JSON格式的响应，包含以下字段：
{
  "explanation": "对用户请求的理解和要执行的操作说明",
  "command": "具体的终端命令",
  "riskLevel": "安全风险等级：low/medium/high",
  "riskExplanation": "风险说明和注意事项",
  "requiresConfirmation": true,
  "category": "命令类别：system/file/network/package/other"
}

系统信息: ${systemContext}

重要要求：
1. 只返回纯JSON格式，不要使用markdown代码块包装
2. 不要添加任何其他文字或解释
3. 命令应该适合当前操作系统
4. 对于危险操作，设置high风险等级
5. requiresConfirmation 始终设置为 true，所有命令都需要用户确认
6. 对于系统修改、删除文件、网络操作等设置high风险等级`;

        try {
            const response = await axios.post(
                `${this.apiUrl}/chat/completions`,
                {
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: systemPrompt
                        },
                        {
                            role: 'user',
                            content: userInput
                        }
                    ],
                    temperature: 0.3,
                    max_tokens: 1000
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const content = response.data.choices[0].message.content.trim();
            
            try {
                // 尝试提取JSON内容（如果被markdown包装）
                let jsonContent = content;
                
                // 如果内容被```json包装，提取内部JSON
                const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
                if (jsonMatch) {
                    jsonContent = jsonMatch[1];
                }
                
                // 清理可能的多余字符
                jsonContent = jsonContent.replace(/^[^{]*/, '').replace(/[^}]*$/, '');
                
                return JSON.parse(jsonContent);
            } catch (parseError) {
                console.error('解析AI响应失败:', parseError);
                console.error('原始响应:', content);
                
                // 如果JSON解析失败，尝试手动构建响应
                return {
                    error: 'AI响应格式错误，请重试',
                    explanation: '无法解析AI响应',
                    command: '',
                    riskLevel: 'high',
                    riskExplanation: '由于响应解析失败，出于安全考虑设为高风险',
                    requiresConfirmation: true,
                    category: 'other',
                    rawResponse: content
                };
            }
        } catch (error) {
            console.error('调用OpenAI API失败:', error.response?.data || error.message);
            return {
                error: 'AI服务调用失败',
                details: error.response?.data?.error?.message || error.message
            };
        }
    }

    async explainCommand(command) {
        if (!this.apiKey) {
            return {
                error: '未配置 OpenAI API Key'
            };
        }

        const prompt = `请详细解释这个终端命令的作用和可能的风险：${command}

返回JSON格式（不要使用markdown代码块）：
{
  "explanation": "命令详细说明",
  "breakdown": "命令各部分解释",
  "risks": "潜在风险分析",
  "alternatives": "更安全的替代方案（如果有）"
}`;

        try {
            const response = await axios.post(
                `${this.apiUrl}/chat/completions`,
                {
                    model: this.model,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.1,
                    max_tokens: 800
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const content = response.data.choices[0].message.content.trim();
            
            try {
                // 尝试提取JSON内容（如果被markdown包装）
                let jsonContent = content;
                
                // 如果内容被```json包装，提取内部JSON
                const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
                if (jsonMatch) {
                    jsonContent = jsonMatch[1];
                }
                
                // 清理可能的多余字符
                jsonContent = jsonContent.replace(/^[^{]*/, '').replace(/[^}]*$/, '');
                
                return JSON.parse(jsonContent);
            } catch (parseError) {
                console.error('解释命令解析失败:', parseError);
                console.error('原始响应:', content);
                return {
                    error: '命令解释解析失败',
                    explanation: '无法解析AI响应',
                    breakdown: '解析错误',
                    risks: '未知',
                    alternatives: '无',
                    rawResponse: content
                };
            }
        } catch (error) {
            return {
                error: '解释命令失败',
                details: error.message
            };
        }
    }
}

module.exports = AIAgent;
