import { asset } from "./asset";

export type Project = {
  id: string;
  name: string;
  category: string;
  color: "yellow" | "blue" | "green";
  description: string;
  stack: readonly string[];
  image: { src: string; alt: string; width: number; height: number };
  links: readonly { label: string; href: string }[];
};

export const profile = {
  name: "Tengku Ahmad Danial",
  shortName: "Danny",
  role: "Full Stack Developer",
  email: "tengkuahmaddanial420@gmail.com",
  github: "https://github.com/KuDanial",
  linkedin: "https://www.linkedin.com/in/tengkuahmaddanial/",
  resume: asset("/Tengku-Ahmad-Danial-Resume.pdf"),
};

export const portrait = {
  src: asset("/images/danny-seated.webp"),
  alt: "Illustration of Danny in a black T-shirt and yellow sneakers, sitting in a black office chair and playing with a yo-yo",
  width: 1146,
  height: 1372,
};

export const projects: readonly Project[] = [
  {
    id: "tutormequran",
    name: "TutorMeQuran",
    category: "Web Development",
    color: "green",
    description: "Find a verified Quran tutor in Malaysia, agree on a lesson and follow the booking through to payment. Students, tutors and admins each get their own workspace.",
    stack: ["PHP", "MySQL", "JavaScript"],
    image: { src: asset("/images/projects/tutormequran.webp"), alt: "The TutorMeQuran home page with its tutor search", width: 1240, height: 800 },
    links: [
      // The PHP repository is private, so visitors ask for access by email.
      {
        label: "Request source code",
        href: `mailto:${profile.email}?subject=${encodeURIComponent("TutorMeQuran source code request")}&body=${encodeURIComponent("Hi Danny,\n\nI'd like to see the TutorMeQuran repository.\n\nMy name:\nMy GitHub username:\nReason:\n")}`,
      },
      { label: "Interface demo", href: "https://kudanial.github.io/tutormequran-web-application/" },
    ],
  },
  {
    id: "diza",
    name: "DIZA Event Ticket",
    category: "Web Development",
    color: "yellow",
    description: "Browse events, pick your tickets and book them online. Organisers publish events and track sales, while admins manage users and reports.",
    stack: ["PHP", "MySQL", "Chart.js"],
    image: { src: asset("/images/projects/diza.webp"), alt: "The DIZA Event Ticket home page listing trending events", width: 1240, height: 800 },
    links: [
      { label: "Source", href: "https://github.com/KuDanial/DIZA-Event-Ticket-PHP" },
    ],
  },
  {
    id: "safeqr",
    name: "SafeQR",
    category: "Mobile App",
    color: "blue",
    description: "Check who is behind a QR code before you pay. It warns you about tampered stickers, then reads the payment out loud so buyer and seller both hear it.",
    stack: ["React", "Vite", "Tailwind CSS"],
    image: { src: asset("/images/projects/safeqr.webp"), alt: "Three SafeQR screens: a verified merchant, the home screen and a tampered QR warning", width: 1240, height: 800 },
    links: [
      { label: "Source", href: "https://github.com/KuDanial/SafeQR-ICT653" },
    ],
  },
];

export const moreProjects = [
  { name: "Sparkle Subtitle Studio", detail: "Live Malay captions for streamers", href: "https://github.com/KuDanial/sparkle-subtitle-studio" },
  { name: "NoxPass", detail: "PC game subscription storefront", href: "https://github.com/KuDanial/noxpass-ecommerce-platform" },
  { name: "Floorplan Studio", detail: "2D and 3D room planner", href: "https://github.com/KuDanial/floorplan-studio" },
] as const;

export const experience = [
  {
    period: "2024 – 2025",
    title: "Web Developer & Digital Marketing Intern",
    place: "Sonic System Solution, Kota Bharu",
    detail: "Built the company website end to end and made its promotional content",
    skills: ["Website", "Video", "Marketing"],
  },
  {
    period: "2022 – 2025",
    title: "Diploma in Computer Science",
    place: "UiTM Kampus Machang",
    detail: "Graduated with a 3.51 CGPA",
    skills: ["Java", "C++", "SQL"],
  },
  {
    period: "2025 – Present",
    title: "Bachelor of Information Technology (Hons.)",
    place: "UiTM Kampus Machang",
    detail: "Current CGPA 3.71",
    skills: ["PHP", "React", "Android"],
  },
] as const;

export const awards = [
  { year: "2024", title: "Best Presenter, Diamond & Gold Award", event: "International 3-Minute Business Idea Pitch & Innovation Competition" },
  { year: "2023", title: "Third Place, Tertiary Category", event: "Technology & System Innovation Exposition (TSIX2023)" },
] as const;
