import { PrismaClient } from "@prisma/client";

const categories = [
  ["Data Engineering", "Design and operate reliable data platforms."],
  ["Python", "Python patterns, libraries, and practical workflows."],
  ["SQL", "Querying, modeling, and database fundamentals."],
  ["PostgreSQL", "PostgreSQL design, performance, and operations."],
  ["Data Analytics", "Analysis, metrics, and decision-support systems."],
  ["ETL Pipelines", "Ingestion, transformation, and orchestration."],
  ["Data Quality", "Validation and trustworthy data practices."],
  ["Software Development", "Engineering practices and application design."],
  ["Artificial Intelligence", "Machine learning and applied AI."],
  ["Project Case Studies", "Architecture and lessons from project work."],
  ["Learning Journey", "Notes from ongoing study and practice."],
];

function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

if (!process.env.DATABASE_URL) {
  throw new Error("Set DATABASE_URL before seeding blog categories.");
}

const prisma = new PrismaClient();
try {
  for (const [name, description] of categories) {
    const slug = slugify(name);
    await prisma.category.upsert({
      where: { slug },
      create: { name, slug, description },
      update: {},
    });
  }
  console.log(`Seeded ${categories.length} default categories without replacing existing values.`);
} finally {
  await prisma.$disconnect();
}
