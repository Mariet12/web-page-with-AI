# مولد المحتوى التعليمي بالذكاء الاصطناعي
## API Proxy Server

خادم وسيط لتوليد المحتوى التعليمي باللغة العربية باستخدام OpenAI و Gemini AI.

## المميزات

- 🎯 توليد مبادرات تعليمية شاملة
- 🎮 إنشاء ألعاب تعليمية تفاعلية  
- 🔬 تصميم مشاريع STEM متكاملة
- 🌐 دعم كامل للغة العربية (RTL)
- 🛡️ أمان وحماية متقدمة
- ⚡ أداء عالي مع تحديد المعدل
- 🔄 نظام احتياطي (OpenAI ← Gemini)

## التثبيت والإعداد

### 1. تنزيل المشروع
\`\`\`bash
git clone <repository-url>
cd edu-ai-proxy
\`\`\`

### 2. تثبيت المكتبات
\`\`\`bash
npm install
\`\`\`

### 3. إعداد متغيرات البيئة
\`\`\`bash
cp .env.example .env
\`\`\`

ثم عدّل ملف \`.env\` وأضف مفاتيح API:

\`\`\`env
OPENAI_API_KEY=sk-your-openai-key-here
GEMINI_API_KEY=your-gemini-key-here
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
\`\`\`

### 4. تشغيل الخادم

#### للتطوير (مع إعادة التشغيل التلقائي):
\`\`\`bash
npm run dev
\`\`\`

#### للإنتاج:
\`\`\`bash
npm start
\`\`\`

## الاستخدام

### API Endpoints

#### 1. إنشاء مبادرة تعليمية
\`\`\`http
POST /api/ai/generate-initiative
Content-Type: application/json

{
  "level": "المرحلة الابتدائية",
  "subject": "العلوم", 
  "objective": "تعلم الدورة المائية",
  "outcomes": "فهم مراحل الدورة المائية وأهميتها",
  "duration": 45,
  "notes": "يفضل استخدام أمثلة من البيئة المحلية"
}
\`\`\`

#### 2. إنشاء لعبة تعليمية
\`\`\`http
POST /api/ai/generate-game
Content-Type: application/json

{
  "level": "المرحلة الإعدادية",
  "subject": "الرياضيات",
  "objective": "تعلم الكسور",
  "outcomes": "قدرة الطلاب على جمع وطرح الكسور",
  "duration": 30,
  "notes": "لعبة جماعية للفصل"
}
\`\`\`

#### 3. إنشاء مشروع STEM
\`\`\`http
POST /api/ai/generate-stem
Content-Type: application/json

{
  "level": "المرحلة الثانوية",
  "subject": "الفيزياء",
  "objective": "فهم الطاقة المتجددة", 
  "outcomes": "تصميم نموذج لمولد طاقة شمسية",
  "duration": 120,
  "notes": "مشروع فصل دراسي كامل"
}
\`\`\`

#### 4. فحص حالة الخادم
\`\`\`http
GET /health
\`\`\`

### مثال على الاستجابة

\`\`\`json
{
  "success": true,
  "contentType": "initiative",
  "data": {
    "title": "مبادرة استكشاف الدورة المائية",
    "content": "## مبادرة استكشاف الدورة المائية\n\n### الوصف\nمبادرة تعليمية شاملة تهدف إلى تعليم الطلاب...",
    "metadata": {
      "level": "المرحلة الابتدائية",
      "subject": "العلوم",
      "duration": 45,
      "generatedAt": "2024-01-15T10:30:00.000Z",
      "wordCount": 542
    }
  }
}
\`\`\`

## هيكل المشروع

\`\`\`
edu-ai-proxy/
├── server.js                 # الخادم الرئيسي
├── package.json              # إعدادات المشروع
├── .env.example              # مثال متغيرات البيئة
├── routes/
│   ├── ai.js                # روتات الذكاء الاصطناعي
│   └── health.js            # روتات فحص الحالة
├── services/
│   ├── openai.js            # خدمة OpenAI
│   └── gemini.js            # خدمة Gemini
├── middleware/
│   └── validation.js        # التحقق من البيانات
└── README.md                # هذا الملف
\`\`\`

## الأمان والحماية

- 🔐 تشفير جميع الاتصالات
- 🚦 تحديد معدل الطلبات (Rate Limiting)
- ✅ التحقق من صحة البيانات المدخلة
- 🛡️ حماية من CORS والهجمات الشائعة
- 📝 تسجيل مفصل للعمليات

## المتطلبات

- Node.js 16 أو أحدث
- npm أو yarn
- مفتاح API من OpenAI أو Gemini (أو كليهما)

## الترخيص

MIT License

## المساهمة

نرحب بالمساهمات! يرجى إنشاء Pull Request أو Issue للتحسينات والإضافات.

## الدعم

للمساعدة والاستفسارات، يرجى فتح Issue في المستودع.
