# Deployment Guide

## 1) Prepare Infrastructure

- Create Supabase project and execute `supabase/schema.sql`.
- Create Supabase Storage bucket (public) for uploaded media.
- Create LINE Messaging API channel and configure webhook URL.
- Create Facebook App + Page access token with `pages_manage_posts`.
- Enable Gemini API in Google AI Studio.

## 2) Configure Environment

Populate all values in `.env` (from `.env.example`), then validate startup:

```bash
pnpm typecheck
pnpm build
pnpm start
```

## 3) Deploy

### Container Runtime (Cloud Run / ECS / K8s)

```bash
docker build -t line-ai-automation .
docker run --env-file .env -p 3000:3000 line-ai-automation
```

Expose `/webhook/line` publicly via HTTPS.

### Vercel (Recommended for your setup)

1. Push repository to GitHub.
2. Import project in Vercel.
3. Configure all environment variables from `.env`.
4. Deploy.
5. Use webhook URL:
   - `https://<your-vercel-domain>/webhook/line`

## 4) Configure LINE Webhook

- Webhook URL: `https://<your-domain>/webhook/line`
- Enable webhook
- Disable auto-reply in LINE console

## 5) Observability Checklist

- Capture structured logs (pino) into your log platform.
- Alert on:
  - spike in 4xx/5xx
  - repeated Gemini JSON parse failures
  - Facebook token validation failures
  - `post_logs.status = failed`

## 6) Hardening Checklist

- Put service behind API gateway / load balancer.
- Apply IP filtering if possible for webhook ingress.
- Use secret manager for LINE, Gemini, Facebook, and Supabase keys.
- Schedule token health checks and expiration reminders.
