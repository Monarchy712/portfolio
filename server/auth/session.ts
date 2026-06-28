import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { UnauthorizedError } from "@/server/errors";

export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireSession() {
  const session = await getSession();
  if (!session?.user) {
    throw new UnauthorizedError();
  }
  return session;
}

export async function requireUserId() {
  const session = await requireSession();
  return session.user.id;
}
