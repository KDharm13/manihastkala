import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'api-mock',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          // Normalize url by removing query parameters
          const urlPath = req.url.split('?')[0];
          if (urlPath === '/api/create-order' && req.method === 'POST') {
            let body = '';
            req.on('data', chunk => {
              body += chunk.toString();
            });
            req.on('end', async () => {
              try {
                const parsed = JSON.parse(body);
                const amount = parsed.amount;
                
                // Read strictly from process.env, do not hardcode credentials in code
                const keyId = process.env.VITE_RAZORPAY_KEY_ID;
                const keySecret = process.env.RAZORPAY_KEY_SECRET;

                if (!keyId || !keySecret) {
                  throw new Error('Razorpay credentials are not configured in local environment variables.');
                }

                const authString = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
                
                const apiResponse = await fetch('https://api.razorpay.com/v1/orders', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Basic ${authString}`
                  },
                  body: JSON.stringify({
                    amount: Math.round(Number(amount) * 100), // in paise
                    currency: 'INR',
                    receipt: `receipt_${Date.now()}`
                  })
                });

                if (!apiResponse.ok) {
                  throw new Error(`Razorpay API responded with status ${apiResponse.status}`);
                }

                const order = await apiResponse.json();

                res.setHeader('Content-Type', 'application/json');
                res.writeHead(200);
                res.end(JSON.stringify({
                  orderId: order.id,
                  amount: order.amount,
                  currency: order.currency,
                  keyId: keyId
                }));
              } catch (err) {
                console.error('Vite local API error:', err);
                res.setHeader('Content-Type', 'application/json');
                res.writeHead(500);
                res.end(JSON.stringify({ error: 'Failed to create payment order' }));
              }
            });
          } else {
            next();
          }
        });
      }
    }
  ],
  build: {
    sourcemap: false
  }
})
