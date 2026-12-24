import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  callbacks: {
    async signIn({ profile }) {
      return profile?.login === "rubenferbu";
    },
    jwt({ token, account, profile }) {
      if (account) token.admin = account.provider === "github" && profile?.login === "rubenferbu";
      return token;
    },
    session({ session, token }) {
      return { ...session, admin: token.admin === true };
    },
    authorized({ auth }) {
      return auth?.admin === true;
    },
  },
});
declare module "next-auth" {
  interface Session { admin?: boolean }
}

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.admin !== true) throw new Error("No autorizado");
  return session;
}
