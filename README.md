# Jayanth Kumar, portfolio

React 19, TypeScript and Vite, with plain CSS. Deployed on Vercel.

## Run it

```bash
npm install
npm run dev
```

The site runs on http://localhost:3000.

## Environment variables

Put these in `.env.local` for local work, and in the Vercel project settings for the live site.

| Name | What it does |
|---|---|
| `GEMINI_API_KEY` | Powers the chatbot. Read on the server only (`api/chat.ts`). Without it the bot answers offline from the profile. |
| `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` | Optional. Without them the contact form opens the visitor's email app. |

Do not give the Gemini key a `VITE_` name: that prefix is meant for values the browser can see.

## Changing content

All facts live in [data/profile.ts](data/profile.ts). The page and the chatbot both read it.

## Layout

- `components/` one component and stylesheet per section
- `styles/base.css` colours, type and shared styles
- `services/` chat client and the offline answerer
- `api/chat.ts` Vercel function that talks to Gemini
