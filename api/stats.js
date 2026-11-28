export default async function handler(req, res) {
  const REDIS_URL = "https://mature-mammoth-225673.upstash.io";
  const REDIS_TOKEN = "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA";
  const { owner } = req.query;

  if (!owner) {
    return res.status(200).json({ totalClicks: 0, activeLinks: 0, links: [] });
  }

  try {
    const keysRes = await fetch(`${REDIS_URL}/keys/link:*`, {
      headers: { Authorization: `Bearer ${REDIS_TOKEN}` }
    });
    const keysData = await keysRes.json();
    const keys = keysData.result || [];

    if (keys.length === 0) {
      return res.status(200).json({ totalClicks: 0, activeLinks: 0, links: [] });
    }

    const mgetRes = await fetch(`${REDIS_URL}/mget`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(keys)
    });
    const mgetData = await mgetRes.json();
    const values = mgetData.result || [];

    let totalClicks = 0;
    const links = [];

    values.forEach((raw, idx) => {
      if (!raw) return;
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (data.owner === owner) {
        const slug = keys[idx].replace('link:', '');
        totalClicks += data.clicks || 0;
        links.push({ slug, ...data });
      }
    });

    links.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({
      totalClicks,
      activeLinks: links.length,
      links
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
