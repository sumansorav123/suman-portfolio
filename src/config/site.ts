export const site = {
  name: "Suman Sorav",
  shortName: "suman.",
  role: "Aspiring Data Engineer",
  secondaryRole: "Data Analyst",
  location: "India",
  email: "soravsuman566@gmail.com",
  github: "https://github.com/sumansorav123",
  linkedin: "https://www.linkedin.com/in/suman-sorav-748a31254/",
  avatar: "https://avatars.githubusercontent.com/u/112455418?v=4",
  availability: "Open to internship opportunities",
  education: {
    degree: "M.Sc. Computer Science",
    institution: "",
    dates: "",
  },
  summary:
    "M.Sc. Computer Science student focused on building reliable data pipelines, analytical data models, and useful insights from complex datasets.",
  description:
    "I work across Python, SQL, PostgreSQL, data quality, and analytics, with an ongoing focus on practical data engineering.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

export const navigation = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Skills", href: "/skills" },
  { label: "Blog", href: "/blog" },
  { label: "Resume", href: "/resume" },
  { label: "Contact", href: "/contact" },
];
