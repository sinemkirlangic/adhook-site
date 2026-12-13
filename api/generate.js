export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Sadece POST isteği kabul edilir.' });
    }

    const { product, benefit, audience, tone } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: 'Sunucu API anahtarı tanımlanmamış.' });
    }

    const promptText = `Sen üst düzey bir Türkiye e-ticaret performans pazarlama direktörüsün. Hiç giriş cümlesi veya açıklama yazma. Sadece aşağıdaki JSON formatında geçerli bir JSON döndür (markdown kullanma, yıldız veya diyez işareti koyma):
{
  "score": "9.4/10",
  "hooks": [
    "1. kanca cümlesi (ilk 3 saniye için çok vurucu)",
    "2. kanca cümlesi (merak uyandıran)",
    "3. kanca cümlesi (sorun odaklı)"
  ],
  "visualIdea": "Instagram gönderisi veya videosu için dikkat çekici görsel/sahne tarifi (1 cümle)",
  "adCopy": "Emojili, ikna edici, paragraflara bölünmüş Instagram sponsorlu reklam metni",
  "ctaText": "Şimdi İncele",
  "timeline": [
    { "sec": "0 - 3 Sn", "title": "Dikkat Yakalama", "desc": "Ne çekilecek ve ne söylenecek" },
    { "sec": "3 - 9 Sn", "title": "Çözüm & Kanıt", "desc": "Ürünün faydası nasıl gösterilecek" },
    { "sec": "9 - 15 Sn", "title": "Harekete Geçirme", "desc": "Kapanış ve teklif çağrısı" }
  ],
  "interests": ["İlgi Alanı 1", "İlgi Alanı 2", "İlgi Alanı 3", "İlgi Alanı 4", "İlgi Alanı 5"]
}

Ürün: ${product}
En Büyük Faydası: ${benefit}
Hedef Kitle: ${audience}
Reklam Tarzı: ${tone}`;

    const host = ["generativelanguage", "googleapis", "com"].join(".");
    const url = "https://" + host + "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(apiKey);

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: promptText }] }],
                generationConfig: { responseMimeType: "application/json" }
            })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error.message);

        const rawText = data.candidates[0].content.parts[0].text;
        const parsed = JSON.parse(rawText);
        return res.status(200).json({ result: parsed });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
