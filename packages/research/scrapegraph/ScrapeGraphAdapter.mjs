export class ScrapeGraphAdapter {
  constructor(endpoint = process.env.SCRAPEGRAPH_URL || '') { this.endpoint = endpoint; }
  async available() {
    if (!this.endpoint) return false;
    try { return (await fetch(`${this.endpoint.replace(/\/$/,'')}/health`, { signal: AbortSignal.timeout(900) })).ok; } catch { return false; }
  }
  async extract(page, schema) {
    if (!this.endpoint) throw new Error('SCRAPEGRAPH_URL is not configured');
    const response = await fetch(`${this.endpoint.replace(/\/$/,'')}/extract`, { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({page,schema}), signal:AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`Local ScrapeGraphAI returned ${response.status}`);
    return response.json();
  }
}
