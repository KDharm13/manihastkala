export default async function handler(req, res) {
  // CORS setup
  const origin = req.headers.origin;
  const isAllowedOrigin = origin && (
    origin === 'https://mani-hastkala.vercel.app' ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:') ||
    origin.endsWith('.vercel.app')
  );

  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', isAllowedOrigin ? origin : 'https://mani-hastkala.vercel.app');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // Robust parsing of request body
  let amount;
  if (req.body) {
    if (typeof req.body === 'object') {
      amount = req.body.amount;
    } else if (typeof req.body === 'string') {
      try {
        const parsed = JSON.parse(req.body);
        amount = parsed.amount;
      } catch (e) {
        // Fallback if it's a raw string containing just the number
        amount = req.body;
      }
    }
  }

  if (amount === undefined || amount === null || isNaN(Number(amount))) {
    res.status(400).json({ error: 'Valid amount is required' });
    return;
  }

  try {
    const keyId = process.env.VITE_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new Error('Razorpay credentials are not configured on the server.');
    }

    const authString = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    
    // Call Razorpay API directly via native fetch to bypass SDK version issues
    const apiResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${authString}`
      },
      body: JSON.stringify({
        amount: Math.round(Number(amount) * 100), // amount in paise
        currency: 'INR',
        receipt: `receipt_${Date.now()}`
      })
    });

    if (!apiResponse.ok) {
      throw new Error(`Razorpay API responded with status ${apiResponse.status}`);
    }

    const order = await apiResponse.json();

    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: keyId
    });
  } catch (err) {
    console.error('Error creating Razorpay order:', err);
    res.status(500).json({ error: 'Failed to create payment order' });
  }
}
