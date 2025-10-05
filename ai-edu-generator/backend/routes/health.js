
const express = require('express');
const router = express.Router();

/**
 * فحص حالة الخادم
 * GET /health
 */
router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'الخادم يعمل بشكل طبيعي',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development'
    });
});

/**
 * فحص تفصيلي لحالة الخادم والخدمات
 * GET /health/detailed
 */
router.get('/detailed', (req, res) => {
    const memoryUsage = process.memoryUsage();

    const healthStatus = {
        success: true,
        message: 'فحص تفصيلي لحالة النظام',
        timestamp: new Date().toISOString(),
        system: {
            uptime: process.uptime(),
            platform: process.platform,
            nodeVersion: process.version,
            memory: {
                rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
                heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`,
                heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`,
                external: `${Math.round(memoryUsage.external / 1024 / 1024)} MB`
            }
        },
        services: {
            openai: {
                configured: !!process.env.OPENAI_API_KEY,
                status: process.env.OPENAI_API_KEY ? 'متاح' : 'غير مُعرَّف'
            },
            gemini: {
                configured: !!process.env.GEMINI_API_KEY,
                status: process.env.GEMINI_API_KEY ? 'متاح' : 'غير مُعرَّف'
            }
        },
        environment: {
            nodeEnv: process.env.NODE_ENV || 'development',
            port: process.env.PORT || 3000,
            frontendUrl: process.env.FRONTEND_URL || 'غير محدد'
        }
    };

    res.json(healthStatus);
});

module.exports = router;
