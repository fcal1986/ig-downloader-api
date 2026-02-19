const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

/**
 * POST /api/download
 * Body: { "url": "https://www.instagram.com/reel/..." }
 * Returns: { success, downloadUrl, filename, ... }
 */
app.post('/api/download', async (req, res) => {
  const { url } = req.body;

  if (!url || !url.includes('instagram.com')) {
    return res.status(400).json({ success: false, error: 'Bitte eine gültige Instagram-URL angeben.' });
  }

  try {
    // Schritt 1: sssinstagram API aufrufen (wie im Browser-Netzwerk-Traffic sichtbar)
    const convertResponse = await axios.post(
      'https://api-wh.sssinstagram.com/api/convert',
      { url },
      {
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'https://sssinstagram.com',
          'Referer': 'https://sssinstagram.com/',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        },
        timeout: 30000,
      }
    );

    const data = convertResponse.data;

    if (!data) {
      return res.status(502).json({ success: false, error: 'Keine Daten von sssinstagram erhalten.' });
    }

    // Antwort weiterleiten
    return res.json({
      success: true,
      raw: data,           // komplette Antwort zur Analyse
      // Typische Felder je nach API-Version:
      downloadLinks: data.links || data.data || data.url || null,
    });

  } catch (err) {
    const status = err.response?.status || 500;
    const detail = err.response?.data || err.message;
    return res.status(status).json({ success: false, error: detail });
  }
});

/**
 * GET /api/health
 */
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server läuft auf http://localhost:${PORT}`));
