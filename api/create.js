export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const REDIS_URL = "https://mature-mammoth-225673.upstash.io";
  const REDIS_TOKEN = "gQAAAAAAA3GJAAIgcDFiNWNkNGZjMGEyMmM0YTI1OGQ0Y2IxODAyOGZmNWVjOA";

  try {
    const { targetUrl, imageUrl, title, alias, ending, owner } = req.body;
    if (!targetUrl || !imageUrl) {
      return res.status(400).json({ error: 'Target URL and Image are required' });
    }

    const baseSlug = alias
      ? alias.trim().replace(/[^a-zA-Z0-9-_]/g, '-')
      : Math.random().toString(36).substring(2, 7);
    const fullSlug = `${baseSlug}${ending || ''}`;

    const checkRes = await fetch(`${REDIS_URL}/get/link:${encodeURIComponent(fullSlug)}`, {
      headers: { Authorization: `Bearer ${REDIS_TOKEN}` }
    });
    const checkData = await checkRes.json();
    if (checkData.result) {
      return res.status(409).json({ error: 'This Custom Alias is already taken! Try another.' });
    }

    const linkData = {
      targetUrl,
      imageUrl,
      title: title || '',
      owner: owner || 'private_device',
      clicks: 0,
      createdAt: new Date().toISOString()
    };

    await fetch(`${REDIS_URL}/set/link:${encodeURIComponent(fullSlug)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(linkData)
    });

    return res.status(200).json({ slug: fullSlug, data: linkData });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
        }
