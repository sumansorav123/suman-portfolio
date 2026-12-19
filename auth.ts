import Google from "next-auth/providers/google";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";

const github = GitHub({
  authorization: { params: { scope: "read:user user:email" } },
  async profile(profile, tokens) {
    let verifiedEmail: string | null = null;
    if (tokens.access_token) {
      const response = await fetch("https://api.github.com/user/emails", {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${tokens.access_token}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
        cache: "no-store",
      });
      if (response.ok) {
        const emails = (await response.json()) as Array<{
          email: string;
          primary: boolean;
          verified: boolean;
        }>;
        verifiedEmail = emails.find((item) => item.primary && item.verified)?.email ?? null;
      }
    }

    return {
      id: String(profile.id),
      name: profile.name ?? profile.login,
      email: verifiedEmail,
      emailVerified: verifiedEmail ? new Date() : null,
      image: profile.avatar_url,
    };
  },
});

async function hasVerifiedEmail(accessToken: string, allowedEmail: string) {
  const response = await fetch("https://api.github.com/user/emails", {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${accessToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });
  if (!response.ok) return false;
  const emails = (await response.json()) as Array<{ email: string; primary: boolean; verified: boolean }>;
  return emails.some((item) => item.primary && item.verified && item.email.toLowerCase() === allowedEmail);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  providers: [
    ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET ? [github] : []),
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET ? [Google] : []),
  ],
  session: { strategy: "database", maxAge: 60 * 60 * 12 },
  pages: { signIn: "/admin/login" },
  trustHost: true,
  events: {
    async signIn({ user, account }) {
      // OAuth signIn callbacks above have verified the email for these paths.
      if (user.id && user.email && (account?.provider === "google" ||
          (account?.provider === "github" && user.email.toLowerCase() === process.env.ADMIN_EMAIL?.trim().toLowerCase()))) {
        await db.user.updateMany({
          where: { id: user.id, email: user.email, emailVerified: null },
          data: { emailVerified: new Date() },
        });
      }
    },
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        return Boolean(email && profile?.email_verified === true &&
          profile.sub && profile.sub === account.providerAccountId &&
          profile.email?.trim().toLowerCase() === email &&
          user.email?.trim().toLowerCase() === email);
      }
      if (account?.provider !== "github") return false;
      const githubId = String(profile?.id ?? account.providerAccountId);
      const allowedGithubId = process.env.ADMIN_GITHUB_ID?.trim();
      if (allowedGithubId && githubId === allowedGithubId) return true;
      const allowedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      if (!allowedEmail || !account.access_token || user.email?.toLowerCase() !== allowedEmail) return false;
      return hasVerifiedEmail(account.access_token, allowedEmail);
    },
    async session({ session, user }) {
      if (session.user) session.user.id = user.id;
      return session;
    },
  },
});
