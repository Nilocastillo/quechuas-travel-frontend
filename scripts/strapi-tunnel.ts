/**
 * Demo-only public tunnel to the local Strapi, so Cloudflare Workers Builds can fetch content on push.
 *
 * A small proxy forwards only the read-only public paths (/api/*, /uploads/*) to Strapi; everything
 * else (the admin included) answers 404. A cloudflared quick tunnel then exposes the proxy at a random
 * https://*.trycloudflare.com URL, printed below: set it as STRAPI_URL in the Worker's build variables.
 * The URL changes every time this script restarts.
 *
 * Usage: bun run tunnel   (Strapi must be running on STRAPI_LOCAL_URL, default http://localhost:1337)
 */
const target = (process.env.STRAPI_LOCAL_URL ?? 'http://localhost:1337').replace(/\/$/, '');
const port = Number(process.env.TUNNEL_PROXY_PORT ?? 1338);
const allowed = /^\/(api|uploads)\//;

Bun.serve({
  port,
  async fetch(request) {
    const url = new URL(request.url);
    if (!['GET', 'HEAD'].includes(request.method) || !allowed.test(url.pathname)) {
      return new Response('Not found', { status: 404 });
    }
    const upstream = await fetch(`${target}${url.pathname}${url.search}`, {
      method: request.method,
      headers: { accept: request.headers.get('accept') ?? '*/*' },
    });
    return new Response(upstream.body, { status: upstream.status, headers: upstream.headers });
  },
});
console.log(`Proxy on http://localhost:${port} → ${target} (only /api and /uploads)`);

const tunnel = Bun.spawn(['cloudflared', 'tunnel', '--no-autoupdate', '--url', `http://localhost:${port}`], {
  stdout: 'inherit',
  stderr: 'pipe',
});

const decoder = new TextDecoder();
for await (const chunk of tunnel.stderr) {
  const text = decoder.decode(chunk);
  const match = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
  if (match) console.log(`\nSTRAPI_URL=${match[0]}\n(set it in the Worker build variables)\n`);
}
