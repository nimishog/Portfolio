export const me = {
  name: 'Nimish Awasthi',
  // Set CONTACT_EMAIL in .env (local) or in the host's settings. Empty = no email links anywhere.
  email: import.meta.env.CONTACT_EMAIL || process.env.CONTACT_EMAIL || '',
  github: 'https://github.com/nimishog',
  linkedin: 'https://www.linkedin.com/in/nimish-aw/',
  resume: '/nimish-awasthi-resume.pdf',
  title: 'Nimish Awasthi | AI and Backend Engineering Student',
  description:
    'Nimish Awasthi is a third-year B.Tech CSE (Data Science) student at Manipal University Jaipur who builds and load-tests AI and backend systems. Open to internships.',
};

// Shown on the page and as FAQPage data, so search and answer engines read the same words people do.
export const faq = [
  {
    q: 'Who is Nimish Awasthi?',
    a: 'Nimish Awasthi is a third-year B.Tech student in Computer Science and Engineering (Data Science) at Manipal University Jaipur, India, who builds AI and backend systems, deploys them on AWS and measures how they hold up under load.',
  },
  {
    q: 'What has Nimish built?',
    a: 'Three deployed projects: Distributed Legal RAG, which answers legal questions with citations; DriftGuard, which retrains machine learning models when their data changes; and CuraCare, an AI-assisted patient intake platform for hospitals.',
  },
  {
    q: 'Is Nimish available for an internship?',
    a: 'Yes. Nimish is looking for software engineering, backend and AI/ML internships, on-site anywhere or remote, and can start once the department issues a No Objection Certificate (NOC).',
  },
  {
    q: 'Which technologies does Nimish use?',
    a: 'Python, C++, JavaScript, TypeScript and SQL, with FastAPI, Node.js, React, PostgreSQL, Redis, Docker, GitHub Actions and AWS Lambda.',
  },
  {
    q: 'When does Nimish graduate?',
    a: 'Mid-2028. Nimish started the degree in August 2024 and has a CGPA of 8.62 out of 10 through the fourth semester, with two Dean’s List awards.',
  },
];
