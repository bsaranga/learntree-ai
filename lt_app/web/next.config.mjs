/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: false,
    images: {
        remotePatterns: [
            {
                protocol: "https",
                port: "",
                hostname: "lh3.googleusercontent.com",
            }
        ]
    },
    logging: {
        fetches: {
            fullUrl: true,
        }
    }
};

export default nextConfig;
