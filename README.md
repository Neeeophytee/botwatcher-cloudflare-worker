# BotWatcher — Cloudflare Worker

A zero-latency Cloudflare Worker that reports every request to [BotWatcher](https://botwatcher.pro) for server-side AI bot detection.

## How it works

1. A visitor hits your domain.
2. The Worker forwards the request to your origin — **zero added latency**.
3. In parallel (`ctx.waitUntil`), it POSTs request metadata to `api.botwatcher.pro/edge`.
4. BotWatcher's server detects the bot and stores the hit. Classification logic never leaves BotWatcher's servers.

## Quick deploy

[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Neeeophytee/botwatcher-cloudflare-worker)

## Manual setup

### 1. Clone and configure

```bash
git clone https://github.com/Neeeophytee/botwatcher-cloudflare-worker
cd botwatcher-cloudflare-worker
```

Edit `wrangler.toml` — set `BOTWATCHER_DOMAIN` to your site domain.

### 2. Install Wrangler

```bash
npm install -g wrangler
wrangler login
```

### 3. Add your API key as a secret

Never put your API key in plain text. Store it encrypted:

```bash
wrangler secret put BOTWATCHER_API_KEY
```

Paste your API key when prompted (find it in the **Setup** tab of your BotWatcher dashboard).

### 4. Deploy

```bash
wrangler deploy
```

### 5. Route your domain

In the Cloudflare dashboard → **Websites → your domain → Workers Routes**, add:

- **Route:** `your-domain.com/*`
- **Worker:** `botwatcher-proxy`

## Environment variables

| Name | Type | Description |
|------|------|-------------|
| `BOTWATCHER_API_KEY` | Secret | Your BotWatcher API key — **always store as a Secret** |
| `BOTWATCHER_DOMAIN` | Variable | Your site domain, e.g. `example.com` |

## Testing

Send a request with a known bot user-agent to verify hits appear in your dashboard:

```bash
curl -A "GPTBot/1.0" https://your-domain.com/
```

Check the **Recent Hits** tab in your BotWatcher dashboard — the hit should appear within seconds.

You can also test the BotWatcher API endpoint directly:

```bash
curl -X POST https://api.botwatcher.pro/edge \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_API_KEY" \
  -d '{"site":"test.com","path":"/test","method":"GET","ua":"GPTBot/1.0","ip":"1.2.3.4","country":"US","city":"","region":"","referer":""}'
```

Expected response: `{"ok":true,"logged":true}`

## License

MIT
