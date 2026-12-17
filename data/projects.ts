export type PortfolioProject = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  purpose: string;
  features: string[];
  skills: string[];
  contribution: string;
  image?: string;
  imageAlt?: string;
  logo?: string;
  repository?: string;
  liveUrl?: string;
};

export const portfolioProjects: PortfolioProject[] = [
  {
    slug: "moodmate", title: "MoodMate", category: "Mobile · Wellness",
    summary: "A Flutter app for mood tracking, context-aware wellness suggestions, and weekly trends.",
    purpose: "Help people record how they feel and discover relevant activities based on mood, location, goals, and preferences.",
    features: ["Two-step mood and location logging", "Recommendations with allergy filtering and alternatives", "Weekly trends and risk-level visualization", "Saved preferences and goals"],
    skills: ["Flutter", "Dart", "Provider", "SharedPreferences", "fl_chart", "Recommendation logic"],
    contribution: "Built the Flutter screens, state flow, recommendation interface, and preference controls documented in the repository.",
    image: "/assets/projects/moodmate/01-home.png", imageAlt: "MoodMate mood tracking home screen",
    repository: "https://github.com/AbeywickramaUS/MoodMate",
  },
  {
    slug: "selling-price-calculator", title: "Selling Price Calculator", category: "Web · Business tools",
    summary: "A browser calculator for working out selling prices and profit in Sri Lankan rupees.",
    purpose: "Make pricing decisions clearer by combining unit and shared costs, profit targets, tax, discounts, and rounding in one place.",
    features: ["Markup, margin, and fixed-profit modes", "Per-unit and batch cost allocation", "Live cost and profit breakdown", "Saved calculation history, CSV export, and offline support"],
    skills: ["JavaScript", "HTML", "CSS", "PWA", "LocalStorage", "Pricing calculations"],
    contribution: "Implemented the calculator workflow, pricing logic, responsive interface, and local draft/history storage visible in the repository.",
    repository: "https://github.com/AbeywickramaUS/selling-price-calculator",
    liveUrl: "https://selling-price-calculator-delta.vercel.app",
    logo: "/assets/projects/selling-price-calculator-logo.svg",
  },
  {
    slug: "gifmira", title: "GifMira", category: "Web · Commerce",
    summary: "An online gift shop for K-beauty, accessories, and ready-to-gift sets in Sri Lanka.",
    purpose: "Make it easy to discover thoughtful gifts, build a bag, and place an order through WhatsApp.",
    features: ["Skincare, accessories, gift sets, and minis collections", "Product cards with add-to-bag actions", "Checkout that creates an order ID", "WhatsApp handoff with the order details"],
    skills: ["Next.js", "React", "E-commerce UI", "Responsive design", "WhatsApp ordering"],
    contribution: "Built a storefront experience with product discovery, bag and checkout flows, and a WhatsApp ordering handoff shown on the live site.",
    image: "/assets/projects/gifmira-banner.png",
    imageAlt: "GifMira gift shop banner with logo and gift products",
    liveUrl: "https://gifmira.vercel.app/",
  },
  {
    slug: "pos-system", title: "POS System", category: "Desktop · Retail",
    summary: "An offline point-of-sale application for store sales, stock, receipts, and reporting.",
    purpose: "Support daily retail operations on a Windows PC, including checkout, inventory, returns, and local record keeping.",
    features: ["Checkout with receipt printing", "Stock receiving, expiry tracking, and corrections", "Returns, invoice voids, and borrower ledger", "Local MongoDB transactions for sales and stock consistency"],
    skills: ["React", "Vite", "Express", "MongoDB", "Electron", "JavaScript", "Receipt printing"],
    contribution: "Developed the React interface, local API and database workflows represented in the repository. The project includes tests for inventory and return scenarios.",
    image: "/assets/projects/pos-super-mart-logo.jpg",
    imageAlt: "Abeywickrama Super Mart logo for the POS System",
    repository: "https://github.com/AbeywickramaUS/POS-system",
  },
  {
    slug: "meal-dish-mad", title: "Meal Dish MAD · Employee Records", category: "Android · Firebase",
    summary: "A Kotlin Android app for adding, viewing, editing, and deleting employee records in Firebase.",
    purpose: "Practice a complete mobile CRUD workflow backed by Firebase Realtime Database.",
    features: ["Add employee name, age, and salary", "List records with a RecyclerView", "Open a record to edit or delete it", "Read and write data through Firebase Realtime Database"],
    skills: ["Kotlin", "Android", "Firebase Realtime Database", "RecyclerView", "CRUD"],
    contribution: "Implemented the Android activities and Firebase record operations visible in the repository. This repository contains an employee records app, not the Meal Dish Shop storefront shown elsewhere in the portfolio.",
    logo: "/assets/projects/employee-records-logo.svg",
    repository: "https://github.com/AbeywickramaUS/Meal_Dish-MAD",
  },
  {
    slug: "aquavet", title: "AquaVet", category: "Mobile · Aquarium care",
    summary: "A cross-platform app for fish disease diagnosis and aquarium management.",
    purpose: "Help aquarium owners identify possible fish health issues and organize care information.",
    features: ["Fish disease diagnosis interface", "Aquarium management workflow", "Mobile client connected to a Python backend"],
    skills: ["React Native", "Python", "REST APIs"],
    contribution: "Built a cross-platform mobile experience and backend integration, as described in the portfolio.",
    image: "/assets/projects/aquavet/01-diagnosis.png", imageAlt: "AquaVet diagnosis interface",
  },
  {
    slug: "tourism-management", title: "Tourism Management", category: "Web · Full stack",
    summary: "A MERN platform for tourism workflows with secure sign-in.",
    purpose: "Bring tourism management tasks into a single web platform.",
    features: ["Full-stack web workflow", "JWT-based authentication", "Backend optimization"],
    skills: ["MongoDB", "Express", "React", "Node.js", "JWT"],
    contribution: "Worked on the full-stack application and backend, as described in the portfolio.",
    image: "/assets/projects/tourism/01-landing.png", imageAlt: "Tourism Management landing page",
  },
  {
    slug: "e-commerce-platforms", title: "E-Commerce Platforms", category: "Web · Commerce",
    summary: "Meal Dish Shop and Bookwarm commerce projects shown in the portfolio.",
    purpose: "Explore product browsing and shopping flows through web application builds.",
    features: ["Commerce interface concepts", "Backend workflows", "Authentication work"],
    skills: ["MERN", "Java", "Authentication"],
    contribution: "Built commerce-related UI and backend work represented in the portfolio. A matching public source repository has not yet been confirmed.",
    image: "/assets/projects/ecommerce/01-meal-dish-shop.png", imageAlt: "Meal Dish Shop interface",
  },
];

export function getProject(slug: string) { return portfolioProjects.find((project) => project.slug === slug); }
