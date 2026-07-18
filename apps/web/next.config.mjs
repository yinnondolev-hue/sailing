import withPWAInit from 'next-pwa'

const withPWA = withPWAInit({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@sailors-trivia/types',
    '@sailors-trivia/game-engine',
    '@sailors-trivia/db',
  ],
}

export default withPWA(nextConfig)
