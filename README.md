# LINE AI Social Media Automation

Production-ready backend automation pipeline:

1. Receive multiple images from LINE user
2. Receive LINE location message
3. Trigger command `สร้างโพส`
4. Generate Thai caption with Gemini 2.0 Flash Lite
5. Send LINE Flex preview with Confirm/Cancel postback
6. Auto-post to Facebook Page after confirmation

## Folder Structure

```txt
src/
  config/
  controllers/
  integrations/
  middleware/
  prompts/
  repositories/
  routes/
  services/
  types/
  utils/
supabase/
flex-examples/
docs/
```

## Setup

```bash
pnpm install
cp .env.example .env
pnpm dev
```

## Free Mode (No GCS Cost)

- This project now uses **Supabase Storage** for image upload.
- Create a public bucket (default: `draft-images`) in Supabase Storage.
- Set `SUPABASE_STORAGE_BUCKET` in `.env`.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-side only.

## Webhook Endpoint

- `POST /webhook/line` - LINE webhook handler
- `GET /webhook/line/health` - verification/health endpoint
- `GET /healthz` - service health check

## Database

Run SQL in `supabase/schema.sql` on your Supabase project.

## Deployment

Build image:

```bash
docker build -t line-ai-automation .
docker run --env-file .env -p 3000:3000 line-ai-automation
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import repository in Vercel.
3. Add all environment variables from `.env` into Vercel Project Settings.
4. Deploy and copy production URL.
5. Set LINE webhook to:
   - `https://<your-vercel-domain>/webhook/line`

Local runtime still uses:

```bash
pnpm dev
```

## Production Best Practices

- Store secrets in secret manager, never in Git.
- Rotate LINE/Facebook/Supabase keys periodically.
- Use HTTPS + WAF in front of webhook endpoint.
- Set Supabase RLS if exposing tables beyond service role backend.
- Enable centralized logging + alerting for `failed` post logs.
- Add queue layer (e.g. Pub/Sub or SQS) if webhook throughput grows.
- Use dead-letter queue for failed Facebook publish retries.
# autopost
