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
    }
};

export default nextConfig;
