# Portfolio
The source code and project showcase for my personal portfolio. It details my academic projects, internship experience, and technical skills as a developer.

## Portfolio Guide email delivery

The Contact email icon and Portfolio Guide email action open Gmail in a browser with a draft addressed to `umeshashehani23@gmail.com`. The guide includes any text currently typed in its question box in that draft. Visitors send the draft from their own Gmail account.

To enable two-way chat, follow [CONTACT_SETUP.md](CONTACT_SETUP.md). The site requires a private chat table, Resend sending, and a signed inbound webhook before the message form is enabled. Until then, visitors can use the Open Gmail action.

SMS and WhatsApp notifications are optional and require the `TWILIO_*` variables used in `app/api/contact/route.ts`. Do not commit API keys or `.env.local`.
