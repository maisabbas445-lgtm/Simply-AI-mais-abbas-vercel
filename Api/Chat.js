export default async function handler(req, res) {
  // السماح لتطبيقك بإرسال الطلبات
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
    const { messages } = await req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'المتغير messages (مصفوفة) مطلوب' });
    }

    // 🔒 مفتاح OpenAI سيُؤخذ من إعدادات Vercel
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.error('OPENAI_API_KEY غير موجود');
      return res.status(500).json({ error: 'خطأ في إعدادات الخادم' });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: 500
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('خطأ من OpenAI:', data);
      return res.status(response.status).json({ error: data.error?.message || 'خطأ من OpenAI' });
    }

    res.status(200).json(data.choices[0].message);

  } catch (error) {
    console.error('خطأ في الخادم:', error);
    res.status(500).json({ error: 'حدث خطأ داخلي في الخادم' });
  }
}
