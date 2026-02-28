import NextAuth, { DefaultSession } from "next-auth";
import { JWT } from "next-auth/jwt";
import { UserRole } from "@/models/User";

declare module "next-auth" {
    /**
     * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
     */
    interface Session {
        user?: {
            name?: string | null;
            email?: string | null;
            image?: string | null;
        } & DefaultSession["user"];
        /** Google API access token */
        accessToken?: string;
        /** Google API refresh token */
        refreshToken?: string;
        /** Token expiration timestamp */
        expiresAt?: number;
        /** OAuth scopes granted */
        scope?: string;
        role?: UserRole;
        userId?: string;
    }
}

declare module "next-auth/jwt" {
    /** Returned by the `jwt` callback and `getToken`, when using JWT sessions */
    interface JWT {
        /** Google API access token */
        accessToken?: string;
        /** Google API refresh token */
        refreshToken?: string;
        /** Token expiration timestamp */
        expiresAt?: number;
        /** OAuth scopes granted */
        scope?: string;
        role?: UserRole;
        userId?: string;
    }
} 