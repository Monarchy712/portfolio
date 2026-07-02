import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/database/client";
import { getEnv } from "@/config/env";

function getAllowedAdminEmails(): string[] {
  const raw = process.env.ALLOWED_ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

function assertSignupAllowed(email: string): void {
  const allowed = getAllowedAdminEmails();
  if (allowed.length === 0) return;

  if (!allowed.includes(email.trim().toLowerCase())) {
    throw new APIError("FORBIDDEN", {
      message: "Sign up is restricted to authorized administrators.",
    });
  }
}

const env = getEnv();

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  trustedOrigins: [env.BETTER_AUTH_URL],
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          assertSignupAllowed(user.email);
          return { data: user };
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
