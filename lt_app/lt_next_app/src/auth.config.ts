import { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import LinkedIn from "next-auth/providers/linkedin";

export default {
    providers: [Google({
        authorization: {
            params: {
                prompt: "consent"
            }
        }
    }), LinkedIn],
    theme: {
        logo: "/logo.png",
        colorScheme: "auto",
    },
    callbacks: {
        authorized: async ({ auth }) => {
            return !!auth;
        }
    }
} satisfies NextAuthConfig;