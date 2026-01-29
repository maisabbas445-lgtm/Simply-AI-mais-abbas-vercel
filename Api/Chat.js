export default async function handler(req, res) {
  // السماح لتطبيقك بإرسال الطلبات (CORS)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'يسمح بطريقة POST فقط' });
  }

  try {
    const { message } = await req.body;

    if (!message) {
      return res.status(400).json({ error: 'الرسالة مطلوبة' });
    }

    // 1. استخراج مفتاح Gemini من إعدادات Vercel
    const apiKey = process.env.GEMINI_API_KEY; // 🔥 المتغير تغير اسمه
    if (!apiKey) {
      console.error('GEMINI_API_KEY غير موجود');
      return res.status(500).json({ error: 'خطأ في إعدادات الخادم' });
    }

    // 2. إعداد الطلب لـ Google Gemini API
    const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: message
          }]
        }],
        // إعدادات إضافية تحسين الأداء (اختيارية)
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        }
      })
    });

    const data = await geminiResponse.json();

    if (!geminiResponse.ok) {
      console.error('خطأ من Gemini:', data);
      return res.status(geminiResponse.status).json({ error: data.error?.message || 'خطأ من Google AI' });
    }

    // 3. استخراج الرد من هيكل Gemini المختلف
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'لم أتلقى رداً واضحاً.';
    res.status(200).json({ reply: replyText });

  } catch (error) {
    console.error('خطأ في الخادم:', error);
    res.status(500).json({ error: 'حدث خطأ داخلي في الخادم' });
  }
}
