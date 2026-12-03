# SalesPaddi – AI Powered Webinar Streaming & Sales Platform 📈

![image](https://github.com/user-attachments/assets/55e8f027-9589-4d86-83d3-9bec21e60bd6)



SalesPaddi is an AI powered webinar streaming platform for marketers and business owners. Users can create webinars, show popup screens to attendees to book a call or buy a product during the livestream, track lead sales and sales progress and more.

The "book a call" CTA works best for high ticket services / or courses! The host can create breakout rooms for interested prospects and the AI sales agent can speak to leads and even close leads with the product link.

This AI sales agent can be trained and customized as per your liking.

Hosts can also track the progress of their leads in their sales cycle, and follow up with them to push a sale.

---


## Table of Contents

- [Demo](#demo)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

---

## Demo

https://github.com/user-attachments/assets/fc958cd5-d652-4a0c-ab66-b19348303c0a


---

## Features

- 🎥 Live streaming Webinars
- 🔁 Create unlimited streams
- 🎛️ Stream through OBS for full customization or camera
- 💳 Connect Stripe product
- 🛒 Sell products on the webinar through CTAs
- 🤖 Create AI agents
- 📈 Webinar signup funnel to get leads
- 🧩 Lead tracking and pipelines
- 🧠🔀 Add AI agents to break out rooms
- 🗣️🤝 AI agents can role play as setters / sales reps and more
- 🤖✅ Close leads on auto pilot with AI agents
- 📼 Access previous recordings of webinars *
- 💸 Single line Stripe payment component
- 💰 Accept payments from customers
- 🚀 Production grade deployment on custom VPS
- 📤 Resend sending emails
- 🧩 Beautiful Minimal dark mode UI

---


## Tech Stack

- **Frontend**: Next.js 15, TailwindCSS, Shadcn UI  
- **Backend**: Next.js server actions and API routes, Prisma
- **AI**: Vapi AI for voice agents
- **Auth**: Clerk
- **Database**: PostgreSQL via Neon, ORM with Prisma
- **Payments**: Stripe (with waitlist and one-click checkout)
- **Streaming**: OBS/WebRTC integration, Stream SDK for video sessions

---

## Getting Started

```bash
# Clone the repo
git clone https://github.com/mega-ifiok001/Salespaddi-official.git
cd Salespaddi-official
```

### Install dependencies
```
npm install
```

### Start the dev server
```
npm run dev
```

### Prepare a production database
Set `DATABASE_URL`, then apply the checked-in migrations with:

```bash
npm run db:deploy
```

The migrations are additive; they preserve unrelated tables such as the existing `Waitlist` table.

---

## Environment Variables
Copy `.env.example` to `.env` for local development and fill in the credentials for the integrations you use. In production, set these in your hosting provider's encrypted environment settings. Never commit `.env` or production credentials.

```
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
NEXT_PUBLIC_APP_URL=https://your-domain.example
NEXT_PUBLIC_BASE_URL=https://your-domain.example
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_replace_me
CLERK_SECRET_KEY=sk_live_replace_me
NEXT_PUBLIC_STREAM_API_KEY=replace_me
STREAM_SECRET=replace_me
NEXT_PUBLIC_VAPI_API_KEY=replace_me
VAPI_ORG_ID=replace_me
VAPI_PRIVATE_KEY=replace_me
STRIPE_SECRET_KEY=sk_live_replace_me
NEXT_PUBLIC_STRIPE_CLIENT_ID=ca_replace_me
STRIPE_WEBHOOK_SECRET=whsec_replace_me
RESEND_API_KEY=re_replace_me
RESEND_FROM_EMAIL=Salespaddi <webinars@your-domain.example>
```

Email variables are optional. Configure the Stream and Vapi variables to enable live video and AI agents. Configure Stripe variables and a connected-account webhook at `/api/webhooks/stripe` to enable real payments. Use test credentials until the production callbacks and webhook have been verified.

---

## Usage

1. Create a webinar from your dashboard.
2. Share the live webinar link with your audience.
3. Add in-stream CTAs like "Book a Call" or "Buy Now" using the editor.
4. Enable breakout rooms for high-intent leads to interact with the AI sales agent.
5. Train your AI sales agent using a custom prompt.
6. Monitor lead activity, track progress through your sales funnel, and follow up as needed.

---

## Contributing

We welcome contributions from the community! Here's how you can help:

- 🐛 Report bugs
- ✨ Suggest features
- 📂 Submit pull requests

Please fork the repo and create a branch for your feature or bug fix. Once done, open a PR with a clear explanation of your changes.

---

## License

This project is licensed under the [MIT License](LICENSE).

---

## Contact
- **Meet T-Bot** - [Discover My Work](https://t-bot-blush.vercel.app/)
- **Tushar Bhardwaj** - [Portfolio](https://tushar-bhardwaj.vercel.app/)
- **Connect 1:1** - [Topmate](https://topmate.io/tusharbhardwaj)
- **GitHub:** [TuShArBhArDwA](https://github.com/TuShArBhArDwA)
- **LinkedIn:** [Tushar Bhardwaj](https://www.linkedin.com/in/bhardwajtushar2004/)
- **Email:** [tusharbhardwaj2617@example.com](mailto:tusharbhardwaj2617@example.com)

