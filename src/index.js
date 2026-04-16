/**
 * BotWatcher — Cloudflare Worker
 *
 * Sits in front of your origin. Every request is forwarded immediately;
 * bot metadata is reported to BotWatcher in a fire-and-forget background
 * task so your visitors never wait.
 *
 * Required Worker Secrets (set via Cloudflare dashboard or `wrangler secret put`):
 *   BOTWATCHER_API_KEY   — your BotWatcher API key (from Setup tab in dashboard)
 *
 * Required Worker Variables (wrangler.toml [vars] or Cloudflare dashboard):
 *   BOTWATCHER_DOMAIN    — your site domain, e.g. "example.com"
 */

export default {
  async fetch(request, env, ctx) {
    // 1. Forward the request to your origin immediately — zero added latency.
    const response = await fetch(request);

    // 2. Fire-and-forget: report hit metadata to BotWatcher.
    //    ctx.waitUntil keeps the Worker alive until the POST completes,
    //    but does NOT hold up the response to your visitor.
    ctx.waitUntil(
      (async () => {
        try {
          const url = new URL(request.url);
          await fetch("https://api.botwatcher.pro/edge", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": env.BOTWATCHER_API_KEY,
            },
            body: JSON.stringify({
              site: env.BOTWATCHER_DOMAIN,
              path: url.pathname,
              method: request.method,
              ua: request.headers.get("user-agent") || "",
              ip: request.headers.get("cf-connecting-ip") || "",
              country: request.headers.get("cf-ipcountry") || "",
              city: request.cf?.city || "",
              region: request.cf?.region || "",
              referer: request.headers.get("referer") || "",
            }),
          });
        } catch {
          // Never block your traffic — silently swallow reporting errors.
        }
      })()
    );

    return response;
  },
};
