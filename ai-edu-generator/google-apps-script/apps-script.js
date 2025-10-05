
/**
 * Google Apps Script - مولد المحتوى التعليمي بالذكاء الاصطناعي
 * 
 * استخدم هذا السكريبت كبديل مجاني لخادم Node.js
 * يتطلب مفتاح API من OpenAI أو Gemini
 */

// إعدادات API Keys - يجب تعديلها
const CONFIG = {
  OPENAI_API_KEY: 'your-openai-api-key-here',
  GEMINI_API_KEY: 'your-gemini-api-key-here',
  USE_OPENAI_FIRST: true, // true للاستخدام OpenAI أولاً، false لـ Gemini
};

/**
 * معالج الطلبات الرئيسي
 */
function doPost(e) {
  try {
    // تعيين headers للاستجابة
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);

    // التحقق من وجود البيانات
    if (!e.postData || !e.postData.contents) {
      return createErrorResponse('لم يتم إرسال بيانات', 400);
    }

    // تحليل البيانات المرسلة
    const requestData = JSON.parse(e.postData.contents);

    // التحقق من نوع المحتوى المطلوب
    const contentType = requestData.contentType;

    if (!contentType || !['initiative', 'game', 'stem'].includes(contentType)) {
      return createErrorResponse('نوع المحتوى غير صحيح', 400);
    }

    // التحقق من البيانات المطلوبة
    const validation = validateEducationalContent(requestData);
    if (!validation.isValid) {
      return createErrorResponse(validation.message, 400);
    }

    // توليد المحتوى
    const result = generateEducationalContent(contentType, requestData);

    return createSuccessResponse(contentType, result, requestData);

  } catch (error) {
    console.error('Error in doPost:', error);
    return createErrorResponse('حدث خطأ في الخادم: ' + error.message, 500);
  }
}

/**
 * معالج طلبات GET لفحص الحالة
 */
function doGet(e) {
  try {
    const healthData = {
      success: true,
      message: 'Google Apps Script يعمل بشكل طبيعي',
      timestamp: new Date().toISOString(),
      services: {
        openai: CONFIG.OPENAI_API_KEY !== 'your-openai-api-key-here',
        gemini: CONFIG.GEMINI_API_KEY !== 'your-gemini-api-key-here'
      },
      version: '1.0.0'
    };

    return ContentService
      .createTextOutput(JSON.stringify(healthData))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return createErrorResponse('فشل في فحص الحالة', 500);
  }
}

/**
 * التحقق من صحة البيانات التعليمية
 */
function validateEducationalContent(data) {
  const required = ['level', 'subject', 'objective', 'outcomes', 'duration'];
  const missing = [];

  for (const field of required) {
    if (!data[field] || data[field].toString().trim().length === 0) {
      missing.push(field);
    }
  }

  if (missing.length > 0) {
    return {
      isValid: false,
      message: `البيانات التالية مطلوبة: ${missing.join(', ')}`
    };
  }

  // التحقق من المرحلة الدراسية
  const validLevels = [
    'المرحلة الابتدائية',
    'المرحلة الإعدادية', 
    'المرحلة الثانوية',
    'التعليم الجامعي'
  ];

  if (!validLevels.includes(data.level)) {
    return {
      isValid: false,
      message: 'مرحلة دراسية غير صحيحة'
    };
  }

  // التحقق من المدة الزمنية
  const duration = parseInt(data.duration);
  if (isNaN(duration) || duration < 10 || duration > 300) {
    return {
      isValid: false,
      message: 'يجب أن تكون المدة الزمنية بين 10 و 300 دقيقة'
    };
  }

  return { isValid: true };
}

/**
 * توليد المحتوى التعليمي
 */
