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
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { targetUrl, imageUrl, title, alias, ending, owner } = req.body;
    if (!targetUrl || !imageUrl) {
      return res.status(400).json({ error: 'Target URL and Image are required' });
    }

    const baseSlug = alias
      ? alias.trim().replace(/[^a-zA-Z0-9-_]/g, '-')
      : Math.random().toString(36).substring(2, 7);
    const fullSlug = `${baseSlug}${ending || ''}`;

    const existing = await upstashCmd(['GET', `link:${fullSlug}`]);
    if (existing) {
      return res.status(409).json({ error: 'This Custom Alias is already taken! Try another.' });
    }

    const linkData = {
      targetUrl,
      imageUrl,
      title: title || 'Watch Video',
      owner: owner || 'guest',
      clicks: 0,
      createdAt: new Date().toISOString(),
    };

    await upstashCmd(['SET', `link:${fullSlug}`, JSON.stringify(linkData)]);

    return res.status(200).json({ slug: fullSlug, data: linkData });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
