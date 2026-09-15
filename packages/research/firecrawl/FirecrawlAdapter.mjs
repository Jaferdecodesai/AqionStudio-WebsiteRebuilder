export class FirecrawlAdapter {
  constructor(endpoint = process.env.FIRECRAWL_URL || 'http://127.0.0.1:3002') {
    this.endpoint = endpoint.replace(/\/$/, '');
  }

  async available() {
    try {
      const response = await fetch(`${this.endpoint}/`, { signal: AbortSignal.timeout(900) });
      return response.ok || response.status < 500;
    } catch { return false; }
  }

  async scrape(url) {
    const response = await fetch(`${this.endpoint}/v1/scrape`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url, formats: ['markdown', 'html', 'links'] }), signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) throw new Error(`Local Firecrawl returned ${response.status}`);
    const payload = await response.json();
    return { provider: 'firecrawl', ...payload.data };
  }
}