function generateEducationalContent(contentType, data) {
  let prompt = '';

  switch (contentType) {
    case 'initiative':
      prompt = createInitiativePrompt(data);
      break;
    case 'game':
      prompt = createGamePrompt(data);
      break;
    case 'stem':
      prompt = createStemPrompt(data);
      break;
    default:
      throw new Error('نوع محتوى غير مدعوم');
  }

  // محاولة استخدام AI APIs
  try {
    if (CONFIG.USE_OPENAI_FIRST && CONFIG.OPENAI_API_KEY !== 'your-openai-api-key-here') {
      return callOpenAI(prompt);
    } else if (CONFIG.GEMINI_API_KEY !== 'your-gemini-api-key-here') {
      return callGemini(prompt);
    } else {
      throw new Error('لم يتم تعيين مفاتيح API');
    }
  } catch (primaryError) {
    console.error('Primary AI service failed:', primaryError);

    // محاولة الخدمة الاحتياطية
    try {
      if (CONFIG.USE_OPENAI_FIRST && CONFIG.GEMINI_API_KEY !== 'your-gemini-api-key-here') {
        return callGemini(prompt);
      } else if (CONFIG.OPENAI_API_KEY !== 'your-openai-api-key-here') {
        return callOpenAI(prompt);
      } else {
        throw primaryError;
      }
    } catch (backupError) {
      console.error('Backup AI service failed:', backupError);
      throw new Error('فشل في الاتصال بخدمات الذكاء الاصطناعي');
    }
  }
}

/**
 * إنشاء prompt للمبادرة التعليمية
 */
function createInitiativePrompt(data) {
  return `أنشئ مبادرة تعليمية شاملة باللغة العربية للمعطيات التالية:

المرحلة الدراسية: ${data.level}
المادة: ${data.subject}
هدف التعلم: ${data.objective}
نواتج التعلم: ${data.outcomes}
المدة الزمنية: ${data.duration} دقيقة
ملاحظات إضافية: ${data.notes || 'لا توجد'}

يرجى تقديم مبادرة تعليمية تتضمن:
1. عنوان المبادرة
2. وصف مفصل
3. الأهداف التعليمية (3-5 أهداف)
4. الأنشطة المقترحة (4-6 أنشطة)
5. الجدول الزمني المقترح
6. الموارد المطلوبة
7. طرق التقييم

تأكد من أن المحتوى مناسب للمرحلة الدراسية ومتوافق مع المناهج العربية.
استخدم تنسيق Markdown لتنظيم المحتوى بشكل جميل.`;
}

/**
 * إنشاء prompt للعبة التعليمية
 */
function createGamePrompt(data) {
  return `صمم لعبة تعليمية تفاعلية باللغة العربية للمعطيات التالية:

المرحلة الدراسية: ${data.level}
المادة: ${data.subject}
هدف التعلم: ${data.objective}
نواتج التعلم: ${data.outcomes}
المدة الزمنية: ${data.duration} دقيقة
ملاحظات إضافية: ${data.notes || 'لا توجد'}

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
استخدم تنسيق Markdown لتنظيم المحتوى بشكل جميل.`;
}

/**
 * إنشاء prompt لمشروع STEM
 */
function createStemPrompt(data) {
  return `اقترح مشروع STEM متكامل باللغة العربية للمعطيات التالية:

المرحلة الدراسية: ${data.level}
المادة: ${data.subject}
هدف التعلم: ${data.objective}
نواتج التعلم: ${data.outcomes}
المدة الزمنية: ${data.duration} دقيقة
ملاحظات إضافية: ${data.notes || 'لا توجد'}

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
استخدم تنسيق Markdown لتنظيم المحتوى بشكل جميل.`;
}

/**
 * استدعاء OpenAI API
 */
