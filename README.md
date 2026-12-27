# Jayanth Kumar, developer portfolio

My personal site: who I am, what I've built, what I work with, and a chat assistant that answers questions about me.

**Live site:** https://portfolio-main-xi-wheat.vercel.app

I'm a full-time developer at Navikenz (since March 2026), with a B.Tech in Computer Science (AI & ML) from SRM University AP.

## What's on the site

| Section | What you'll find |
|---|---|
| Intro | Name, photo and quick links. The letters of the name react to the pointer. |
| Work | Five projects, each with its own canvas illustration and, where they exist, demo and source links. |
| Journey | A short introduction, then experience and education on a timeline, with certifications and achievements. |
| Stack | My tools drawn as a layered system diagram (interface, APIs, data, Azure deployment) that traces how a project fits together. |
| Say hello | A contact form with a live preview of the message, plus email, phone, LinkedIn and GitHub. |

There are dark and light themes, the layout works on phones, and most animation is switched off for visitors who prefer reduced motion.

## The chat assistant

"Ask about Jayanth" answers questions about my work, projects, skills, studies and contact details.

- **Online:** replies stream from Google Gemini through a serverless function, [api/chat.ts](api/chat.ts). The API key stays on the server.
- **Offline:** if there is no key or the request fails, [services/localBrain.ts](services/localBrain.ts) answers from the profile. It handles follow-ups ("can I see the code?"), typing shorthand and common recruiter questions.
- **Honest by design:** both are told to use only the facts in the profile, and to say so when something isn't there.
- **Protected:** the endpoint checks the request's origin and type, caps its size and limits how often one visitor can ask.

## Built with

React 19, TypeScript, Vite 6, plain CSS (one stylesheet per component), Google Gen AI SDK, EmailJS, and Vercel for hosting.

## Run it locally

You need Node.js 20 or newer.

```bash
git clone https://github.com/Jayanthkumar73/portfolio-main.git
cd portfolio-main
npm install
npm run dev
```

The site runs on http://localhost:3000. It works without any keys; the chat simply answers offline.

| Command | What it does |
|---|---|
| `npm run dev` | Development server, including `/api/chat` |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the build (without the chat endpoint) |

## Environment variables

Put these in `.env.local` for local work, and in the Vercel project settings for the live site.

| Name | Needed for |
|---|---|
| `GEMINI_API_KEY` | Live chat replies. Read on the server only. |
| `VITE_EMAILJS_SERVICE_ID` | Sending the contact form from the page |
| `VITE_EMAILJS_TEMPLATE_ID` | Same |
| `VITE_EMAILJS_PUBLIC_KEY` | Same |

Without the EmailJS values the form opens the visitor's email app instead. Never give the Gemini key a `VITE_` name: that prefix is meant for values the browser can see.

## Updating the content

All the facts live in [data/profile.ts](data/profile.ts): job, education, certifications, projects and skills. The page and the chat assistant both read it. A new project also needs an illustration in [components/work/scenes.ts](components/work/scenes.ts).

## Project layout

```text
api/chat.ts          Vercel function that talks to Gemini
components/          One component and stylesheet per section
components/work/     Canvas illustrations for the projects
data/profile.ts      All the facts, used by the page and the chat
services/            Chat client, offline answerer, markdown renderer
styles/base.css      Colours, type and shared styles
public/              Photo, resume and other static files
```
