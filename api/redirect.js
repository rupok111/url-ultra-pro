import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: "https://upstash.io",
  token: "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA",
});

export default async function handler(req, res) {
  const { slug } = req.query;
  if (!slug) return res.redirect(302, '/');

  try {
    const rawData = await redis.get(`link:${slug}`);
    if (!rawData) return res.status(404).send('<h1>404 - Link Not Found</h1>');

    const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
    data.clicks = (data.clicks || 0) + 1;
    await redis.set(`link:${slug}`, JSON.stringify(data));

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>${data.title}</title>
        <meta property="og:title" content="${data.title}" />
        <meta property="og:image" content="${data.imageUrl}" />
        <meta property="og:type" content="video.other" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="${data.title}" />
        <meta name="twitter:image" content="${data.imageUrl}" />
        <meta http-equiv="refresh" content="0;url=${data.targetUrl}" />
      </head>
      <body>
        <script>window.location.replace("${data.targetUrl}");</script>
      </body>
      </html>
    `);
  } catch (error) {
    return res.redirect(302, '/');
  }
}