function callOpenAI(prompt) {
  const url = 'https://api.openai.com/v1/chat/completions';

  const systemMessage = `أنت مساعد ذكي متخصص في التعليم باللغة العربية. تقوم بإنشاء محتوى تعليمي عالي الجودة ومناسب للطلاب العرب.

يجب أن تكون إجاباتك:
- باللغة العربية الفصحى المبسطة
- مناسبة للمرحلة العمرية المحددة  
- متوافقة مع المناهج والثقافة العربية
- عملية وقابلة للتطبيق
- منظمة ومنسقة بشكل واضح
- تحتوي على أمثلة عملية

استخدم تنسيق Markdown لتنظيم المحتوى بشكل جميل.`;

  const payload = {
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: systemMessage
      },
      {
        role: 'user', 
        content: prompt
      }
    ],
    max_tokens: 2000,
    temperature: 0.7,
    top_p: 0.9
  };

  const options = {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + CONFIG.OPENAI_API_KEY,
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify(payload)
  };

  try {
    const response = UrlFetchApp.fetch(url, options);
    const data = JSON.parse(response.getContentText());

    if (data.choices && data.choices[0] && data.choices[0].message) {
      return data.choices[0].message.content.trim();
    } else {
      throw new Error('Invalid response from OpenAI');
    }
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('فشل في الاتصال بـ OpenAI: ' + error.message);
  }
}

/**
 * استدعاء Gemini API
 */
function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${CONFIG.GEMINI_API_KEY}`;

  const systemPrompt = `أنت مساعد ذكي متخصص في التعليم باللغة العربية. تقوم بإنشاء محتوى تعليمي عالي الجودة ومناسب للطلاب العرب.

يجب أن تكون إجاباتك:
- باللغة العربية الفصحى المبسطة
- مناسبة للمرحلة العمرية المحددة  
- متوافقة مع المناهج والثقافة العربية
- عملية وقابلة للتطبيق
- منظمة ومنسقة بشكل واضح
- تحتوي على أمثلة عملية

استخدم تنسيق Markdown لتنظيم المحتوى بشكل جميل.`;

  const payload = {
    contents: [{
      parts: [{
        text: systemPrompt + '\n\n' + prompt
      }]
    }],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.9,
      maxOutputTokens: 2000
    }
  };

  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify(payload)
  };

  try {
    const response = UrlFetchApp.fetch(url, options);
    const data = JSON.parse(response.getContentText());

    if (data.candidates && data.candidates[0] && 
        data.candidates[0].content && data.candidates[0].content.parts &&
        data.candidates[0].content.parts[0]) {
      return data.candidates[0].content.parts[0].text.trim();
    } else {
      throw new Error('Invalid response from Gemini');
    }
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error('فشل في الاتصال بـ Gemini: ' + error.message);
  }
}

/**
 * إنشاء استجابة نجاح
 */
function createSuccessResponse(contentType, content, originalData) {
  const response = {
    success: true,
    contentType: contentType,
    data: {
      title: extractTitle(content) || getDefaultTitle(contentType),
      content: content,
      metadata: {
        level: originalData.level,
        subject: originalData.subject,
        duration: originalData.duration,
        generatedAt: new Date().toISOString(),
        wordCount: content.split(' ').length
      }
    }
  };

  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * إنشاء استجابة خطأ
 */
function createErrorResponse(message, statusCode = 400) {
  const response = {
    success: false,
    message: message,
    statusCode: statusCode,
    timestamp: new Date().toISOString()
  };

  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * استخراج العنوان من النص المُولد
 */
function extractTitle(text) {
  const lines = text.split('\n').filter(line => line.trim());
  for (let line of lines) {
    if (line.length < 100 && line.length > 5) {
      return line.replace(/[#*-]/g, '').trim();
    }
  }
  return null;
}

/**
 * عناوين افتراضية حسب نوع المحتوى
 */
function getDefaultTitle(contentType) {
  const titles = {
    initiative: 'مبادرة تعليمية مبتكرة',
    game: 'لعبة تعليمية ممتعة',
    stem: 'مشروع STEM متكامل'
  };

  return titles[contentType] || 'محتوى تعليمي';
}
