// Same-origin relay for reference word audio, used only when the browser blocks the direct download (CORS).
export default async function handler(req, res) {
  try {
    const u = new URL(String(req.query.u || ''));
    if (u.protocol !== 'https:' || u.hostname !== 'audio.qurancdn.com' || !u.pathname.startsWith('/wbw/')) {
      res.status(400).send('bad url'); return;
    }
    const r = await fetch(u.toString());
    if (!r.ok) { res.status(502).send('upstream ' + r.status); return; }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    res.status(200).send(buf);
  } catch { res.status(400).send('error'); }
}
