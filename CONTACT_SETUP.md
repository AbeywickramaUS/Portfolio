# Two-way portfolio chat setup

Visitors send a message in the Portfolio Guide. The site saves it in a private Supabase table and emails `umeshashehani23@gmail.com` through Resend. The email's Reply-To address contains the visitor's random conversation ID. Reply from that Gmail inbox; Resend receives the reply, calls the signed webhook, and the site adds your reply to that visitor's chat. The visitor's browser checks for new replies every eight seconds while the guide is on screen.

## Required services

1. Create a Supabase project and run [`supabase/chat.sql`](supabase/chat.sql) in its SQL editor. Keep its **secret** key server-side.
2. In Resend, verify a sending domain and create an API key with send and receiving access. Set up Receiving on a domain or use your Resend-provided `<id>.resend.app` domain. Set `CONTACT_REPLY_DOMAIN` to that domain only, without `@` or `reply+`.
3. Create a Resend webhook for `email.received` at `https://YOUR_SITE/api/contact/inbound`. Copy that webhook's signing secret.
4. Set these environment variables in Vercel (and `.env.local` for local testing). Never commit their values:

```dotenv
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
RESEND_API_KEY=re_...
CONTACT_EMAIL_FROM=Portfolio <hello@YOUR_VERIFIED_SENDING_DOMAIN>
CONTACT_REPLY_DOMAIN=YOUR_RESEND_RECEIVING_DOMAIN
RESEND_WEBHOOK_SECRET=whsec_...
```

5. Redeploy. Send a test message from the portfolio, confirm it reaches the Gmail inbox, reply to that email **using the Reply button**, then reopen the same visitor browser and confirm the reply appears in the chat. Gmail must send the reply from `umeshashehani23@gmail.com`; replies sent from another alias are ignored.

The visitor session is held in a 90-day, HttpOnly cookie. Chat rows are accessible only through server routes using the Supabase secret key; anonymous database access is revoked. The form is disabled until all required settings are present and offers an Open Gmail link meanwhile. Replies with attachments are displayed as text only. A production deployment should add shared rate limiting or bot protection because the current per-IP limit is stored per server instance.

Optional SMS and WhatsApp notifications still use the `TWILIO_*` variables in [`app/api/contact/route.ts`](app/api/contact/route.ts).
