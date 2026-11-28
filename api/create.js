import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || "https://mature-mammoth-225673.upstash.io",
  token: process.env.UPSTASH_REDIS_REST_TOKEN || "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA",
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { targetUrl, imageUrl, title, alias, ending } = req.body;

    if (!targetUrl || !imageUrl) {
      return res.status(400).json({ error: 'Target URL and Image are required' });
    }

    const baseSlug = alias
      ? alias.trim().replace(/[^a-zA-Z0-9-_]/g, '-')
      : Math.random().toString(36).substring(2, 7);

    const fullSlug = `${baseSlug}${ending || ''}`;

    const existing = await redis.get(`link:${fullSlug}`);
    if (existing) {
      return res.status(409).json({ error: 'This Custom Alias is already taken! Try another.' });
    }

    const linkData = {
      targetUrl,
      imageUrl,
      title: title || 'Watch Video',
      clicks: 0,
      createdAt: new Date().toISOString(),
    };

    await redis.set(`link:${fullSlug}`, JSON.stringify(linkData));

    return res.status(200).json({ slug: fullSlug, data: linkData });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
