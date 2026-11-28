import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || "https://mature-mammoth-225673.upstash.io",
  token: process.env.UPSTASH_REDIS_REST_TOKEN || "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA",
});

export default async function handler(req, res) {
  const { slug } = req.query;

  if (!slug) {
    return res.redirect(302, '/');
  }

  try {
    const rawData = await redis.get(`link:${slug}`);

    if (!rawData) {
      return res.status(404).send('<h1>404 - Link Not Found</h1>');
    }

    const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;

    data.clicks = (data.clicks || 0) + 1;
    await redis.set(`link:${slug}`, JSON.stringify(data));

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${data.title}</title>
        <meta property="og:title" content="${data.title}" />
        <meta property="og:image" content="${data.imageUrl}" />
        <meta property="og:type" content="video.other" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="${data.title}" />
        <meta name="twitter:image" content="${data.imageUrl}" />
        <meta http-equiv="refresh" content="0;url=${data.targetUrl}" />
      </head>
      <body style="background:#0f172a;color:#fff;font-family:sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;">
        <p>Redirecting...</p>
        <script>window.location.replace("${data.targetUrl}");</script>
      </body>
      </html>
    `);
  } catch (error) {
    return res.redirect(302, '/');
  }
}
