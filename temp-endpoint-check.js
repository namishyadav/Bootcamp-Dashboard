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
      const text = await r.text();
      console.log('--- ' + u + ' ---');
      console.log('status', r.status);
      console.log(text);
    } catch (e) {
      console.error('ERROR', u, e.message);
    }
  }
})();
