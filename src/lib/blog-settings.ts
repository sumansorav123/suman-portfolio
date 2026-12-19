import { db, isDatabaseConfigured } from "@/lib/db";

export async function getBlogSettings() {
  if (!isDatabaseConfigured()) {
    return {
      blogName: "Engineering journal",
      description: "Notes on data engineering, Python, SQL, analytics, and the work of learning in public.",
      authorName: "Suman Sorav",
      authorBiography: "",
      profileImage: null,
      defaultCover: null,
      defaultSeoTitle: null,
      defaultSeoDescription: null,
      articlesPerPage: 10,
      commentsEnabled: true,
      newsletterEnabled: false,
      timezone: "Asia/Kolkata",
      socialLinks: {},
    };
  }
  const settings = await db.blogSettings.findUnique({ where: { id: "global" } });
  return settings ?? {
    blogName: "Engineering journal",
    description: "Notes on data engineering, Python, SQL, analytics, and the work of learning in public.",
    authorName: "Suman Sorav",
    authorBiography: "",
    profileImage: null,
    defaultCover: null,
    defaultSeoTitle: null,
    defaultSeoDescription: null,
    articlesPerPage: 10,
    commentsEnabled: true,
    newsletterEnabled: false,
    timezone: "Asia/Kolkata",
    socialLinks: {},
  };
}
