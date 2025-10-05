
const axios = require('axios');

class GeminiService {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta';

        if (!this.apiKey) {
            console.warn('⚠️  GEMINI_API_KEY not found in environment variables');
        }
    }

    async generateContent(prompt, options = {}) {
        if (!this.apiKey) {
            throw new Error('Gemini API key not configured');
        }

        const systemPrompt = `أنت مساعد ذكي متخصص في التعليم باللغة العربية. تقوم بإنشاء محتوى تعليمي عالي الجودة ومناسب للطلاب العرب.

يجب أن تكون إجاباتك:
- باللغة العربية الفصحى المبسطة
- مناسبة للمرحلة العمرية المحددة  
- متوافقة مع المناهج والثقافة العربية
- عملية وقابلة للتطبيق
- منظمة ومنسقة بشكل واضح
- تحتوي على أمثلة عملية

استخدم تنسيق Markdown لتنظيم المحتوى بشكل جميل.`;

        const requestData = {
            contents: [{
                parts: [{
                    text: `${systemPrompt}\n\n${prompt}`
                }]
            }],
            generationConfig: {
                temperature: options.temperature || 0.7,
                topK: options.topK || 40,
                topP: options.topP || 0.9,
                maxOutputTokens: options.maxTokens || 2000,
            },
            safetySettings: [
                {
                    category: "HARM_CATEGORY_HARASSMENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_HATE_SPEECH", 
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                }
            ]
        };

        try {
            const response = await axios.post(
                `${this.baseURL}/models/gemini-1.5-flash-latest:generateContent?key=${this.apiKey}`,
                requestData,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    timeout: options.timeout || 30000
                }
            );

            if (response.data && response.data.candidates && response.data.candidates[0]) {
                const candidate = response.data.candidates[0];
                if (candidate.content && candidate.content.parts && candidate.content.parts[0]) {
                    return candidate.content.parts[0].text.trim();
                }
            }

            throw new Error('Invalid response format from Gemini API');

        } catch (error) {
            if (error.response) {
                const { status, data } = error.response;
                console.error(`Gemini API Error (${status}):`, data);

                if (status === 429) {
                    throw new Error('تم تجاوز حد الاستخدام المسموح، يرجى المحاولة لاحقاً');
                } else if (status === 401 || status === 403) {
                    throw new Error('مفتاح API غير صحيح أو غير مصرح');
                } else if (status === 503) {
                    throw new Error('خدمة Gemini غير متاحة حالياً');
                } else {
                    throw new Error(`خطأ في API: ${data.error?.message || 'خطأ غير معروف'}`);
                }
            } else if (error.request) {
                console.error('Network Error:', error.message);
                throw new Error('فشل في الاتصال بخدمة Gemini');
            } else {
                console.error('Gemini Service Error:', error.message);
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

module.exports = { GeminiService };
