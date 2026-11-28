import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: "https://upstash.io",
  token: "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA",
});

export default async function handler(req, res) {
  try {
    const keys = await redis.keys('link:*');
    if (!keys || keys.length === 0) {
      return res.status(200).json({ totalClicks: 0, activeLinks: 0, links: [] });
    }

    const rawValues = await redis.mget(...keys);
    let totalClicks = 0;
    const links = [];

    rawValues.forEach((raw, idx) => {
      if (!raw) return;
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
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
