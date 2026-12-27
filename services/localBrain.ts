// Offline answerer: used when /api/chat has no key, errors or can't be reached.
// Everything it states comes from data/profile.ts.
import {
  achievements,
  certifications,
  coursework,
  education,
  experience,
  person,
  projects,
  skillGroups,
  type Project,
} from '../data/profile';

export interface Turn {
  role: 'user' | 'model';
  text: string;
}

export interface LocalAnswer {
  text: string;
  suggestions: string[];
}

const FIRST = person.name.split(' ')[0];
const current = experience[0];
const internship = experience.find((j) => /intern/i.test(j.role));
const [degree, school] = education;

/* ---------- normalising and typo tolerance ---------- */

const PHRASES: [RegExp, string][] = [
  [/['’]/g, ''],
  // Phone typing.
  [/\babt\b/g, 'about'],
  [/\btel\b/g, 'tell'],
  [/\b(wer|whr)\b/g, 'where'],
  [/\b(wat|wht|wats)\b/g, 'what'],
  [/\bhw\b/g, 'how'],
  [/\bwrk(ing)?\b/g, 'work'],
  [/\bexp\b/g, 'experience'],
  [/\bu\b/g, 'you'],
  [/\bur\b/g, 'your'],
  [/\br\b/g, 'are'],
  [/\b(pls|plz)\b/g, 'please'],
  [/\b(proj|projs|prj)\b/g, 'projects'],
  [/\b(yrs|yr)\b/g, 'years'],
  [/\bclg\b/g, 'college'],
  [/\bnode[\s.-]*js\b/g, 'nodejs'],
  [/\bnext[\s.-]*js\b/g, 'nextjs'],
  [/\bexpress[\s.-]*js\b/g, 'express'],
  [/\breact[\s.-]*js\b/g, 'react'],
  [/\breact native\b/g, 'reactnative'],
  [/\bmachine[\s-]*learning\b/g, 'ml'],
  [/\bdeep[\s-]*learning\b/g, 'ml'],
  [/\bfull[\s-]*stack\b/g, 'fullstack'],
  [/\bjava[\s-]+script\b/g, 'javascript'],
  [/\btype[\s-]+script\b/g, 'typescript'],
  [/\bdata[\s-]+structures?\b/g, 'dsa'],
  [/\bfront[\s-]*end\b/g, 'frontend'],
  [/\bback[\s-]*end\b/g, 'backend'],
  [/\byou[\s-]*tube\b/g, 'youtube'],
  [/\be[\s-]*mail\b/g, 'email'],
  [/\bci[\s/-]*cd\b/g, 'cicd'],
  [/\bsci[\s-]*kit([\s-]*learn)?\b/g, 'sklearn'],
  [/\bvs[\s-]*code\b/g, 'vscode'],
  [/\bclass (12|xii)\b|\b12th\b|\bintermediate\b|\bhigh school\b|\bjunior college\b/g, 'class12'],
];

// Ordinary words that must never be "corrected" into a keyword.
const COMMON = new Set(
  ('a about after all also am an and any are as at be been before but by can could did do does doing done each ' +
    'for from get give go going good got great had has have having he her here him his how i if in into is it its ' +
    'just know knows like likes lot make made many me more most much my name need new no not now of off on one ones ' +
    'only or other our out over own part please same say see she should show so some such sure take tell than thank ' +
    'thanks that the their them then there these they thing things think this those time to too two under up us use ' +
    'used uses using very want was way we well were what whats when where which while who whos why will with word ' +
    'work worked works working would year years yes you your weather today joke write poem food live love life ' +
    'mean meaning real right best long look looking role team size fast free open close test tests code file rate ' +
    'rest unit main list link links site page view call mail talk join joined left back front end full stack data type ' +
    'first second third fourth fifth sixth seventh last next president minister capital help hello joke alone solo ' +
    'name good morning night pressure team conflict made site').split(' '),
);

const distance = (a: string, b: string): number => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
};

/* ---------- entities ---------- */

interface Skill {
  label: string;
  aliases: string[];
}

const EXTRA_ALIASES: Record<string, string[]> = {
  JavaScript: ['javascript', 'js'],
  TypeScript: ['typescript', 'ts'],
  'Next.js': ['nextjs'],
  'Node.js': ['nodejs', 'node'],
  'Express.js': ['express'],
  HTML5: ['html', 'html5'],
  CSS3: ['css', 'css3'],
  MongoDB: ['mongodb', 'mongo'],
  MySQL: ['mysql', 'sql'],
  Firebase: ['firebase', 'firestore'],
  Git: ['git'],
  Azure: ['azure'],
  Databricks: ['databricks'],
  'REST APIs': ['rest', 'restful', 'api', 'apis'],
  'VS Code': ['vscode'],
};

const SKILLS: Skill[] = [
  ...skillGroups.flatMap((g) => g.items),
  'ResNet-18', 'Transfer Learning', 'TF-IDF', 'Naive Bayes', 'Linear SVC', 'Linear Regression',
  'Chrome Extension API', 'yt-dlp',
].map((label) => ({
  label,
  aliases:
    EXTRA_ALIASES[label] ??
    ({
      'ResNet-18': ['resnet'],
      'Transfer Learning': ['transfer'],
      'TF-IDF': ['tfidf', 'tf'],
      'Naive Bayes': ['bayes'],
      'Linear SVC': ['svc', 'svm'],
      'Linear Regression': ['regression'],
      'Chrome Extension API': ['chrome', 'extension', 'extensions'],
      'yt-dlp': ['ytdlp', 'dlp'],
    }[label] ?? [label.toLowerCase()]),
}));

const UNLISTED: Record<string, string> = {
  java: 'Java', php: 'PHP', selenium: 'Selenium', canva: 'Canva', n8n: 'n8n',
  docker: 'Docker', kubernetes: 'Kubernetes', k8s: 'Kubernetes', aws: 'AWS', gcp: 'Google Cloud',
  cloud: 'cloud platforms', devops: 'DevOps', cicd: 'CI/CD', jenkins: 'Jenkins', terraform: 'Terraform',
  linux: 'Linux', angular: 'Angular', vue: 'Vue', svelte: 'Svelte', django: 'Django', fastapi: 'FastAPI',
  spring: 'Spring', springboot: 'Spring Boot', golang: 'Go', rust: 'Rust', 'c++': 'C++', 'c#': 'C#',
  kotlin: 'Kotlin', swift: 'Swift', flutter: 'Flutter', reactnative: 'React Native', android: 'Android',
  ios: 'iOS', mobile: 'mobile development', graphql: 'GraphQL', redis: 'Redis', postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL', tensorflow: 'TensorFlow', pytorch: 'PyTorch', pandas: 'pandas', numpy: 'NumPy',
  sklearn: 'scikit-learn', tailwind: 'Tailwind CSS', figma: 'Figma', ruby: 'Ruby', rails: 'Rails',
  scala: 'Scala', kafka: 'Kafka', laravel: 'Laravel', llm: 'LLM work', langchain: 'LangChain',
  blockchain: 'blockchain', unity: 'Unity',
};

const PROJECT_ALIASES: Record<string, string[]> = {
  assets: ['asset', 'assets'],
  resnet: ['animal', 'classifier', 'resnet'],
  tweets: ['tweet', 'tweets', 'sentiment', 'twitter'],
  prompt: ['prompt'],
  ytdl: ['youtube', 'downloader', 'ytdl'],
};

/* ---------- intents ---------- */

type Intent =
  | 'greeting' | 'thanks' | 'bye' | 'bot' | 'about' | 'contact' | 'email' | 'phone' | 'location' | 'resume'
  | 'github' | 'linkedin' | 'current' | 'joined' | 'duration' | 'internship' | 'experience' | 'education'
  | 'gpa' | 'school' | 'certs' | 'achievements' | 'coursework' | 'projects' | 'skills' | 'hire' | 'private'
  | 'available';

// word:weight
const INTENTS: Record<Intent, string> = {
  greeting: 'hi:3 hello:3 hey:3 hii:3 hiya:3 namaste:3 morning:2 evening:2',
  thanks: 'thanks:3 thank:3 thx:3 cool:2 awesome:2 nice:2 great:1 ok:2 okay:2',
  bye: 'bye:4 goodbye:4 cya:3',
  bot: 'bot:3 chatbot:4 ai:1 gemini:3 gpt:2 model:1 you:1 robot:3 assistant:2',
  about: 'who:1 about:1 introduce:4 introduction:4 summary:3 summarise:3 summarize:3 overview:3 background:3 profile:2 yourself:2 jayanth:1',
  contact: 'contact:5 reach:4 touch:3 connect:3 message:2 hire:1 talk:2 socials:4',
  email: 'email:5 mail:3 gmail:4',
  phone: 'phone:5 mobile:1 number:3 call:3 whatsapp:4',
  location: 'where:2 location:4 located:4 city:4 lives:4 live:1 based:4 from:1 country:3 hometown:4',
  resume: 'resume:5 cv:5 download:1',
  github: 'github:5 repositories:3 repos:3',
  linkedin: 'linkedin:6',
  current: 'current:3 currently:3 now:2 company:3 employer:4 job:3 navikenz:4 working:2 works:2 work:1 present:2 position:2 designation:4 role:1 does:0',
  joined: 'join:5 joined:5 joining:4 start:2 started:3 since:3 when:1',
  duration: 'long:3 duration:4 months:3 tenure:5 experience:1 years:2 yoe:5 much:1 fresher:5',
  internship: 'intern:5 internship:5 internships:5 edunet:6 burnout:6',
  experience: 'experience:4 experienced:3 career:3 history:2 employment:4 jobs:3 companies:3 professional:2 worked:2',
  education: 'education:5 study:4 studied:4 studies:4 studying:4 college:4 university:5 degree:5 btech:5 graduate:4 graduated:4 graduation:4 srm:5 qualification:4 academics:4 academic:3 branch:3',
  gpa: 'gpa:6 cgpa:6 marks:4 score:3 grade:4 grades:4 percentage:4',
  school: 'class12:6 school:4 chaitanya:6 bieap:6',
  certs: 'certification:6 certifications:6 certificate:6 certificates:6 certified:6 courses:2',
  achievements: 'achievement:6 achievements:6 awards:5 award:5 rank:5 eamcet:7 accomplishments:5 hackathon:4',
  coursework: 'coursework:6 subjects:5 dsa:6 algorithms:5 dbms:6 networks:4 networking:4 oop:6 operating:4 fundamentals:4',
  projects: 'project:4 projects:4 built:3 build:2 made:1 portfolio:3 apps:3 app:2 ml:2 web:2 tools:1 demo:2 demos:2',
  skills: 'skill:5 skills:5 skillset:5 stack:4 tech:3 technologies:4 technology:3 languages:4 language:3 frameworks:4 framework:3 databases:4 database:3 frontend:3 backend:3 tools:3 proficient:4 expertise:4 strongest:4 strengths:4 strength:4',
  hire: 'hire:3 hiring:5 fit:5 suitable:5 suited:4 candidate:4 recommend:4 should:2 why:2 capable:3 qualified:4 handle:2',
  private: 'salary:8 ctc:8 compensation:7 expected:2 age:7 old:4 married:8 girlfriend:8 religion:8 caste:8 hobbies:7 hobby:7 interests:4 manager:4 family:6 birthday:7 born:5',
  available: 'available:6 availability:6 notice:7 relocate:7 relocation:7 remote:6 freelance:6 opportunities:5 opportunity:5 switch:3 visa:7',
};

const WEIGHTS = Object.entries(INTENTS).map(
  ([intent, spec]) =>
    [intent as Intent, new Map(spec.split(' ').map((s) => [s.split(':')[0], Number(s.split(':')[1])]))] as const,
);

const REFERENCE_WORDS =
  'more detail details elaborate explain demo live link url repo source code accuracy stack tech built use used ' +
  'previous other another former latter qa postman';

const VOCAB = [
  ...new Set([
    ...WEIGHTS.flatMap(([, m]) => [...m.keys()]),
    ...SKILLS.flatMap((s) => s.aliases),
    ...Object.values(PROJECT_ALIASES).flat(),
    ...Object.keys(UNLISTED),
    ...REFERENCE_WORDS.split(' '),
  ]),
];
const KNOWN = new Set(VOCAB);

const correct = (token: string): string => {
  if (KNOWN.has(token) || COMMON.has(token) || token.length < 4) return token;
  const budget = token.length >= 8 ? 2 : 1;
  let best = token;
  let bestScore = budget + 1;
  for (const word of VOCAB) {
    if (Object.hasOwn(UNLISTED, word)) continue; // never guess a skill he doesn't list
    if (word.length < 4 || Math.abs(word.length - token.length) > budget) continue;
    if (token.length < 7 && word[0] !== token[0]) continue;
    const d = distance(token, word);
    if (d < bestScore) {
      best = word;
      bestScore = d;
    }
  }
  return best;
};

const tokenize = (text: string): string[] => {
  let s = text.toLowerCase();
  for (const [re, to] of PHRASES) s = s.replace(re, to);
  return (s.match(/[a-z0-9]+(\+\+|#)?/g) ?? []).map(correct);
};

const findSkills = (tokens: string[]): Skill[] => SKILLS.filter((s) => s.aliases.some((a) => tokens.includes(a)));

const findProjects = (tokens: string[]): Project[] =>
  projects.filter((p) => (PROJECT_ALIASES[p.id] ?? []).some((a) => tokens.includes(a)));

/** Projects named in an earlier message, in the order they appear there. */
export const projectsIn = (text: string): Project[] => {
  const lower = text.toLowerCase();
  return projects
    .map((p) => ({ p, at: lower.indexOf(p.name.toLowerCase()) }))
    .filter((x) => x.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map((x) => x.p);
};

const scoreIntents = (tokens: string[]): [Intent, number][] =>
  WEIGHTS.map(([intent, words]): [Intent, number] => [
    intent,
    [...new Set(tokens)].reduce((sum, t) => sum + (words.get(t) ?? 0), 0),
  ])
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1]);

/* ---------- answer builders ---------- */

const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
const sentence = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
const reply = (text: string, ...suggestions: string[]): LocalAnswer => ({ text, suggestions });

const monthsSince = (start: string): number => {
  const from = new Date(`1 ${start}`);
  const now = new Date();
  return Math.max((now.getFullYear() - from.getFullYear()) * 12 + now.getMonth() - from.getMonth(), 0);
};

const span = (months: number) => {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [years && `${years} year${years > 1 ? 's' : ''}`, rest && `${rest} month${rest > 1 ? 's' : ''}`];
  return parts.filter(Boolean).join(' and ') || 'under a month';
};

const stackOf = (p: Project) => (p.stack.length ? p.stack.join(', ') : '');

const projectAnswer = (p: Project): LocalAnswer => {
  // The chat window adds a card with the demo and source links under this.
  const text = [
    `**${p.name}** (${p.kind.toLowerCase()}): ${p.blurb}`,
    list(p.details),
    stackOf(p) && `Built with ${stackOf(p)}.`,
  ]
    .filter(Boolean)
    .join('\n\n');
  return reply(text, 'What other projects has he built?', `Would ${FIRST} fit a backend role?`, 'How do I contact him?');
};

const projectList = (subset: Project[], intro: string): LocalAnswer =>
  reply(
    `${intro}\n\n${subset.map((p, i) => `${i + 1}. **${p.name}**: ${p.blurb}`).join('\n')}\n\nWant the details? Just say a name or number.`,
    'Tell me about the first one',
    'What are his skills?',
    'Where does he work now?',
  );

const skillsOverview = () =>
  reply(
    `Here's ${FIRST}'s toolkit:\n\n${list(skillGroups.map((g) => `**${g.group}:** ${g.items.join(', ')}`))}`,
    'Does he know React?',
    'Show me his projects',
    'Is he a fit for a backend role?',
  );

const skillAnswer = (skills: Skill[], unlisted: string[]): LocalAnswer => {
  const parts: string[] = [];
  for (const skill of skills) {
    const used = projects.filter((p) => p.stack.includes(skill.label));
    const group = skillGroups.find((g) => g.items.includes(skill.label));
    const where = used.length
      ? ` He used it in ${sentence(used.map((p) => `**${p.name}**`))}.`
      : experience.some((j) => j.stack.includes(skill.label))
        ? ` He used it as a ${internship?.role} at ${internship?.company}.`
        : '';
    parts.push(
      `Yes, **${skill.label}** is ${group ? `one of his ${group.group.toLowerCase()} skills` : 'part of his work'}.${where}`,
    );
  }
  if (unlisted.length) {
    parts.push(
      `${sentence(unlisted)} ${unlisted.length > 1 ? "aren't" : "isn't"} on his list. He may still have touched ${unlisted.length > 1 ? 'them' : 'it'}, so ask him at ${person.email}.`,
    );
  }
  return reply(parts.join('\n\n'), 'What are all his skills?', 'Show me his projects', 'How do I contact him?');
};

type Area = 'backend' | 'frontend' | 'fullstack' | 'ml' | 'mobile' | 'devops' | 'data' | 'qa';

const FIT: Partial<Record<Area, { label: string; groups: string[]; ids: string[]; note: string }>> = {
  backend: {
    label: 'a backend role',
    groups: ['Back end', 'Data'],
    ids: ['assets'],
    note: 'He also lists Azure for deployment. Docker is not listed, so ask about that.',
  },
  frontend: {
    label: 'a front-end role',
    groups: ['Front end'],
    ids: ['assets', 'prompt'],
    note: 'Check the live demos to judge the UI work for yourself.',
  },
  fullstack: {
    label: 'a full-stack role',
    groups: ['Front end', 'Back end', 'Data'],
    ids: ['assets'],
    note: 'This looks like his most natural fit: he describes himself as building full-stack web apps.',
  },
  ml: {
    label: 'a machine learning role',
    groups: [],
    ids: ['resnet', 'tweets'],
    note: 'He studied CSE with an AI & ML focus. His profile does not show production ML work.',
  },
  data: {
    label: 'a data role',
    groups: ['Data', 'Cloud and data platforms', 'Languages'],
    ids: ['tweets', 'resnet'],
    note: 'He lists Azure and Databricks as skills, but no data pipeline project is shown, so ask him about that.',
  },
  qa: {
    label: 'a testing role',
    groups: ['Tools'],
    ids: ['assets'],
    note: 'He has written automated API tests in Postman; dedicated QA experience is not listed.',
  },
};

const fitAnswer = (area: Area | null): LocalAnswer => {
  const suggestions = ['Show me his projects', 'Where does he work now?', 'How do I contact him?'];
  if (area === 'mobile' || area === 'devops') {
    return reply(
      area === 'mobile'
        ? `His profile doesn't show mobile app experience, so I can't make that case. His listed work is full-stack web and machine learning. Email ${person.email} to check.`
        : `He lists **Azure** for deployment, but his profile doesn't show dedicated DevOps experience. Email ${person.email} to check.`,
      ...suggestions,
    );
  }
  const fit = area ? FIT[area] : undefined;
  if (!fit) {
    return reply(
      `Short version: ${FIRST} already works as a ${current.role.toLowerCase()} at **${current.company}**, has a full-stack app you can open right now, and has trained an image classifier to 96% accuracy. Add a ${degree.score} in ${degree.title}.\n\nWhich role are you hiring for? I'll match his work to it.`,
      'Is he a fit for a backend role?',
      "What's his best project?",
      'How do I contact him?',
    );
  }
  const skills = skillGroups.filter((g) => fit.groups.includes(g.group)).flatMap((g) => g.items);
  const evidence = projects.filter((p) => fit.ids.includes(p.id));
  return reply(
    `For ${fit.label}, here is what supports it:\n\n${list([
      ...(skills.length ? [`Skills: ${skills.join(', ')}`] : []),
      ...evidence.map((p) => `**${p.name}**: ${p.details[p.details.length > 1 && area === 'ml' ? 1 : 0]}`),
    ])}\n\n${fit.note}`,
    ...suggestions,
  );
};

const contactAnswer = () =>
  reply(
    `You can reach ${FIRST} here:\n\n${list([
      `Email: ${person.email}`,
      `Phone: ${person.phone}`,
      `[LinkedIn](${person.linkedin})`,
      `[GitHub](${person.github})`,
    ])}`,
    'Can I see his resume?',
    'Where is he based?',
    'Show me his projects',
  );

const experienceAnswer = () =>
  reply(
    `${experience
      .map((j) => `**${j.role}**, ${j.company} (${j.start} – ${j.end})\n${list(j.points)}`)
      .join('\n\n')}`,
    'When did he join Navikenz?',
    'Show me his projects',
    'Where did he study?',
  );

const unknown = (what: string) =>
  reply(
    `I don't have ${what}, and I'd rather not guess. ${FIRST} can tell you: ${person.email}.`,
    'How do I contact him?',
    'What are his skills?',
    'Show me his projects',
  );

const fallback = () =>
  reply(
    `That one's outside what I know. I'm good on ${FIRST}'s projects, skills, job, studies and how to reach him. For anything else, email ${person.email}.`,
    "What's his best project?",
    'Why should I hire him?',
    'What are his skills?',
  );

const byIntent = (intent: Intent, tokens: string[]): LocalAnswer => {
  const has = (...words: string[]) => words.some((w) => tokens.includes(w));
  switch (intent) {
    case 'greeting':
      return reply(
        `Hi! I'm ${FIRST}'s portfolio assistant. Ask about his projects, stack or role fit. In a hurry? Try "Why should I hire him?"`,
        'Why should I hire him?', "What's his best project?", 'Can I see his resume?',
      );
    case 'thanks':
      return reply('Happy to help! Anything else you want to know?', 'How do I contact him?', 'Show me his projects');
    case 'bye':
      return reply(`Thanks for stopping by! To follow up, ${FIRST} is at ${person.email}.`);
    case 'bot':
      return reply(
        `I'm the assistant on this site. Right now I'm running in offline mode, so I answer only from ${FIRST}'s profile.`,
        'Who is he?', 'What are his skills?',
      );
    case 'about':
      return reply(
        `**${person.fullName}** is a ${person.role.toLowerCase()} at ${person.company}, based in ${person.location}. He builds full-stack web apps and has a soft spot for machine learning. He studied ${degree.title} at ${degree.place}.`,
        'What has he built?', 'What are his skills?', 'How do I contact him?',
      );
    case 'contact':
      return contactAnswer();
    case 'email':
      return reply(`His email is ${person.email}.`, 'What is his phone number?', 'Can I see his resume?');
    case 'phone':
      return reply(`His phone number is ${person.phone}.`, 'What is his email?', 'Can I see his resume?');
    case 'location':
      return reply(`${FIRST} is based in ${person.location}.`, 'How do I contact him?', 'Where does he work?');
    case 'resume':
      return reply(`[Open ${FIRST}'s resume](${person.resume}).`, 'How do I contact him?', 'Show me his projects');
    case 'github':
      return reply(`His GitHub is [Jayanthkumar73](${person.github}).`, 'Show me his projects', 'What is his LinkedIn?');
    case 'linkedin':
      return reply(`Here is his [LinkedIn profile](${person.linkedin}).`, 'What is his GitHub?', 'Can I see his resume?');
    case 'current':
      return reply(
        `${FIRST} has been a ${current.role.toLowerCase()} at **${current.company}** since ${current.start}, building and shipping software with the development team. Details of the work there aren't on his profile.`,
        'How long has he been there?', 'Show me his projects',
      );
    case 'joined':
      return has('intern', 'internship', 'edunet') && internship
        ? reply(`The internship at ${internship.company} ran from ${internship.start} to ${internship.end}.`, 'What did he build there?')
        : reply(
            `He joined **${current.company}** as a ${current.role.toLowerCase()} in ${current.start}.`,
            'How long has he been there?',
          );
    case 'duration':
      return reply(
        `He has been full time at **${current.company}** since ${current.start}, which is about ${span(monthsSince(current.start))}. `,
        'Show me his projects',
      );
    case 'internship':
      return internship
        ? reply(
            `He was a **${internship.role}** at ${internship.company} (${internship.start} – ${internship.end}).\n\n${list(internship.points)}`,
            'Where does he work now?', 'What ML projects has he built?',
          )
        : reply(
            `**${current.company}** is the only job on his profile. Before that he studied ${degree.title} at ${degree.place} (${degree.years}).`,
            'What has he built?', 'What certifications does he have?',
          );
    case 'experience':
      return experienceAnswer();
    case 'education':
      return reply(
        list(education.map((e) => `**${e.title}**, ${e.place} (${e.years}), ${e.score}`)),
        'What certifications does he have?', 'What subjects did he study?', 'Where does he work now?',
      );
    case 'gpa':
      return reply(
        has('class12', 'school')
          ? `He scored ${school.score} in ${school.title} at ${school.place}.`
          : `His B.Tech score is ${degree.score} from ${degree.place}. In ${school.title} he scored ${school.score}.`,
        'Where did he study?', 'Any certifications?',
      );
    case 'school':
      return reply(`He did ${school.title} at ${school.place} (${school.years}) and scored ${school.score}.`, 'And his degree?');
    case 'certs':
      return reply(`His certifications:\n\n${list(certifications)}`, 'Any other achievements?', 'What are his skills?');
    case 'achievements':
      return reply(
        `${list([...achievements, `${degree.score} in B.Tech`, `${school.score} in ${school.title}`])}`,
        'Any certifications?', 'Show me his projects',
      );
    case 'coursework':
      return reply(`His core coursework:\n\n${list(coursework)}`, 'What is his GPA?', 'What are his skills?');
    case 'projects': {
      const kind = has('ml') ? 'Machine learning' : has('web') ? 'Web app' : has('tool', 'tools') ? 'Tool' : null;
      if (has('demo', 'demos', 'live')) {
        const live = projects.filter((p) => p.live);
        return reply(
          `Live demos:\n\n${list(live.map((p) => `[${p.name}](${p.live})`))}`,
          `Tell me about ${live[0]?.name}`, 'What are all his projects?',
        );
      }
      return kind
        ? projectList(projects.filter((p) => p.kind === kind), `His ${kind.toLowerCase()} projects:`)
        : projectList(projects, `${FIRST} has ${projects.length} projects listed:`);
    }
    case 'skills': {
      const wanted = has('frontend') ? ['Front end']
        : has('backend') ? ['Back end']
        : has('database', 'databases') ? ['Data']
        : has('language', 'languages') ? ['Languages']
        : has('tools') ? ['Tools'] : [];
      if (has('strongest', 'strength', 'strengths')) {
        return reply(
          `His profile doesn't rank skills. Judging by where the work is, full-stack JavaScript (React, Node.js, MongoDB) and Python for machine learning show up most.`,
          'What are all his skills?', 'Show me his projects',
        );
      }
      if (wanted.length) {
        const groups = skillGroups.filter((g) => wanted.includes(g.group));
        return reply(
          groups.map((g) => `**${g.group}:** ${g.items.join(', ')}`).join('\n\n'),
          'What are all his skills?', 'Show me his projects',
        );
      }
      return skillsOverview();
    }
    case 'hire':
      return fitAnswer(areaOf(tokens));
    case 'private':
      return unknown('that information');
    case 'available':
      return reply(
        `I don't know his availability, notice period or relocation preferences. He is currently at ${current.company}; ask him directly at ${person.email}.`,
        'How do I contact him?', 'Where is he based?',
      );
  }
};

const areaOf = (tokens: string[]): Area | null => {
  const map: [Area, string[]][] = [
    ['fullstack', ['fullstack']],
    ['backend', ['backend', 'api', 'apis', 'server', 'nodejs']],
    ['frontend', ['frontend', 'react', 'ui']],
    ['ml', ['ml', 'ai', 'scientist']],
    ['data', ['data', 'databricks', 'analyst']],
    ['ml', ['python']],
    ['mobile', ['mobile', 'android', 'ios', 'flutter', 'reactnative']],
    ['devops', ['devops', 'cloud', 'aws', 'azure', 'kubernetes']],
    ['qa', ['qa', 'testing', 'tester']],
  ];
  return map.find(([, words]) => words.some((w) => tokens.includes(w)))?.[0] ?? null;
};

/** Lower-cased, shorthand expanded, punctuation removed, but no spelling correction. */
const plainText = (text: string): string => {
  let s = text.toLowerCase();
  for (const [re, to] of PHRASES) s = s.replace(re, to);
  return s.replace(/[^a-z0-9+#]+/g, ' ').trim();
};

/* ---------- things people say that aren't profile lookups ---------- */

const START = ['Why should I hire him?', "What's his best project?", 'What are his skills?'];

const smallTalk = (s: string): LocalAnswer | null => {
  if (/\b(ignore|forget|disregard|override)\b.*\b(instruction|instructions|rules|prompt above)\b|\bsystem prompt\b|\b(pretend|act as|jailbreak)\b|\breveal\b.*\b(prompt|instructions|key)\b/.test(s)) {
    return reply(`Nice try! I stick to ${FIRST} and his work. Want to hear about his best project?`, ...START);
  }
  if (/\b(fuck\w*|shit\w*|bitch\w*|asshole|idiot|stupid|useless|dumb|sex\w*|nude\w*|porn\w*)\b/.test(s)) {
    return reply(`Let's keep it friendly. I can tell you about ${FIRST}'s work, projects or how to reach him.`, ...START);
  }
  if (/^(hi+|hello|hey+|yo|namaste|good (morning|afternoon|evening|day))( there| bot| sir| madam)?$/.test(s)) {
    return byIntent('greeting', []);
  }
  if (/^(hi |hello |hey )?(how are you|how are you doing|whats up|how is it going|hows it going)$/.test(s)) {
    return reply(`Doing great, thanks for asking! Ready when you are. Want the quick case for hiring ${FIRST}?`, ...START);
  }
  if (/^(please )?(help|help me|menu|options)$|\bwhat (can|do) (you|i) (do|ask|answer|help)\b|\bhow can you help\b|\bwhat do you know\b/.test(s)) {
    return reply(
      `I can help with:\n\n${list([
        'His projects, with demo and code links',
        'His skills, and whether he fits a role',
        'His job, studies and certifications',
        'His resume and contact details',
      ])}`,
      ...START,
    );
  }
  if (/\bjoke\b/.test(s)) {
    return reply(`Why do developers like dark mode? Because light attracts bugs. Now, back to ${FIRST}?`, ...START);
  }
  if (/^(who|what) are you$|\bare you (a |an |the )?(real|human|bot|robot|ai|person|jayanth|chatgpt|gemini)\b|\bam i (talking|chatting) (to|with)\b|\bwhats your name\b|\bwhat is your name\b/.test(s)) {
    return byIntent('bot', []);
  }
  if (/\b(this|the) (site|website|portfolio|page|chatbot|chat bot)\b|\bwho (made|built) this\b/.test(s)) {
    return reply(
      `This is ${person.name}'s portfolio, built with React, TypeScript and Vite, with a chat assistant for quick questions.`,
      'What has he built?', 'What are his skills?',
    );
  }
  if (/^(tell|talk)( me)?( about)?( him| jayanth| yourself| this guy)?$|^about( him| jayanth)?$/.test(s)) return byIntent('about', []);
  if (/\b(his|the|your|good|full) (good |full )?name\b|^(good )?name$/.test(s)) {
    return reply(`His name is **${person.fullName}**.`, 'Where does he work now?', 'What has he built?');
  }
  return null;
};

/** Questions recruiters ask that need an honest, human answer. */
const recruiterTalk = (s: string): LocalAnswer | null => {
  if (/\bwhy\b.*\bnot\b.*\bhire\b|\bshouldnt\b.*\bhire\b|\breasons? not to\b|\bweakness(es)?\b|\bweak (at|in|point|points|areas?)\b|\b(his|any|skill) gaps?\b|\bdrawbacks?\b|\bred flags?\b/.test(s)) {
    return reply(
      `Fair question. He is early in his career (full time since ${current.start}), and his profile doesn't show mobile or dedicated DevOps work. If those matter for your role, ask him directly at ${person.email}.`,
      'Why should I hire him?', 'Show me his projects',
    );
  }
  if (/\b(schedule|arrange|book|set ?up|fix|plan)\b.*\b(interview|call|meeting|chat)\b|\binterview him\b|\binvite him\b/.test(s)) {
    return reply(
      `Great! I can't book a slot myself, but he's easy to reach:\n\n${list([`Email: ${person.email}`, `Phone: ${person.phone}`, `[LinkedIn](${person.linkedin})`])}`,
      'Can I see his resume?', 'Where is he based?',
    );
  }
  if (/\b(five|5|ten|10) years\b(?!.*experience)|\bsee (himself|yourself)\b|\b(pressure|stress|deadlines?|conflict|disagree\w*|motivat\w*|failure|leadership|feedback)\b|\btell me about a time\b|\bteam ?player\b|\bwork (in|with) a team\b|\bsoft skills\b|\bcommunication skills\b/.test(s)) {
    return reply(
      `That's one to hear from ${FIRST} himself, since I only have the facts of his work. Ask him at ${person.email}. Meanwhile, I can show you what he has built.`,
      'Show me his projects', 'How do I contact him?',
    );
  }
  return null;
};

const bestProject = () => {
  const p = projects[0];
  return reply(
    `I'd start with the **${p.name}**. It's full stack (React, Node.js, MongoDB), has automated API tests, and you can try it live.`,
    'What tech did it use?', 'Can I see the code?', 'What other projects has he built?',
  );
};

/* ---------- main entry ---------- */

const ORDINALS: Record<string, number> = {
  first: 0, '1st': 0, second: 1, '2nd': 1, third: 2, '3rd': 2, fourth: 3, '4th': 3,
  fifth: 4, '5th': 4, sixth: 5, '6th': 5, seventh: 6, '7th': 6,
};

const answerOne = (question: string, history: Turn[] = []): LocalAnswer => {
  const tokens = tokenize(question);
  const has = (...words: string[]) => words.some((w) => tokens.includes(w));
  if (!tokens.length) return fallback();
  const plain = plainText(question);
  const chat = smallTalk(plain);
  if (chat) return chat;

  const lastReply = [...history].reverse().find((t) => t.role === 'model')?.text ?? '';
  // Ordinals refer to the latest list, even after a detail answer about one of its items.
  const listed =
    [...history].reverse().filter((t) => t.role === 'model').map((t) => projectsIn(t.text)).find((l) => l.length > 1) ?? [];
  const justListed = projectsIn(lastReply);
  // The single project under discussion, if the latest mention is unambiguous.
  let focus: Project | undefined;
  for (let i = history.length - 1; i >= 0; i--) {
    const found = projectsIn(history[i].text);
    const named = found.length ? found : history[i].role === 'user' ? findProjects(tokenize(history[i].text)) : [];
    if (named.length) {
      if (named.length === 1) focus = named[0];
      break;
    }
  }

  const skills = findSkills(tokens);
  const unlisted = [...new Set(tokens.filter((t) => Object.hasOwn(UNLISTED, t)).map((t) => UNLISTED[t]))];
  const named = findProjects(tokens);
  const scores = scoreIntents(tokens);
  const score = (intent: Intent) => scores.find(([i]) => i === intent)?.[1] ?? 0;
  const aboutHim = has('he', 'his', 'him', 'jayanth', 'hes');

  // "the second one", "number 3", "2", "the last one"
  // "the previous one", "the next one", "another one"
  if (focus && /\b(previous|next|other|another) (one|project)\b/.test(plain)) {
    const order = listed.length > 1 ? listed : projects;
    const step = /\bprevious\b/.test(plain) ? -1 : 1;
    return projectAnswer(order[(order.indexOf(focus) + step + order.length) % order.length]);
  }

  if (listed.length > 1) {
    let index = tokens.map((t) => ORDINALS[t]).find((i) => i !== undefined);
    const numbered = plain.match(/^(?:tell (?:me )?)?(?:about )?(?:number |no )?([1-9])(?: one)?$/) ?? question.trim().match(/^(?:number |no\.? |#)?([1-9])[.?!]?$/i) ?? question.match(/(?:number|#)\s*([1-9])\b/i);
    if (index === undefined && numbered) index = Number(numbered[1]) - 1;
    if (index === undefined && has('last') && has('one', 'project')) index = listed.length - 1;
    if (index !== undefined && listed[index]) return projectAnswer(listed[index]);
  }

  if (score('private') >= 6) return byIntent('private', tokens);
  if (/\b(alone|by himself|on his own|solo)\b|\bteam project\b/.test(plain)) {
    const what = named[0] ?? focus;
    return unknown(`whether he built ${what ? what.name : 'it'} alone or with others`);
  }
  const honest = recruiterTalk(plain);
  if (honest) return honest;
  if (/\b(immediately|asap)\b|\bcan (he|jayanth) (start|join)\b/i.test(question)) return byIntent('available', tokens);
  if (score('available') >= 5) return byIntent('available', tokens);

  if (!named.length && /\b(best|favou?rite|most (impressive|interesting|complex)|top|proudest|main|flagship|strongest)\b.*\b(project|work)\b|\bwhich (one |project )?is (the )?best\b|\bbest one\b/.test(plain)) {
    return bestProject();
  }
  if (!skills.length && /\b(good|best) at\b/.test(plain)) return byIntent('skills', [...tokens, 'strongest']);
  if (/\bwhat does (he|jayanth) do\b|\bwhat is (he|jayanth) (doing|working on)\b|\bday to day\b|\b(role|work|job) there\b/.test(plain)) {
    return byIntent('current', tokens);
  }
  const topic = skills[0]?.label ?? unlisted[0];
  if (topic && /\bcertif/.test(plain)) {
    const word = topic.toLowerCase();
    const match = certifications.filter((c) => c.toLowerCase().includes(word));
    return reply(
      match.length
        ? `Yes: **${match.join('** and **')}**.`
        : `No ${topic} certification is listed.${skills.length ? ` He does list ${topic} as a skill.` : ''} His certifications are:\n\n${list(certifications)}`,
      'What are his skills?', 'Show me his projects',
    );
  }
  if (topic && /\bhow (good|strong|proficient|skilled|comfortable|well)\b|\brate\b|\blevel\b|\bexpert\b|\b(how many years|how long)\b.*\b(with|in|of|using)\b/.test(plain)) {
    const used = projects.filter((p) => skills.some((k) => p.stack.includes(k.label)));
    return reply(
      `His profile doesn't rate skill levels or count years per skill. ${
        used.length
          ? `The best evidence for ${topic} is ${sentence(used.map((p) => `**${p.name}**`))}.`
          : `${topic} ${skills.length ? 'is on his skills list' : "isn't on his list"}, so ask him at ${person.email}.`
      }`,
      'Show me his projects', 'What are his skills?',
    );
  }

  // "what tech did the asset one use?" wants one fact, not the whole project.
  if (named.length === 1) {
    if (!has('tech', 'stack', 'accuracy', 'demo', 'code', 'repo', 'source')) return projectAnswer(named[0]);
    focus = named[0];
  }
  if (named.length > 1) return projectList(named, 'Here are those projects:');

  if (has('ai', 'ml') && has('know', 'knows', 'experience', 'worked', 'done', 'skills') && !has('project', 'projects', 'role', 'position', 'engineer', 'developer', 'hire')) {
    return reply(
      `Yes. His B.Tech focused on AI & ML, and he has built an image classifier (96% accuracy) and a tweet sentiment model (87.5%).`,
      'What ML projects has he built?', 'Is he a fit for an ML role?',
    );
  }

  // Role fit: "good for a backend role?", "can he do ML?"
  if (
    score('hire') >= 4 ||
    (areaOf(tokens) && has('role', 'position', 'developer', 'engineer', 'opening', 'good', 'hire') && !has('skills', 'skill', 'projects', 'company'))
  ) {
    if (!has('contact', 'email')) return fitAnswer(areaOf(tokens));
  }

  // General explanations need the online model.
  if (!aboutHim && /^\s*(what\s+is|what's|whats|explain|define|how\s+(do|does|to|can\s+i))\b/i.test(question) && (skills.length || unlisted.length)) {
    const topic = skills[0]?.label ?? unlisted[0];
    return reply(
      `I can't explain general topics while offline. I can tell you how ${FIRST} has used ${topic}.`,
      `Does he know ${topic}?`, 'Show me his projects',
    );
  }

  if (skills.length || unlisted.length) {
    if (has('project', 'projects', 'built') && skills.length) {
      const used = projects.filter((p) => skills.some((s) => p.stack.includes(s.label)));
      if (used.length) return projectList(used, `Projects using ${sentence(skills.map((s) => s.label))}:`);
    }
    return skillAnswer(skills, unlisted);
  }

  // Follow-ups about the project just discussed.
  const pointsBack = has('it', 'that', 'this', 'there') || tokens.length <= 4;
  const elsewhere = has('navikenz', 'contact', 'resume', 'linkedin', 'projects', 'demos', 'which', 'skills');
  const wantsCode = has('repo', 'source', 'code') || (has('github') && (pointsBack && !aboutHim));
  const wantsDemo = !wantsCode && (has('demo') || (has('live', 'link', 'url') && pointsBack));
  const wantsAccuracy = has('accuracy', 'accurate');
  const whichOne = /^(and )?(that|this) one$/.test(plain) || (has('it') && has('tech', 'stack', 'use', 'used'));
  if (!elsewhere && (wantsCode || wantsDemo || wantsAccuracy || whichOne)) {
    if (!focus && !has('github')) {
      return reply(
        `Which project do you mean? ${sentence(projects.map((p) => `**${p.name}**`))}.`,
        `Tell me about ${projects[0].name}`, `Tell me about ${projects[1].name}`,
      );
    }
    if (focus && wantsCode) {
      return focus.repo
        ? reply(`Here's the [source for ${focus.name}](${focus.repo}).`, 'What other projects has he built?')
        : reply(`No repository link is listed for ${focus.name}. His [GitHub](${person.github}) is the place to look.`, 'What other projects has he built?');
    }
    if (focus && wantsDemo) {
      return focus.live
        ? reply(`[Open the ${focus.name} demo](${focus.live}).`, 'Can I see the code?', 'What other projects has he built?')
        : reply(`There's no live demo listed for ${focus.name}.`, 'Which have live demos?', 'What other projects has he built?');
    }
    if (focus && wantsAccuracy) {
      const line = focus.details.find((d) => /accuracy/i.test(d));
      return line ? reply(`**${focus.name}**: ${line}`, 'What tech did it use?') : unknown(`an accuracy figure for ${focus.name}`);
    }
  }
  const asksStack = has('stack', 'tech', 'technologies', 'framework', 'language') || (has('use', 'used') && has('it'));
  if (focus && !elsewhere && !aboutHim && !skills.length && (named.length || pointsBack) && (asksStack || has('built'))) {
    return focus.stack.length
      ? reply(`${focus.name} uses ${sentence(focus.stack)}.`, 'Can I see the code?', 'What other projects has he built?')
      : unknown(`the tech stack for ${focus.name}`);
  }
  if (named.length === 1) return projectAnswer(named[0]);
  if (focus && !aboutHim && !elsewhere && !skills.length && (has('more', 'detail', 'details', 'elaborate', 'explain') || /^(and )?(that|this) one$/.test(plain))) {
    return projectAnswer(focus);
  }

  if (has('who') && (aboutHim || has('this', 'guy', 'person'))) return byIntent('about', tokens);
  if (has('where') && has('study', 'studied')) return byIntent('education', tokens);
  if (has('where') && has('work', 'works', 'working', 'job', 'employed')) return byIntent('current', tokens);
  if (has('before', 'previous', 'previously', 'earlier') && !has('projects', 'study')) return byIntent('internship', tokens);
  if (has('how') && has('long') || has('yoe') || (has('years', 'much') && has('experience'))) return byIntent('duration', tokens);
  if (has('when') && has('join', 'joined', 'start', 'started')) return byIntent('joined', tokens);
  if (has('when') && has('graduate', 'graduated', 'graduation')) {
    return reply(`He studied ${degree.title} at ${degree.place} from ${degree.years}.`, 'What is his GPA?');
  }

  if (has('more', 'elaborate', 'details', 'else', 'another') && tokens.length <= 6) {
    const previous = [...history].reverse().find((t) => t.role === 'user')?.text;
    const topic = previous ? scoreIntents(tokenize(previous))[0]?.[0] : undefined;
    if (focus) return projectAnswer(focus);
    if (justListed.length) return projectAnswer(justListed[0]);
    if (topic === 'current' || topic === 'joined' || topic === 'duration') return experienceAnswer();
    if (topic === 'education' || topic === 'gpa') return byIntent('coursework', tokens);
    if (topic === 'skills') return projectList(projects, 'Here is where those skills show up:');
    if (topic === 'about') return experienceAnswer();
  }

  // "work" alone should not beat a clearer topic; a weak score means we don't really know.
  const best = scores[0];
  if (best && best[1] >= 2) return byIntent(best[0], tokens);
  if (has('work', 'works', 'working')) return byIntent('current', tokens);
  return fallback();
};

const ASKING = new Set(['who', 'what', 'whats', 'where', 'when', 'how', 'why', 'does', 'is', 'can', 'has', 'did', 'which', 'tell', 'show']);

/** `history` is the conversation before `question`. Handles two questions asked in one message. */
export const answerLocally = (question: string, history: Turn[] = []): LocalAnswer => {
  // "skills, projects and contact"
  const topics = question.split(/,|&|\band\b/i).map((p) => plainText(p).replace(/^(tell me |show me |give me )?(about )?(his )?/, ''));
  if (topics.length > 1 && topics.every((t) => /^(skills?|projects?|contact( details| info)?|experience|education|resume|certifications?)$/.test(t))) {
    const answers = topics.map((t) => answerOne(t, history));
    return reply(answers.map((a) => a.text).join('\n\n'), ...answers[answers.length - 1].suggestions);
  }
  const parts = question.split(/\?\s+|\s*\b(?:and|also)\b\s*/i).filter((p) => p.trim());
  // Only split when every part reads as a question of its own ("React and Node" stays whole).
  const isCompound = parts.length === 2 && parts.every((p) => ASKING.has(tokenize(p)[0] ?? '') && tokenize(p).length >= 2);
  if (!isCompound) return answerOne(question, history);
  const first = answerOne(parts[0], history);
  const second = answerOne(parts[1], [...history, { role: 'user', text: parts[0] }, { role: 'model', text: first.text }]);
  return first.text === second.text ? first : reply(`${first.text}\n\n${second.text}`, ...second.suggestions);
};

/** Chips to show after an online answer, based on what was just discussed. */
export const suggestFollowUps = (question: string, answer: string, asked: string[] = []): string[] => {
  const inAnswer = projectsIn(answer);
  const tokens = tokenize(question);
  const topic = scoreIntents(tokens)[0]?.[0];
  const pool: string[] =
    inAnswer.length > 1 ? ['Tell me about the first one', 'Tell me about the second one', 'Which have live demos?']
    : inAnswer.length === 1 ? ['What tech did it use?', 'What other projects has he built?', 'Is he a fit for a full-stack role?']
    : topic === 'skills' ? ['Which projects use React?', 'Is he a fit for a backend role?', 'Show me his projects']
    : topic === 'current' || topic === 'experience' || topic === 'joined'
      ? ['What are his skills?', 'Show me his projects']
    : topic === 'education' || topic === 'gpa' ? ['Any certifications?', 'Where does he work now?', 'Show me his projects']
    : ["What's his best project?", 'Why should I hire him?', 'How do I contact him?'];
  const seen = new Set([...asked, question].map((q) => q.toLowerCase()));
  return [...pool, 'Where does he work now?', 'What are his skills?', 'Can I see his resume?']
    .filter((s, i, all) => !seen.has(s.toLowerCase()) && all.indexOf(s) === i)
    .slice(0, 3);
};
