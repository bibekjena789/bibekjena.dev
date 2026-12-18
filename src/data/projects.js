// Project filter buttons. Every project's `group` must match one of these ids.
export const filters = [
  { id: 'all', label: 'All projects' },
  { id: 'product', label: 'Business platforms' },
  { id: 'tools', label: 'Backend & prototypes' },
];

// "product" projects get a large card with artwork:
//   code  - two letters shown big on the card
//   tone  - card colour: teal, olive, aqua or moss
//   art   - illustration: dashboard, dots, route or pulse
// "tools" projects get a smaller text-only card.
export const projects = [
  {
    id: 'pixiflow',
    group: 'product',
    category: 'CRM & WORKFORCE',
    title: 'PixiFlow',
    description: 'Developed backend workflows for leads, follow-ups, attendance, expenses, and support. Worked on multi-organization access, roles, audit logging, and background email.',
    stack: 'Django · DRF · PostgreSQL · Redis · Celery',
    code: 'PF',
    tone: 'teal',
    art: 'dashboard',
    links: [
      { href: 'https://play.google.com/store/apps/details?id=com.org.pixiflow', label: 'Google Play' },
    ],
  },
  {
    id: 'pixidrugs',
    group: 'product',
    category: 'PHARMACY OPERATIONS',
    title: 'PixiDrugs',
    description: 'Worked on Laravel services, API integrations, and MySQL-backed data management for pharmacy stock tracking, billing, and sales.',
    stack: 'Laravel · MySQL · API integration',
    code: 'PD',
    tone: 'olive',
    art: 'dots',
    links: [
      { href: 'https://pixidrugs.com/about', label: 'Product & team' },
      { href: 'https://play.google.com/store/apps/details?id=com.medico.pixidrugs', label: 'Google Play' },
    ],
  },
  {
    id: 'pixiyatra',
    group: 'product',
    category: 'VEHICLE BOOKING',
    title: 'PixiYatra',
    description: 'Built vehicle and amenity management, booking availability, authentication, and booking-status APIs. Integrated routing and helped deploy the staff dashboard.',
    stack: 'Django · PostgreSQL · React · OSRM',
    code: 'PY',
    tone: 'aqua',
    art: 'route',
    links: [
      { href: 'https://play.google.com/store/apps/details?id=com.org.pixiyatra', label: 'Customer app' },
      { href: 'https://play.google.com/store/apps/details?id=com.org.pixiyatra_driver', label: 'Driver app' },
    ],
  },
  {
    id: 'pixi-restro',
    group: 'product',
    category: 'RESTAURANT OPERATIONS',
    title: 'Pixi Restro',
    description: 'Worked on menus, orders, dashboard APIs, and live staff updates. Set up Docker services, Firebase Hosting, and Android builds.',
    stack: 'Node.js · Express · MongoDB · Socket.IO · Expo',
    code: 'PR',
    tone: 'moss',
    art: 'pulse',
    links: [],
    notes: 'REST APIs handle operational records; Socket.IO carries live updates to staff interfaces.',
  },
  {
    id: 'omm-sai-ram',
    group: 'tools',
    category: 'FOOD DELIVERY',
    title: 'Omm Sai Ram Fast Food',
    description: 'Configured the Node.js and MongoDB backend, set up media and payment integrations in development, and deployed the API behind Nginx with HTTPS.',
    stack: 'Node.js · MongoDB · Cloudinary · Razorpay',
  },
  {
    id: 'safeinjury',
    group: 'tools',
    category: 'RENTALS',
    title: 'SafeInjury Bike Rental',
    description: 'Contributed to rental workflows and database-backed API services.',
    stack: 'Django · REST APIs · PostgreSQL',
  },
  {
    id: 'auth-attendance',
    group: 'tools',
    category: 'IDENTITY & DATA',
    title: 'Authentication & attendance services',
    description: 'Designed user, role, and attendance models, with schema validation, migrations, and role seeding.',
    stack: 'Express · Prisma · PostgreSQL',
  },
  {
    id: 'facial-expression',
    group: 'tools',
    category: 'COMPUTER VISION',
    title: 'Facial expression classification',
    description: 'Built a browser-based prototype with a consent flow, face detection, model scores, and inference timing.',
    stack: 'Flask · PyTorch · EfficientNet-B0 · YOLOv8 · OpenCV',
  },
  {
    id: 'web-search',
    group: 'tools',
    category: 'SEARCH',
    title: 'Web search prototype',
    description: 'Worked on a Python crawler and search backend for discovering and retrieving web content.',
    stack: 'Python · Django · Beautiful Soup',
  },
  {
    id: 'chalachitra',
    group: 'tools',
    category: 'FULL-STACK APPLICATION',
    title: 'Chalachitra Avlokan',
    description: 'Built a responsive movie-review application with authentication, review management, and database integration.',
    stack: 'Full-stack development · Authentication',
  },
];
