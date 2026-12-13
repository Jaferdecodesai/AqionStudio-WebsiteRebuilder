const clean = (text = '') => text.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const unique = (items) => [...new Set(items.map((x) => x.trim()).filter(Boolean))];

export class DirectHtmlAdapter {
  async scrape(url) {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Only HTTP and HTTPS URLs are supported');
    if (['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(parsed.hostname)) throw new Error('Local network targets are not accepted as client sources');
    const response = await fetch(parsed, { headers: { 'user-agent': 'AqionWebRebuildAI/0.1 (+local research)' }, redirect: 'follow', signal: AbortSignal.timeout(14_000) });
    if (!response.ok) throw new Error(`Website returned ${response.status}`);
    const html = await response.text();
    const title = clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
    const description = clean(html.match(/<meta[^>]+(?:name|property)=["'](?:description|og:description)["'][^>]+content=["']([^"']+)["']/i)?.[1] || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["'](?:description|og:description)["']/i)?.[1] || '');
    const headings = unique([...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map((match) => clean(match[1]))).filter((x) => x.length > 2 && x.length < 90).slice(0, 40);
    const emails = unique([...html.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)].map((m) => m[0])).slice(0, 5);
    const phones = unique([...html.matchAll(/(?:\+?\d[\d\s().-]{7,}\d)/g)].map((m) => m[0])).slice(0, 5);
    const images = unique([...html.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)].map((m) => { try { return new URL(m[1], response.url).href; } catch { return ''; } })).slice(0, 80);
    return { provider: 'direct-html', url: response.url, title, description, headings, emails, phones, images };
  }
}
