const UPSTASH_URL = "https://mature-mammoth-225673.upstash.io";
const UPSTASH_TOKEN = "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA";

async function upstashCmd(commandArray) {
  const res = await fetch(`${UPSTASH_URL}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commandArray),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

export default async function handler(req, res) {
  try {
    const ownerFilter = req.query.owner || 'all';
    const keys = await upstashCmd(['KEYS', 'link:*']);
    if (!keys || keys.length === 0) {
      return res.status(200).json({ totalClicks: 0, activeLinks: 0, links: [] });
    }

    const rawValues = await upstashCmd(['MGET', ...keys]);
    let totalClicks = 0;
    const links = [];

    rawValues.forEach((raw, idx) => {
      if (!raw) return;
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (ownerFilter !== 'all' && data.owner !== ownerFilter) return;

      const slug = keys[idx].replace('link:', '');
      totalClicks += data.clicks || 0;
      links.push({ slug, ...data });
    });

    links.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({
      totalClicks,
      activeLinks: links.length,
      links,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
