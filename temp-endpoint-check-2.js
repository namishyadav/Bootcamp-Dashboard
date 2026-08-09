const urls = [
  'http://localhost:3001/api/dashboard/kpis',
  'http://localhost:3001/api/dashboard/revenue',
  'http://localhost:3001/api/dashboard/orders',
  'http://localhost:3001/api/dashboard/destinations',
  'http://localhost:3001/api/dashboard/products',
  'http://localhost:3001/api/dashboard/users',
  'http://localhost:3001/api/dashboard/recent-orders?limit=10',
];

(async () => {
  for (const u of urls) {
    try {
      const r = await fetch(u);
      if (!r.ok) {
        console.error('FAIL', u, r.status, await r.text());
        continue;
      }
      const text = await r.text();
      console.log('OK   ', u, 'status', r.status, 'len', text.length);
    } catch (e) {
      console.error('ERROR', u, e.message);
    }
  }
})();
