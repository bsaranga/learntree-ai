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
    },
    webpack: (config, { dev, isServer }) => {
        if (dev) {
          config.devtool = 'eval-source-map'
        }
        return config
    },
};

export default nextConfig;
