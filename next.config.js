/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['puppeteer']
  },
  env: {
    CUSTOM_KEY: process.env.NODE_ENV
  }
}

module.exports = nextConfig