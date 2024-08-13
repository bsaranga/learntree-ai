import { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import LinkedIn from "next-auth/providers/linkedin";

export default {
    providers: [Google, LinkedIn],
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