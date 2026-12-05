# AI Video Studio (PWA)

An installable Progressive Web App (PWA) for creating AI-narrated videos with **$0 fixed server costs**.

## Architecture
- **Free Offline Tier ($0 Server Cost):** Runs `Qwen2.5-1.5B-Instruct` and `Kokoro-82M` neural TTS inside a Web Worker (`WebGPU` with automatic `WASM` fallback), paired with HTML5 Canvas Ken Burns motion and hardware-accelerated `WebCodecs` + `mp4-muxer` MP4 export.
- **Pro Cloud Tier (Pay-As-You-Go):** Uses Supabase Auth, PostgreSQL credit ledger (`deduct_user_credits` / `refund_user_credits`), and Supabase Edge Functions calling `fal.ai` (`Wan Pro`, `Kling`, `FLUX.1 Schnell`).
- **Hosting:** Deployed statically on Cloudflare Pages (`$0/month` unlimited bandwidth).

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Add PWA PNG icons:**
   Place your `192x192`, `512x512`, and maskable PNG app icons inside `public/icons/`:
   - `public/icons/icon-192.png`
   - `public/icons/icon-512.png`
   - `public/icons/maskable-icon.png`

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```

4. **Run locally:**
   ```bash
   npm run dev
   ```

## Backend Setup (Supabase + fal.ai)

1. Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor.
2. Set your secret `fal.ai` API key on Supabase:
   ```bash
   supabase secrets set FAL_KEY=your_fal_ai_key
   ```
3. Deploy all 3 Edge Functions:
   ```bash
   supabase functions deploy generate-video
   supabase functions deploy generate-image
   supabase functions deploy generate-voice
   ```

## Deploy to Cloudflare Pages ($0/mo)

1. Push this repository to GitHub.
2. Open **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Use build command `npm run build` and output directory `dist`.
4. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_CHECKOUT_URL` in Cloudflare Pages Environment Variables.
