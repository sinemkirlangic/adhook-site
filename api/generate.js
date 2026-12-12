export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Sadece POST isteği kabul edilir.' });
    }

    const { product, benefit, audience, tone } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: 'Sunucu API anahtarı tanımlanmamış.' });
    }

    const promptText = `Sen Türkiye e-ticaret pazarını çok iyi bilen üst düzey bir Instagram reklam uzmanısın. Ürün: ${product}. Faydası: ${benefit}. Hedef Kitle: ${audience}. Ton: ${tone}. 3 başlıkta vurucu reklam paketi yaz: 1. İLK 3 SANİYE VİDEO KANCALARI (3 alternatif), 2. INSTAGRAM REKLAM METNİ, 3. 15 SANİYELİK REELS ÇEKİM PLANI.`;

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
