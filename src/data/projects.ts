export type ProjectCategory = 'Web' | 'Enterprise' | 'Mobile' | 'Game';

export type Project = {
  slug: string;
  number: string;
  title: string;
  category: ProjectCategory;
  descriptor: string;
  description: string;
  details: string;
  highlights: string[];
  stack: string[];
  repositoryUrl: string;
  liveUrl?: string;
  previewImage?: string;
  previewKind?: 'screenshot' | 'illustration' | 'asset';
  visual: 'commerce' | 'booking' | 'logistics' | 'enterprise' | 'mobile';
};

export const projects: Project[] = [
  {
    slug: 'forge',
    number: '01',
    title: 'Forge',
    category: 'Game',
    descriptor: 'Two-player strategy game',
    description:
      'A two-player strategy game with local play, a bot opponent and online multiplayer.',
    details:
      'A TypeScript rules engine drives resource collection, trading and building on a 19-tile board. Online play uses a WebSocket service for matchmaking, move validation and reconnection.',
    highlights: [
      'Local, bot and online play',
      'Interactive board and game controls',
      'Online matchmaking and reconnection',
    ],
    stack: ['React', 'TypeScript', 'PixiJS', 'Node.js', 'WebSockets'],
    repositoryUrl: 'https://github.com/hellohirusha/hexari',
    liveUrl: 'https://forge.hirusha.space/',
    previewImage: 'projects/forge-6106d664.png',
    previewKind: 'screenshot',
    visual: 'enterprise',
  },
  {
    slug: 'hexari',
    number: '02',
    title: 'Hexari',
    category: 'Web',
    descriptor: 'Board intelligence platform',
    description:
      'A strategy workspace for board analysis, game tracking, trade decisions and AI coaching.',
    details:
      'A 19-tile board editor ranks opening positions by production, resource diversity and port access. The game tracker can pass recorded positions to the trade calculator and an optional AI coach.',
    highlights: [
      'Interactive board analysis and opening comparisons',
      'Game tracking and trade evaluation',
      'Statistics and AI coaching',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'PixiJS', 'Node.js'],
    repositoryUrl: 'https://github.com/hellohirusha/hexari',
    liveUrl: 'https://hexari.hirusha.space/',
    previewImage: 'projects/hexari.png',
    previewKind: 'screenshot',
    visual: 'booking',
  },
  {
    slug: 'ownstall',
    number: '03',
    title: 'Ownstall',
    category: 'Web',
    descriptor: 'Multi-tenant commerce',
    description: 'A commerce platform bringing storefronts, checkout, and seller tools together.',
    details:
      'Go and GraphQL services separate seller, buyer and platform administration roles, with PostgreSQL row-level security for tenant isolation. Stripe Checkout and webhooks support payment and order processing.',
    highlights: [
      'Seller storefronts and product management',
      'Buyer checkout and Stripe integration',
      'Campaigns, support, and administration',
    ],
    stack: ['Go', 'GraphQL', 'React', 'Expo', 'PostgreSQL'],
    repositoryUrl: 'https://github.com/hellohirusha/ownstall',
    liveUrl: 'https://ownstall.hirusha.space/',
    previewImage: 'projects/ownstall.png',
    previewKind: 'screenshot',
    visual: 'commerce',
  },
  {
    slug: 'solemate',
    number: '04',
    title: 'SoleMate',
    category: 'Mobile',
    descriptor: 'Android footwear marketplace',
    description:
      'An Android marketplace for discovering footwear, managing stores and following orders.',
    details:
      'SoleMate brings buyer, seller and administrator workflows into a native Android app. Firebase supports identity and marketplace data, while SQLite keeps cart items on the device and Google Maps displays available location markers.',
    highlights: [
      'Product discovery, wishlist and local shopping cart',
      'Seller store management and order tracking',
      'Administrator tools and PayHere sandbox checkout',
    ],
    stack: ['Java', 'Android', 'Firebase', 'SQLite', 'Google Maps'],
    repositoryUrl: 'https://github.com/hellohirusha/solemate',
    previewImage: 'projects/solemate.webp',
    previewKind: 'illustration',
    visual: 'mobile',
  },
  {
    slug: 'smart-city-360',
    number: '05',
    title: 'SmartCity360',
    category: 'Web',
    descriptor: 'City operations workspace',
    description:
      'A city operations workspace for simulated infrastructure, complaints and policy rules.',
    details:
      'A React and Spring Boot workspace for reviewing zones, processing meter readings, routing complaints and evaluating policies. Complaints, policies and accounts persist in PostgreSQL; the infrastructure and meter data are simulated.',
    highlights: [
      'Simulated zone hierarchy and streetlight controls',
      'Complaint routing and policy evaluation',
      'Meter-stream processing and role-based accounts',
    ],
    stack: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL'],
    repositoryUrl: 'https://github.com/hellohirusha/smart-city-360',
    previewImage: 'projects/smart-city-360.webp',
    previewKind: 'illustration',
    visual: 'enterprise',
  },
  {
    slug: 'docket',
    number: '06',
    title: 'Docket',
    category: 'Web',
    descriptor: 'Resource reservation',
    description: 'A central place to book resources and manage reservations.',
    details:
      'Docket is a reservation management system with booking conflict checks, role-based access, and an availability timeline.',
    highlights: [
      'Resource booking and availability',
      'Reservation lifecycle and audit history',
      'Role-based access for administrators and members',
    ],
    stack: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL'],
    repositoryUrl: 'https://github.com/hellohirusha/docket',
    previewImage: 'projects/docket.webp',
    previewKind: 'illustration',
    visual: 'booking',
  },
  {
    slug: 'globaltrade-logistics',
    number: '07',
    title: 'GlobalTrade Logistics',
    category: 'Enterprise',
    descriptor: 'Supply-chain operations',
    description: 'An operations platform for shipments, inventory, and supply-chain visibility.',
    details:
      'A Jakarta EE application for coordinating logistics workflows, with shipment tracking, inventory signals, vendor monitoring, and compliance audit trails.',
    highlights: [
      'Shipment and inventory monitoring',
      'Vendor performance and compliance records',
      'Operational alerts and telemetry',
    ],
    stack: ['Java', 'Jakarta EE', 'Payara', 'MySQL'],
    repositoryUrl: 'https://github.com/hellohirusha/globaltrade-logistics',
    previewImage: 'projects/globaltrade-logistics.webp',
    previewKind: 'illustration',
    visual: 'logistics',
  },
  {
    slug: 'techmart',
    number: '08',
    title: 'TechMart',
    category: 'Enterprise',
    descriptor: 'Enterprise commerce',
    description: 'An e-commerce platform built around a modular enterprise architecture.',
    details:
      'TechMart is a Jakarta EE commerce application packaged as an EAR, with separate common, business, web, and assembly modules.',
    highlights: [
      'Multi-module EAR architecture',
      'REST resources and dashboard',
      'Messaging and containerized setup',
    ],
    stack: ['Java', 'Jakarta EE', 'Payara', 'Docker', 'JMS'],
    repositoryUrl: 'https://github.com/hellohirusha/techmart',
    previewImage: 'projects/techmart.webp',
    previewKind: 'illustration',
    visual: 'enterprise',
  },
  {
    slug: 'personal-portfolio',
    number: '09',
    title: 'Personal Portfolio',
    category: 'Web',
    descriptor: 'Portfolio website',
    description:
      'This personal website, presenting projects, education and software engineering skills.',
    details:
      'A statically generated portfolio with project pages, responsive layouts and interactive 3D experiences.',
    highlights: [
      'Project gallery and individual project pages',
      'Interactive 3D project previews',
      'Responsive layout and theme selection',
    ],
    stack: ['Astro', 'React', 'TypeScript', 'Three.js'],
    repositoryUrl: 'https://github.com/hellohirusha/hellohirusha',
    previewImage: 'brand/hirusha-mark.svg',
    previewKind: 'asset',
    visual: 'commerce',
  },
  {
    slug: 'microstores-mobile',
    number: '10',
    title: 'Microstores Mobile',
    category: 'Mobile',
    descriptor: 'Mobile commerce',
    description: 'A mobile storefront experience for browsing, carts, and demo orders.',
    details:
      'A React Native and Expo application for browsing micro-stores, managing a cart, and exploring an order flow. Orders and product data are presented as demo content.',
    highlights: [
      'Store and product browsing',
      'Cart and stock validation',
      'Persistent sessions and demo order history',
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'AsyncStorage'],
    repositoryUrl: 'https://github.com/hellohirusha/microstores-mobile',
    previewImage: 'projects/microstores-mobile.jpg',
    previewKind: 'asset',
    visual: 'mobile',
  },
];
