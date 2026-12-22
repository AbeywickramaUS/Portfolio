export type PortfolioProject = {
  slug: string;
  title: string;
  kind: string;
  summary: string;
  purpose: string;
  features: string[];
  skills: string[];
  contribution: string;
  /** Only real screenshots of the running project belong here. */
  image?: { src: string; alt: string; width: number; height: number };
  repository?: string;
  liveUrl?: string;
};

/** Projects with a real screenshot lead the page; the rest are listed below them. */
export const portfolioProjects: PortfolioProject[] = [
  {
    slug: "pos-system",
    title: "POS System",
    kind: "Windows desktop app",
    summary: "A point of sale for retail shops. It handles checkout, receipts and stock, and keeps working when the internet doesn't.",
    purpose: "Run a shop's whole day from one Windows PC: checkout, inventory, returns and the credit book, with every record kept locally.",
    features: [
      "Checkout with receipt printing",
      "Stock receiving, expiry tracking and corrections",
      "Returns, voided invoices and a ledger for customers who buy on credit",
      "Local MongoDB transactions, so a sale and its stock change always agree",
    ],
    skills: ["React", "Vite", "Express", "MongoDB", "Electron", "JavaScript"],
    contribution: "I built the React interface, the local API and the database workflows. The tests cover inventory and returns, where a mistake costs the shop money.",
    image: { src: "/assets/projects/showcase/pos-system.webp", alt: "POS dashboard with today's revenue, a 30-day sales chart and a low stock alert", width: 1000, height: 606 },
    repository: "https://github.com/AbeywickramaUS/POS-system",
  },
  {
    slug: "gifmira",
    title: "GifMira",
    kind: "Online shop",
    summary: "An online gift shop for K-beauty, accessories and ready-made gift sets, delivered across Sri Lanka.",
    purpose: "Make it easy to find a thoughtful gift, fill a bag and place the order on WhatsApp, where the conversation with the shop carries on.",
    features: [
      "Skincare, accessories, gift sets and minis",
      "Add to bag straight from the product card",
      "Checkout that creates an order ID",
      "The full order handed over to WhatsApp",
    ],
    skills: ["Next.js", "React", "WhatsApp ordering"],
    contribution: "I built the storefront: browsing, the bag, checkout and the WhatsApp handoff.",
    image: { src: "/assets/projects/showcase/gifmira.png", alt: "GifMira home page with the headline Little Gifts, Big Smiles and a maroon gift box", width: 1866, height: 1077 },
    liveUrl: "https://gifmira.vercel.app/",
  },
  {
    slug: "moodmate",
    title: "MoodMate",
    kind: "Mobile app",
    summary: "Log a mood and where you are, and get something small that might help, like desk stretches after a frustrating meeting.",
    purpose: "Help working adults record how they feel and find an activity that suits their mood, location, goals and preferences.",
    features: [
      "Mood and location logged in two steps",
      "Suggestions that respect allergies and offer alternatives",
      "Weekly trends with a risk level",
      "Saved preferences and goals",
    ],
    skills: ["Flutter", "Dart", "Provider", "SharedPreferences", "fl_chart"],
    contribution: "I built the Flutter screens, the state flow, the recommendation interface and the preference controls.",
    image: { src: "/assets/projects/showcase/moodmate.webp", alt: "MoodMate suggesting desk stretches, power walking and chair yoga for a frustrated mood at the office", width: 605, height: 1400 },
    repository: "https://github.com/AbeywickramaUS/MoodMate",
  },
  {
    slug: "selling-price-calculator",
    title: "Selling Price Calculator",
    kind: "Web app",
    summary: "Works out what to charge, in rupees, once every cost has been counted. Installs on a phone and runs offline.",
    purpose: "Put unit costs, shared costs, profit, tax, discount and rounding in one place, so a small seller can see whether a price makes money.",
    features: [
      "Profit as a markup, a margin or a fixed amount",
      "Costs per unit or shared across a batch",
      "A live breakdown of cost and profit",
      "Saved history, CSV export and offline use",
    ],
    skills: ["JavaScript", "HTML", "CSS", "PWA", "LocalStorage"],
    contribution: "I built the calculator, the pricing logic, the responsive interface and the saved drafts and history.",
    image: { src: "/assets/projects/showcase/selling-price-calculator.webp", alt: "Price calculator with item costs on the left and the final selling price in LKR on the right", width: 1200, height: 643 },
    repository: "https://github.com/AbeywickramaUS/selling-price-calculator",
    liveUrl: "https://selling-price-calculator-delta.vercel.app",
  },
  {
    slug: "aquavet",
    title: "AquaVet",
    kind: "Mobile app and research project",
    summary: "Helps aquarium owners identify a possible fish disease and keep track of the tank's care.",
    purpose: "Finding a vet who treats fish can be hard. AquaVet helps owners identify a possible disease and keeps their care information in one place.",
    features: ["Fish disease diagnosis", "Care information for each aquarium", "One mobile app for Android and iOS, connected to a Python backend"],
    skills: ["React Native", "Python", "REST APIs"],
    contribution: "I built the cross-platform mobile app and connected it to the Python backend.",
  },
  {
    slug: "tourism-management",
    title: "Tourism Management",
    kind: "Web app",
    summary: "One web platform for the day-to-day work of running tours, behind a secure sign-in.",
    purpose: "Bring tourism management tasks into a single web platform.",
    features: ["Management workflows from database to browser", "Sign-in with JSON Web Tokens", "Backend optimisation"],
    skills: ["MongoDB", "Express", "React", "Node.js", "JWT"],
    contribution: "I worked across the whole application, with most attention on the backend and authentication.",
  },
  {
    slug: "e-commerce-platforms",
    title: "Meal Dish Shop and Bookwarm",
    kind: "Two online shops",
    summary: "Two shop projects, one for ordering food and one for books, covering browsing, accounts and sign-in.",
    purpose: "Work through what every online shop needs: products to browse, a way to buy them, and accounts that stay secure.",
    features: ["Product browsing and shopping flows", "A separate backend for each shop", "User authentication"],
    skills: ["MongoDB", "Express", "React", "Node.js", "Java"],
    contribution: "I built the shop interfaces, the backends and the authentication.",
  },
  {
    slug: "meal-dish-mad",
    title: "Employee Records",
    kind: "Android app",
    summary: "A Kotlin app for keeping staff records in Firebase: add, look up, edit, delete.",
    purpose: "Learn a complete mobile data workflow by building one, backed by Firebase Realtime Database.",
    features: ["Add a name, age and salary", "Browse everyone in a list", "Open a record to edit or delete it", "Reads and writes through Firebase Realtime Database"],
    skills: ["Kotlin", "Android", "Firebase", "RecyclerView"],
    contribution: "I built the Android screens and the Firebase operations. The repository is named Meal_Dish-MAD, but the app inside it is this one.",
    repository: "https://github.com/AbeywickramaUS/Meal_Dish-MAD",
  },
];

export function getProject(slug: string) {
  return portfolioProjects.find((project) => project.slug === slug);
}

export const skillGroups = [
  { name: "Web", skills: ["React", "Next.js", "TypeScript", "JavaScript", "HTML and CSS"] },
  { name: "Mobile", skills: ["Flutter", "React Native", "Kotlin", "Android"] },
  { name: "Backend", skills: ["Node.js", "Express", "Python", "Java", "PHP", "REST APIs"] },
  { name: "Data and tools", skills: ["MongoDB", "PostgreSQL", "MySQL", "Firebase", "Supabase", "Git", "Postman", "Figma"] },
];
