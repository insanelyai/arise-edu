import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { NextAuthOptions } from "next-auth";
import { getCollections, getUserByEmail } from "@/lib/mongodb-collections";
import { ObjectId } from "mongodb";
import { UserRole } from "@/models/User";

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            authorization: {
                params: {
                    scope: 'openid email profile',
                    prompt: "consent",
                    access_type: "offline",
                    response_type: "code"
                }
            }
        }),
    ],
    pages: {
        signIn: "/auth/signin",
        error: '/auth/error',
    },
    debug: process.env.NODE_ENV === "development",
    callbacks: {
        async signIn({ user, account, profile }) {
            if (!user.email) {
                return false;
            }

            try {
                const collections = await getCollections();
                const existingUser = await getUserByEmail(user.email);

                // First-time sign in (user not in database)
                if (!existingUser) {
                    // Redirect to role selection page
                    return `/auth/role-selection?email=${encodeURIComponent(user.email)}&name=${encodeURIComponent(user.name || '')}&image=${encodeURIComponent(user.image || '')}`;
                }

                // Check if user has a role defined
                if (!existingUser.role) {
                    // If user exists but has no role, redirect to role selection
                    return `/auth/role-selection?email=${encodeURIComponent(user.email)}&name=${encodeURIComponent(user.name || '')}&image=${encodeURIComponent(user.image || '')}`;
                }

                // Update the account information
                if (account) {
                    await collections.accounts.updateOne(
                        { 
                            provider: account.provider, 
                            providerAccountId: account.providerAccountId 
                        },
                        {
                            $set: {
                                access_token: account.access_token,
                                refresh_token: account.refresh_token,
                                expires_at: account.expires_at,
                                scope: account.scope,
                                token_type: account.token_type,
                                id_token: account.id_token,
                                session_state: account.session_state,
                                updated_at: new Date()
                            }
                        },
                        { upsert: true }
                    );
                }
                
                return true;
            } catch (error) {
                console.error("Error during sign in:", error);
                return false;
            }
        },
        async jwt({ token, account, user, trigger, session }) {
            try {
                // Initial sign in
                if (account) {
                    console.log("Account info received, setting token data");
                    token.accessToken = account.access_token;
                    token.refreshToken = account.refresh_token;
                    token.expiresAt = account.expires_at;
                    token.scope = account.scope;
                }

                // Fetch user role from the database
                if (user?.email) {
                    const dbUser = await getUserByEmail(user.email);
                    if (dbUser) {
                        token.role = dbUser.role;
                        token.userId = dbUser._id?.toString();
                    }
                }

                // Handle role updates from the client
                if (trigger === "update" && session?.role) {
                    token.role = session.role;
                }

                return token;
            } catch (error) {
                console.error("Error in JWT callback:", error);
                return token;
            }
        },
        async session({ session, token }: { session: any, token: any }) {
            // Send properties to the client
            session.accessToken = token.accessToken;
            session.refreshToken = token.refreshToken;
            session.expiresAt = token.expiresAt;
            session.scope = token.scope;
            session.role = token.role;
            session.userId = token.userId;

            return session;
        },
        async redirect({ url, baseUrl }) {
            // Handle role selection redirect
            if (url.startsWith('/auth/role-selection')) {
                return url;
            }
            
            // Allows relative callback URLs
            if (url.startsWith("/")) return `${baseUrl}${url}`;
            // Allows callback URLs on the same origin
            else if (new URL(url).origin === baseUrl) return url;
            return baseUrl;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
    session: {
        strategy: "jwt",
        maxAge: 24 * 60 * 60, // 24 hours
    }
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST }; 