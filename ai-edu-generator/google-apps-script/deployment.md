# تعليمات نشر Google Apps Script

## الخطوات:

### 1. إنشاء مشروع جديد
1. اذهب إلى https://script.google.com
2. انقر على "مشروع جديد"
3. احذف الكود الموجود والصق كود `apps-script.js`

### 2. تعيين مفاتيح API
```javascript
const CONFIG = {
  OPENAI_API_KEY: 'sk-your-actual-openai-key-here',
  GEMINI_API_KEY: 'your-actual-gemini-key-here',
  USE_OPENAI_FIRST: true
};
```

### 3. حفظ المشروع
- Ctrl+S أو File → Save
- أعط اسماً للمشروع مثل "مولد المحتوى التعليمي"

### 4. النشر كـ Web App
1. انقر على "Deploy" → "New deployment"
2. اختر "Web app" كنوع النشر
3. في "Execute as": اختر "Me"
4. في "Who has access": اختر "Anyone"
5. انقر "Deploy"
6. انسخ الرابط الذي يظهر

### 5. الاستخدام
استخدم الرابط المنسوخ كـ endpoint في تطبيق الواجهة:

```javascript
// في ملف app.js للواجهة
const API_BASE_URL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';
```

### 6. اختبار السكريبت
```bash
# POST request لتوليد مبادرة
curl -X POST "YOUR_SCRIPT_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "contentType": "initiative",
    "level": "المرحلة الابتدائية",
    "subject": "العلوم",
    "objective": "تعلم الدورة المائية",
    "outcomes": "فهم مراحل الدورة المائية",
    "duration": 45
  }'

# GET request لفحص الحالة  
curl "YOUR_SCRIPT_URL"
```

## المميزات:
- ✅ مجاني تماماً
- ✅ لا يتطلب خادم
- ✅ يدعم OpenAI و Gemini
- ✅ نظام احتياطي تلقائي
- ✅ سهل النشر والإدارة

## القيود:
- ⏰ محدود بـ 6 دقائق تنفيذ لكل طلب
- 📊 حد أقصى للطلبات اليومية
- 🔄 يتطلب إعادة نشر عند التعديل

## الأمان:
- لا تشارك رابط السكريبت مع أي شخص
- احتفظ بمفاتيح API آمنة
- راجع logs في Google Apps Script للمراقبة
