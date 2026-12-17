# Portfolio message delivery

The question form submits to `POST /api/contact`. It is disabled until all delivery settings below are present. No API keys belong in Git; set them in `.env.local` for local development and in the deployment environment for production.

```dotenv
RESEND_API_KEY=
CONTACT_EMAIL_FROM=Portfolio <hello@your-verified-domain.example>
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_SMS_FROM=+1...
TWILIO_WHATSAPP_FROM=+1...
TWILIO_MESSAGING_SERVICE_SID=MG...
TWILIO_WHATSAPP_CONTENT_SID=HX...
```

1. Verify a sending domain with Resend and create a send-only API key. Email is addressed to `umeshashehani23@gmail.com`.
2. Configure a Twilio SMS-capable sender that can deliver to Sri Lanka. SMS notifications go to `+94 769961604`.
3. Configure a Twilio WhatsApp sender and Messaging Service. Submit a WhatsApp template for approval with one variable for the question (`{{1}}`). WhatsApp notifications go to `+94 705276499`. Outside the WhatsApp conversation window, an approved template is required.
4. Restart the local server after setting `.env.local`, then submit a test question and verify receipt on all three channels. Twilio's accepted API response means queued, so verify final delivery in Twilio's message logs as well.

The form allows 5–500 message characters and limits each IP to five submissions per hour per server instance. Visitors can include contact details in the message if they want a reply. A production deployment with multiple instances should add a shared rate limit or bot protection before public launch.
