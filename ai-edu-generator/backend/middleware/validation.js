
/**
 * التحقق من صحة البيانات التعليمية
 */
function validateEducationalContent(req, res, next) {
    const { level, subject, objective, outcomes, duration } = req.body;

    // التحقق من الحقول المطلوبة
    const requiredFields = {
        level: 'المرحلة الدراسية',
        subject: 'المادة الدراسية', 
        objective: 'هدف التعلم',
        outcomes: 'نواتج التعلم',
        duration: 'المدة الزمنية'
    };

    const missingFields = [];

    for (const [field, arabicName] of Object.entries(requiredFields)) {
        if (!req.body[field] || req.body[field].toString().trim().length === 0) {
            missingFields.push(arabicName);
        }
    }

    if (missingFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'بيانات مفقودة',
            missingFields: missingFields,
            error: `الحقول التالية مطلوبة: ${missingFields.join(', ')}`
        });
    }

    // التحقق من طول النصوص
    const textLimits = {
        subject: { max: 100, name: 'المادة الدراسية' },
        objective: { max: 500, name: 'هدف التعلم' },
        outcomes: { max: 1000, name: 'نواتج التعلم' },
        notes: { max: 1000, name: 'الملاحظات' }
    };

    for (const [field, { max, name }] of Object.entries(textLimits)) {
        if (req.body[field] && req.body[field].length > max) {
            return res.status(400).json({
                success: false,
                message: `${name} طويل جداً`,
                error: `${name} يجب أن يكون أقل من ${max} حرف`
            });
        }
    }

    // التحقق من المرحلة الدراسية
    const validLevels = [
        'المرحلة الابتدائية',
        'المرحلة الإعدادية', 
        'المرحلة الثانوية',
        'التعليم الجامعي'
    ];

    if (!validLevels.includes(level)) {
        return res.status(400).json({
            success: false,
            message: 'مرحلة دراسية غير صحيحة',
            validLevels: validLevels
        });
    }

    // التحقق من المدة الزمنية
    const durationNum = parseInt(duration);
    if (isNaN(durationNum) || durationNum < 10 || durationNum > 300) {
        return res.status(400).json({
            success: false,
            message: 'مدة زمنية غير صحيحة',
            error: 'يجب أن تكون المدة الزمنية بين 10 و 300 دقيقة'
        });
    }

    // تنظيف البيانات
    req.body.level = level.trim();
    req.body.subject = subject.trim();
    req.body.objective = objective.trim();
    req.body.outcomes = outcomes.trim();
    req.body.duration = durationNum;
    req.body.notes = req.body.notes ? req.body.notes.trim() : '';

    next();
}

module.exports = {
    validateEducationalContent
};
