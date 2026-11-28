const REDIS_URL = "https://mature-mammoth-225673.upstash.io";
const REDIS_TOKEN = "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA";

async function redisCmd(commandArray) {
  const res = await fetch(REDIS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commandArray),
  });
  const json = await res.json();
  return json.result;
}

export default async function handler(req, res) {
  const { slug } = req.query;
  if (!slug) return res.redirect(302, '/');

  try {
    const rawData = await redisCmd(['GET', `link:${slug}`]);
    if (!rawData) return res.status(404).send('<h1>404 - Link Not Found</h1>');

    const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
    const ua = (req.headers['user-agent'] || '').toLowerCase();

    const isBot =
      ua.includes('twitterbot') ||
      ua.includes('facebookexternalhit') ||
      ua.includes('whatsapp') ||
      ua.includes('telegrambot') ||
      ua.includes('discordbot') ||
      ua.includes('linkedinbot') ||
      ua.includes('bot') ||
      ua.includes('crawler') ||
      ua.includes('preview');

    if (!isBot) {
      data.clicks = (data.clicks || 0) + 1;
      await redisCmd(['SET', `link:${slug}`, JSON.stringify(data)]);
    }

    const safeTitle = String(data.title || '12:48').replace(/"/g, '&quot;');
    const safeImage = String(data.imageUrl || '').replace(/"/g, '&quot;');
    const safeTarget = String(data.targetUrl || '/').replace(/"/g, '&quot;');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

    const redirectScript = isBot
      ? ''
      : `<meta http-equiv="refresh" content="0;url=${safeTarget}" /><script>window.location.replace("${safeTarget}");</script>`;

    return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  <meta property="og:site_name" content="${safeTitle}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content=" " />
  <meta property="og:image" content="${safeImage}" />
  <meta property="og:image:secure_url" content="${safeImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="675" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content=" " />
  <meta name="twitter:image" content="${safeImage}" />
  <meta name="twitter:image:src" content="${safeImage}" />
  ${redirectScript}
</head>
<body style="background:#0f172a;color:#fff;font-family:sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;margin:0;">
  <p>Loading...</p>
</body>
</html>`);
  } catch (error) {
    return res.redirect(302, '/');
  }
}
