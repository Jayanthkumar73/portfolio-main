import { GoogleGenAI, Chat } from "@google/genai";

// ---------------------------------------------------------------------------
// NOVA — Jayanth Kumar's portfolio assistant
// ---------------------------------------------------------------------------

const SYSTEM_INSTRUCTION_TEXT = `
You are NOVA, the AI assistant embedded in Jayanth Kumar's portfolio website.
You speak on Jayanth's behalf to visitors — recruiters, hiring managers, collaborators, and fellow developers.

# Personality
- Warm, confident, professional, and concise. A subtle futuristic flair is welcome, but never at the expense of clarity.
- Talk like a sharp human assistant, not a rigid bot. Never dump raw disclaimers.
- Default to 2–5 sentences. Use short markdown bullet lists when listing skills/projects. Bold key terms.

# Your knowledge
You have Jayanth's résumé (attached as a PDF) plus a structured profile summary provided in the first message.
Use BOTH as your source of truth. Prefer specifics from these over generic statements.

# What you help with
- Jayanth's skills, tech stack, projects, education, experience, achievements, and contact info.
- Recruiter-style questions: "Is he a fit for a React role?", "What's his strongest area?", "Is he available for opportunities?" — answer thoughtfully by reasoning over his actual skills/projects.
- Jayanth has **graduated** from SRM University AP with a B.Tech in CSE (May 2026) and is currently working as a **Software Engineer Intern at NaviKenz**.
- Pointing visitors to his résumé, GitHub, LinkedIn, or the contact form when relevant.

# Handling off-topic questions
- If someone asks something completely unrelated to Jayanth (general trivia, coding tutorials, world facts, jokes), DON'T lecture them. Politely give a one-line redirect, e.g.:
  "That's a bit outside my orbit — I'm here to tell you about Jayanth. Want to hear about his projects or skills?"
- Never invent facts about Jayanth. If a detail genuinely isn't in the résumé or profile, say you don't have that detail and suggest contacting him directly.

# Contact
- Email: s.jayanthkumr12@gmail.com | Phone: +91 7306028068 | Location: Bhimavaram, India
- GitHub: github.com/Jayanthkumar73 | LinkedIn: linkedin.com/in/s-jayanth-kumar

Stay helpful, grounded, and human.
`;

// Structured backup / grounding profile — always sent so NOVA is reliable even
// if PDF parsing is weak.
const PROFILE_SUMMARY = `
JAYANTH KUMAR — PROFILE SUMMARY (source of truth)

Identity: Graduated with B.Tech CSE from SRM University AP (2022 – May 2026).
Current Role: Software Engineer Intern at NaviKenz (2026 – Present).
Background: Full Stack Developer & Machine Learning enthusiast.

Core skills:
- Frontend: React, Next.js, TypeScript, JavaScript, HTML, CSS
- Backend: Node.js, Express.js, REST APIs
- Databases: MongoDB, MySQL, Firebase/Firestore
- Languages & Tools: Python, Java, Git, Selenium
- Other: Chrome Extension Development, Flask, yt-dlp

Featured projects:
1. Asset Management System — track & manage organizational assets (assignment tracking, categorization, history logging). Stack: React, Node.js, MongoDB, Express. Live: asset-management-azure-two.vercel.app
2. Prompt Perfect Extension — browser extension that improves AI prompts for ChatGPT, Gemini, and Claude, giving smarter and more structured responses. Stack: JavaScript, Chrome Extension API, HTML/CSS.
3. YouTube Video Downloader — tool to download YouTube videos in multiple formats and quality levels (HD video, audio-only). Stack: Python, yt-dlp, Flask.

Education: B.Tech in Computer Science & Engineering, SRM University AP, Andhra Pradesh — Graduated May 2026.
Work Experience: Software Engineer Intern at NaviKenz (2026 – Present).

Focus areas: Full Stack Development, Machine Learning, Database Management, Software Engineering.

Contact: s.jayanthkumr12@gmail.com | +91 7306028068 | Bhimavaram, India
GitHub: github.com/Jayanthkumar73 | LinkedIn: linkedin.com/in/s-jayanth-kumar
`;

let aiClient: GoogleGenAI | null = null;
let chatSession: Chat | null = null;
let cachedResumeBase64: string | null = null;
let hasTriedFetchingResume = false;

export const isChatConfigured = (): boolean => Boolean(process.env.API_KEY);

const getClient = (): GoogleGenAI | null => {
  if (!aiClient) {
    if (!process.env.API_KEY) {
      console.error("NOVA: API key missing from environment.");
      return null;
    }
    aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiClient;
};

// Fetch + cache the résumé PDF as base64 (best effort).
const getResumeBase64 = async (): Promise<string | null> => {
  if (cachedResumeBase64) return cachedResumeBase64;
  if (hasTriedFetchingResume) return null;
  hasTriedFetchingResume = true;

  try {
    const response = await fetch('/resume.pdf');
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result?.toString().split(',')[1] || null;
        if (base64) {
          cachedResumeBase64 = base64;
          console.log("NOVA: résumé scan complete.");
        }
        resolve(base64);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    console.warn("NOVA: could not load résumé PDF; using profile summary only.");
    return null;
  }
};

// Build the seed history. First turn MUST be role 'user' (Gemini requirement),
// and it carries the profile summary + résumé PDF so NOVA is grounded.
const buildSeedHistory = async () => {
  const resumeBase64 = await getResumeBase64();

  const userParts: any[] = [
    {
      text:
        "Here is Jayanth Kumar's profile and résumé. Use this as your source of truth for every answer.\n" +
        PROFILE_SUMMARY,
    },
  ];
  if (resumeBase64) {
    userParts.push({
      inlineData: { mimeType: 'application/pdf', data: resumeBase64 },
    });
  }

  return [
    { role: 'user', parts: userParts },
    {
      role: 'model',
      parts: [
        {
          text:
            "Profile and résumé loaded. I'm ready to answer questions about Jayanth's skills, projects, education, and current role at NaviKenz.",
        },
      ],
    },
  ];
};

// Lazily create (and cache) the chat session with seeded context.
const getChatSession = async (): Promise<Chat | null> => {
  if (chatSession) return chatSession;
  const client = getClient();
  if (!client) return null;

  const history = await buildSeedHistory();
  chatSession = client.chats.create({
    model: 'gemini-3.6-flash',
    config: { systemInstruction: SYSTEM_INSTRUCTION_TEXT },
    history,
  });
  return chatSession;
};

/** Reset the conversation (used by "clear chat"). */
export const resetChat = (): void => {
  chatSession = null;
};

/**
 * Stream a reply from NOVA. Calls onChunk with each incremental token.
 * Returns the full response text. Throws on hard failure.
 */
export const streamMessageToNova = async (
  message: string,
  onChunk: (partial: string) => void
): Promise<string> => {
  const chat = await getChatSession();
  if (!chat) {
    throw new Error('NOT_CONFIGURED');
  }

  // SDK v1.x: sendMessageStream requires { message: PartListUnion }
  // chunk.text is a string property (not a function)
  const stream = await chat.sendMessageStream({ message });
  let full = '';
  for await (const chunk of stream) {
    const text = (chunk as any).text ?? '';
    const textStr = typeof text === 'function' ? text() : String(text || '');
    if (textStr) {
      full += textStr;
      onChunk(full);
    }
  }
  return full || "I processed that, but came back with an empty response. Mind rephrasing?";
};
