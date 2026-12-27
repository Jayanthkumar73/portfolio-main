// Single source of truth for the page AND the chatbot. Edit facts here.
// Keep this file free of imports and browser APIs: api/chat.ts loads it on the server.

export const person = {
  name: 'Jayanth Kumar',
  fullName: 'Samatham Jayanth Kumar',
  role: 'Full-time Developer',
  company: 'Navikenz',
  location: 'Bhimavaram, India',
  email: 's.jayanthkumr12@gmail.com',
  phone: '+91 7306028068',
  github: 'https://github.com/Jayanthkumar73',
  linkedin: 'https://www.linkedin.com/in/s-jayanth-kumar/',
  resume: 'https://drive.google.com/file/d/1Aiinn9XWRQK9hLq0VYz7pZgWdCoCYt2O/view?usp=sharing',
  photo: '/photo-cutout.webp',
  summary:
    'I build full-stack web apps and have a soft spot for machine learning. B.Tech in Computer Science (AI & ML) from SRM University AP, now a developer at Navikenz.',
};

export interface Job {
  role: string;
  company: string;
  start: string;
  end: string;
  points: string[];
  stack: string[];
}

export const experience: Job[] = [
  {
    role: 'Full-time Developer',
    company: 'Navikenz',
    start: 'Mar 2026',
    end: 'Present',
    points: ['Building and shipping software as a full-time member of the development team.'],
    stack: [],
  },
];

export const education = [
  {
    title: 'B.Tech, Computer Science (AI & ML)',
    place: 'SRM University AP',
    years: '2022 – 2026',
    score: 'CGPA 9.13 / 10',
  },
  {
    title: 'Class 12, B.I.E.A.P',
    place: 'Chaitanya Junior College',
    years: '2020 – 2022',
    score: '969 / 1000',
  },
];

export const certifications = [
  'MongoDB Node.js Certified Associate Developer',
  'Agile Project Management by Google',
];

export const achievements = ['Rank 5178 in EAMCET'];

export interface Project {
  id: string;
  name: string;
  kind: 'Web app' | 'Machine learning' | 'Tool';
  blurb: string;
  details: string[];
  stack: string[];
  live?: string;
  repo?: string;
}

export const projects: Project[] = [
  {
    id: 'assets',
    name: 'Asset Management System',
    kind: 'Web app',
    blurb: 'Tracks an organisation’s assets, who holds them, and when they need servicing.',
    details: [
      'REST APIs with Express and MongoDB, using modular routes and Mongoose schemas.',
      'A service suggestion engine that raises preventive maintenance alerts.',
      'Automated API tests in Postman for asset creation, vendor assignment and scheduling.',
    ],
    stack: ['React', 'Node.js', 'Express.js', 'REST APIs', 'MongoDB', 'Postman'],
    live: 'https://asset-management-azure-two.vercel.app/',
    repo: 'https://github.com/Jayanthkumar73/Asset-Management',
  },
  {
    id: 'resnet',
    name: 'Animal Image Classifier',
    kind: 'Machine learning',
    blurb: 'Recognises animals in photos using a fine-tuned ResNet-18.',
    details: [
      'Transfer learning with data augmentation.',
      'Fine-tuned the final layers, reaching 96% accuracy.',
    ],
    stack: ['Python', 'ResNet-18', 'Transfer Learning'],
  },
  {
    id: 'tweets',
    name: 'Tweet Sentiment Analysis',
    kind: 'Machine learning',
    blurb: 'Sorts tweets into sad, neutral or happy.',
    details: [
      'Text cleaning, tokenisation, CountVectorizer and TF-IDF features.',
      'Compared Naive Bayes, Logistic Regression and Linear SVC, reaching 87.5% accuracy.',
    ],
    stack: ['Python', 'TF-IDF', 'Naive Bayes', 'Linear SVC'],
  },
  {
    id: 'prompt',
    name: 'Prompt Perfect',
    kind: 'Tool',
    blurb: 'A browser extension that rewrites rough prompts before you send them to ChatGPT, Gemini or Claude.',
    details: ['Runs inside the chat page using the Chrome extension APIs.'],
    stack: ['JavaScript', 'Chrome Extension API', 'HTML5', 'CSS3'],
  },
  {
    id: 'ytdl',
    name: 'YouTube Downloader',
    kind: 'Tool',
    blurb: 'Saves videos in the format and quality you pick, including audio only.',
    details: ['A small Flask front end over yt-dlp.'],
    stack: ['Python', 'Flask', 'yt-dlp'],
  },
];

export const skillGroups: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['JavaScript', 'TypeScript', 'Python'] },
  { group: 'Front end', items: ['React', 'Next.js', 'HTML5', 'CSS3'] },
  { group: 'Back end', items: ['Node.js', 'Express.js', 'REST APIs', 'Flask'] },
  { group: 'Data', items: ['MongoDB', 'MySQL', 'Firebase'] },
  { group: 'Cloud and data platforms', items: ['Azure', 'Databricks'] },
  { group: 'Tools', items: ['Git', 'VS Code', 'Postman'] },
];

export const coursework = [
  'Data Structures and Algorithms',
  'Object-Oriented Programming',
  'Operating Systems',
  'Computer Networks',
  'DBMS',
];
