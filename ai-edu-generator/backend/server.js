
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// إعدادات الحماية
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || '*', // حدد نطاق الواجهة الأمامية
    methods: ['GET', 'POST'],
    credentials: true
}));

// إعداد محدد المعدل
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 دقيقة
    max: 100, // حد أقصى 100 طلب لكل نافذة زمنية لكل IP
    message: {
        error: 'تم تجاوز الحد الأقصى للطلبات، يرجى المحاولة لاحقاً',
        retryAfter: '15 minutes'
    }
});

app.use('/api/', limiter);
app.use(express.json({ limit: '10mb' }));

// استيراد الروتات
const aiRoutes = require('./routes/ai');
const healthRoutes = require('./routes/health');

// استخدام الروتات
app.use('/api/ai', aiRoutes);
app.use('/health', healthRoutes);

// معالج الأخطاء العامة
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'حدث خطأ في الخادم',
        error: process.env.NODE_ENV === 'production' ? null : err.message
    });
});

// معالج الروتات غير الموجودة
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'الرابط غير موجود'
    });
});

app.listen(PORT, () => {
    console.log(`🚀 API Proxy Server running on port ${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
});
