import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getUserForAuth } from "./store";
import type { Role } from "./types";

/** Demo fallback secret so protected routes work on a fresh deploy.
 *  Must match the value in middleware.ts. Override with NEXTAUTH_SECRET. */
export const AUTH_SECRET =
  process.env.NEXTAUTH_SECRET || "vendra-marketplace-demo-secret-change-me";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await getUserForAuth(credentials.email.trim().toLowerCase());
        if (!user) return null;

        const ok = user.passwordHash
          ? bcrypt.compareSync(credentials.password, user.passwordHash)
          : credentials.password === user.password;
        if (!ok) return null;

        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: Role }).role;
        token.uid = (user as { id?: string }).id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as Role;
        session.user.id = token.uid as string;
      }
      return session;
    },
  },
  secret: AUTH_SECRET,
};
