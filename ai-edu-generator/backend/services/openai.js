
const axios = require('axios');

class OpenAIService {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY;
        this.baseURL = 'https://api.openai.com/v1';

        if (!this.apiKey) {
            console.warn('⚠️  OPENAI_API_KEY not found in environment variables');
        }
    }

    async generateContent(prompt, options = {}) {
        if (!this.apiKey) {
            throw new Error('OpenAI API key not configured');
        }

        const requestData = {
            model: options.model || 'gpt-4-turbo-preview',
            messages: [
                {
                    role: 'system',
                    content: `أنت مساعد ذكي متخصص في التعليم باللغة العربية. تقوم بإنشاء محتوى تعليمي عالي الجودة ومناسب للطلاب العرب. 

يجب أن تكون إجاباتك:
- باللغة العربية الفصحى المبسطة
- مناسبة للمرحلة العمرية المحددة  
- متوافقة مع المناهج والثقافة العربية
- عملية وقابلة للتطبيق
- منظمة ومنسقة بشكل واضح
- تحتوي على أمثلة عملية

استخدم تنسيق Markdown لتنظيم المحتوى بشكل جميل.`
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: options.maxTokens || 2000,
            temperature: options.temperature || 0.7,
            top_p: options.topP || 0.9,
            frequency_penalty: options.frequencyPenalty || 0.1,
            presence_penalty: options.presencePenalty || 0.1
        };

        try {
            const response = await axios.post(
                `${this.baseURL}/chat/completions`,
                requestData,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: options.timeout || 30000
                }
            );

            if (response.data && response.data.choices && response.data.choices[0]) {
                return response.data.choices[0].message.content.trim();
            } else {
                throw new Error('Invalid response format from OpenAI API');
            }

        } catch (error) {
            if (error.response) {
                // خطأ من API
                const { status, data } = error.response;
                console.error(`OpenAI API Error (${status}):`, data);

                if (status === 429) {
                    throw new Error('تم تجاوز حد الاستخدام المسموح، يرجى المحاولة لاحقاً');
                } else if (status === 401) {
                    throw new Error('مفتاح API غير صحيح');
                } else if (status === 503) {
                    throw new Error('خدمة OpenAI غير متاحة حالياً');
                } else {
                    throw new Error(`خطأ في API: ${data.error?.message || 'خطأ غير معروف'}`);
                }
            } else if (error.request) {
                // خطأ في الشبكة
                console.error('Network Error:', error.message);
                throw new Error('فشل في الاتصال بخدمة OpenAI');
            } else {
                // خطأ آخر
                console.error('OpenAI Service Error:', error.message);
                throw new Error('حدث خطأ أثناء توليد المحتوى');
            }
        }
    }

    // إنشاء تلخيص للنص
    async summarize(text, maxLength = 500) {
        const prompt = `لخص النص التالي في ${maxLength} كلمة أو أقل باللغة العربية:

${text}`;

        return await this.generateContent(prompt, { maxTokens: Math.floor(maxLength * 1.5) });
    }

    // تحسين النص
    async improveText(text) {
        const prompt = `حسن النص التعليمي التالي ليصبح أكثر وضوحاً وتنظيماً وفائدة للطلاب:

${text}`;

        return await this.generateContent(prompt);
    }
}

module.exports = { OpenAIService };
