export default async function handler(req, res) {
  const { slug } = req.query;
  if (!slug) return res.redirect(302, '/');

  const REDIS_URL = "https://mature-mammoth-225673.upstash.io";
  const REDIS_TOKEN = "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA";

  try {
    const getRes = await fetch(`${REDIS_URL}/get/link:${encodeURIComponent(slug)}`, {
      headers: { Authorization: `Bearer ${REDIS_TOKEN}` }
    });
    const getData = await getRes.json();
    if (!getData.result) return res.status(404).send('<h1>404 - Link Not Found</h1>');

    const data = typeof getData.result === 'string' ? JSON.parse(getData.result) : getData.result;
    const ua = (req.headers['user-agent'] || '').toLowerCase();
    const isBot = /twitterbot|facebookexternalhit|whatsapp|telegrambot|discordbot|linkedinbot|slackbot|bot|crawler|spider/i.test(ua);

    if (!isBot) {
      data.clicks = (data.clicks || 0) + 1;
      await fetch(`${REDIS_URL}/set/link:${encodeURIComponent(slug)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${REDIS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
    }

    const safeTitle = (data.title || '').replace(/"/g, '&quot;');
    const safeImg = (data.imageUrl || '').replace(/"/g, '&quot;');
    const safeTarget = (data.targetUrl || '/').replace(/"/g, '&quot;');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

    if (isBot) {
      return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${safeTitle}</title>
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:image" content="${safeImg}" />
  <meta property="og:image:secure_url" content="${safeImg}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:image" content="${safeImg}" />
  <meta name="twitter:image:src" content="${safeImg}" />
</head>
<body></body>
</html>`);
    }

    return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${safeTitle}</title>
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:image" content="${safeImg}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:image" content="${safeImg}" />
  <meta http-equiv="refresh" content="0;url=${safeTarget}" />
</head>
<body style="background:#0f172a;color:#fff;font-family:sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;">
  <script>window.location.replace("${safeTarget}");</script>
</body>
</html>`);
  } catch (error) {
    return res.redirect(302, '/');
  }
}
