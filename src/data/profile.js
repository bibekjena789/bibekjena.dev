// Everything personal on the site lives here, so copy changes never touch components.

export const profile = {
  name: 'Bibek Jena',
  domain: 'bibekjena.dev',
  location: 'Odisha, India',
  // The hero headline, one entry per line. The second line is highlighted.
  heading: ['I build the systems', 'behind the app.'],
  summary: 'Full-stack developer and team lead. I build the APIs, data models, and deployment workflows behind products used in day-to-day business.',
  tagline: 'Route / Switch / Succeed',
};

// Only email, LinkedIn and GitHub on purpose: no phone number (a test checks this).
export const contactLinks = [
  { label: 'Email', text: 'bibekjena7709@gmail.com', href: 'mailto:bibekjena7709@gmail.com' },
  { label: 'LinkedIn', text: 'Professional profile', href: 'https://www.linkedin.com/in/bibek-jena-024bba2a3' },
  { label: 'GitHub', text: '@bibekjena789', href: 'https://github.com/bibekjena789' },
];

// The three cards under the hero.
export const highlights = [
  { label: 'Current role', title: 'Full-Stack Developer / Team Lead', detail: 'Pixizip Solution Pvt. Ltd.' },
  { label: 'In the classroom', title: 'Guest Lecturer, IT', detail: 'Sparsh College of Management' },
  { label: 'Education', title: 'M.Sc. Information Technology', detail: 'Ravenshaw University · 2025' },
];

// Each entry can have bullet `points`, a `description` paragraph, both or neither.
export const experience = [
  {
    label: 'Full-time',
    title: 'Full-Stack Developer & Team Lead',
    organization: 'Pixizip Solution Pvt. Ltd.',
    points: [
      'Design REST APIs and data models for CRM, bookings, and staff operations.',
      'Own backend deployment and troubleshooting across Linux VPS and AWS EC2, including reverse proxies, workers, database migrations, backups, DNS, and TLS.',
      'Handle Google Play Console releases, from app bundles and testing tracks to production updates.',
    ],
  },
  {
    label: 'Part-time',
    title: 'Guest Lecturer, Information Technology',
    organization: 'Sparsh College of Management',
    description: 'Teach undergraduate machine learning, mathematical foundations, and practical programming. Prepare supporting course materials.',
  },
  {
    label: '2025',
    title: 'M.Sc. Information Technology',
    organization: 'Ravenshaw University',
  },
];

// `tone` picks the icon colour in components.css: code, data, web or deploy.
export const toolkit = [
  {
    icon: '</>',
    tone: 'code',
    title: 'Backend',
    description: 'Python, Django REST Framework, Flask, FastAPI, Node.js, Express, Laravel, REST, JWT, OTP, role-based access.',
  },
  {
    icon: 'DB',
    tone: 'data',
    title: 'Data & realtime',
    description: 'PostgreSQL, MySQL, MongoDB, Prisma, Redis, Celery, and Socket.IO.',
  },
  {
    icon: 'UI',
    tone: 'web',
    title: 'Web & mobile',
    description: 'JavaScript, React, Next.js, Vite, Expo React Native, HTML, and CSS.',
  },
  {
    icon: 'OPS',
    tone: 'deploy',
    title: 'Production',
    description: 'Ubuntu, AWS EC2, Nginx, Gunicorn, PM2, Docker, Firebase Hosting, Cloudflare, and Google Play Console.',
  },
];
