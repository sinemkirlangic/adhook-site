export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Sadece POST isteği kabul edilir.' });
    }

    const { product, benefit, audience, tone } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: 'Sunucu API anahtarı tanımlanmamış.' });
    }

    const promptText = `Sen Türkiye e-ticaret pazarını çok iyi bilen üst düzey bir performans pazarlama ve Instagram reklam uzmanısın.
Ürün: ${product}
En Büyük Faydası: ${benefit}
Hedef Kitle: ${audience}
Reklam Tarzı: ${tone}

Bana şu 4 başlık altında çok vurucu, satış odaklı ve doğal Türkçe ile eksiksiz bir reklam paketi hazırla:
1. 🔥 İLK 3 SANİYE VİDEO KANCALARI (İzleyiciyi durduracak 3 farklı alternatif)
2. 📝 INSTAGRAM ANA REKLAM METNİ (Emojili, dikkat çekici ve harekete geçirici mesajlı)
3. 🎬 15 SANİYELİK REELS ÇEKİM SENARYOSU (Saniye saniye ne çekileceği)
4. 🎯 META REKLAM YÖNETİCİSİ HEDEF KİTLE ÖNERİLERİ (Yaş aralığı, cinsiyet ve 5 adet detaylı ilgi alanı kelimesi)`;

    const host = ["generativelanguage", "googleapis", "com"].join(".");
    const url = "https://" + host + "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(apiKey);

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error.message);

        const resultText = data.candidates[0].content.parts[0].text;
        return res.status(200).json({ result: resultText });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

