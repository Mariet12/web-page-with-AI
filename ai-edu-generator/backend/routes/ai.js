
const express = require('express');
const router = express.Router();
const { OpenAIService } = require('../services/openai');
const { GeminiService } = require('../services/gemini');
const { validateEducationalContent } = require('../middleware/validation');

// خدمات الذكاء الاصطناعي
const openaiService = new OpenAIService();
const geminiService = new GeminiService();

/**
 * إنشاء مبادرة تعليمية
 * POST /api/ai/generate-initiative
 */
router.post('/generate-initiative', validateEducationalContent, async (req, res) => {
    try {
        const { level, subject, objective, outcomes, duration, notes } = req.body;

        const prompt = `
أنشئ مبادرة تعليمية شاملة باللغة العربية للمعطيات التالية:

المرحلة الدراسية: ${level}
المادة: ${subject}
هدف التعلم: ${objective}
نواتج التعلم: ${outcomes}
المدة الزمنية: ${duration} دقيقة
ملاحظات إضافية: ${notes || 'لا توجد'}

يرجى تقديم مبادرة تعليمية تتضمن:
1. عنوان المبادرة
2. وصف مفصل
3. الأهداف التعليمية (3-5 أهداف)
4. الأنشطة المقترحة (4-6 أنشطة)
5. الجدول الزمني المقترح
6. الموارد المطلوبة
7. طرق التقييم

تأكد من أن المحتوى مناسب للمرحلة الدراسية ومتوافق مع المناهج العربية.
`;

        let result;

        // محاولة استخدام OpenAI أولاً، ثم Gemini
        try {
            result = await openaiService.generateContent(prompt);
        } catch (openaiError) {
            console.log('OpenAI failed, trying Gemini:', openaiError.message);
            result = await geminiService.generateContent(prompt);
        }

        // تنسيق الاستجابة
        const response = {
            success: true,
            contentType: 'initiative',
            data: {
                title: extractTitle(result) || 'مبادرة تعليمية مبتكرة',
                content: result,
                metadata: {
                    level,
                    subject,
                    duration,
                    generatedAt: new Date().toISOString(),
                    wordCount: result.split(' ').length
                }
            }
        };

        res.json(response);

    } catch (error) {
        console.error('Error generating initiative:', error);
        res.status(500).json({
            success: false,
            message: 'فشل في إنشاء المبادرة التعليمية',
            error: error.message
        });
    }
});

/**
 * إنشاء لعبة تعليمية
 * POST /api/ai/generate-game
 */
router.post('/generate-game', validateEducationalContent, async (req, res) => {
    try {
        const { level, subject, objective, outcomes, duration, notes } = req.body;

        const prompt = `
صمم لعبة تعليمية تفاعلية باللغة العربية للمعطيات التالية:

المرحلة الدراسية: ${level}
المادة: ${subject}
هدف التعلم: ${objective}
نواتج التعلم: ${outcomes}
المدة الزمنية: ${duration} دقيقة
ملاحظات إضافية: ${notes || 'لا توجد'}

يرجى تصميم لعبة تعليمية تتضمن:
1. اسم اللعبة وصورتها
2. نوع اللعبة (محاكاة، لوحية، رقمية، إلخ)
3. وصف مفصل للعبة
4. قواعد اللعبة (خطوة بخطوة)
5. الأدوات والموارد المطلوبة
6. عدد المشاركين المناسب
7. الأهداف التعليمية المحققة
8. طريقة التقييم

تأكد من أن اللعبة ممتعة ومفيدة تعليمياً ومناسبة للعمر المحدد.
`;

        let result;

        try {
            result = await openaiService.generateContent(prompt);
        } catch (openaiError) {
            result = await geminiService.generateContent(prompt);
        }

        const response = {
            success: true,
            contentType: 'game',
            data: {
                title: extractTitle(result) || 'لعبة تعليمية ممتعة',
                content: result,
                metadata: {
                    level,
                    subject,
                    duration,
                    generatedAt: new Date().toISOString(),
                    wordCount: result.split(' ').length
                }
            }
        };

        res.json(response);

    } catch (error) {
        console.error('Error generating game:', error);
        res.status(500).json({
            success: false,
            message: 'فشل في إنشاء اللعبة التعليمية',
            error: error.message
        });
    }
});

/**
 * إنشاء مشروع STEM
 * POST /api/ai/generate-stem
 */
router.post('/generate-stem', validateEducationalContent, async (req, res) => {
    try {
        const { level, subject, objective, outcomes, duration, notes } = req.body;

        const prompt = `
اقترح مشروع STEM متكامل باللغة العربية للمعطيات التالية:

المرحلة الدراسية: ${level}
المادة: ${subject}
هدف التعلم: ${objective}
نواتج التعلم: ${outcomes}
المدة الزمنية: ${duration} دقيقة
ملاحظات إضافية: ${notes || 'لا توجد'}

يرجى تصميم مشروع STEM يتضمن:
1. عنوان المشروع
2. وصف عام للمشروع
3. المكون العلمي (Science)
4. المكون التكنولوجي (Technology)
5. المكون الهندسي (Engineering)
6. المكون الرياضي (Mathematics)
7. مراحل تنفيذ المشروع
8. النتائج المتوقعة
9. طرق التقييم

تأكد من ربط جميع عناصر STEM بشكل متكامل ومناسب للمرحلة العمرية.
`;

        let result;

        try {
            result = await openaiService.generateContent(prompt);
        } catch (openaiError) {
            result = await geminiService.generateContent(prompt);
        }

        const response = {
            success: true,
            contentType: 'stem',
            data: {
                title: extractTitle(result) || 'مشروع STEM مبتكر',
                content: result,
                metadata: {
                    level,
                    subject,
                    duration,
                    generatedAt: new Date().toISOString(),
                    wordCount: result.split(' ').length
                }
            }
        };

        res.json(response);

    } catch (error) {
        console.error('Error generating STEM project:', error);
        res.status(500).json({
            success: false,
            message: 'فشل في إنشاء مشروع STEM',
            error: error.message
        });
    }
});

/**
 * استخراج العنوان من النص المُولد
 */
function extractTitle(text) {
    const lines = text.split('
').filter(line => line.trim());
    for (let line of lines) {
        if (line.length < 100 && line.length > 5) {
            return line.replace(/[#*-]/g, '').trim();
        }
    }
    return null;
}

module.exports = router;
