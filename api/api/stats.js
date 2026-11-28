import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: "https://mature-mammoth-225673.upstash.io",
  token: "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA",
});

export default async function handler(req, res) {
  try {
    const slugs = await redis.lrange('all_links', 0, 49);
    if (!slugs || slugs.length === 0) {
      return res.status(200).json({ totalClicks: 0, activeLinks: 0, links: [] });
    }

    const uniqueSlugs = [...new Set(slugs)];
    const links = [];
    let totalClicks = 0;

    for (const slug of uniqueSlugs) {
      const raw = await redis.get(`link:${slug}`);
      if (raw) {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        parsed.slug = slug;
        totalClicks += (parsed.clicks || 0);
        links.push(parsed);
      }
    }

    return res.status(200).json({
      totalClicks,
      activeLinks: links.length,
      links,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
