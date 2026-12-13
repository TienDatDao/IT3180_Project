/**
 * @file next.config.mjs
 * @description Next.js Production Configuration
 * Tối ưu hóa cho môi trường Docker Standalone và thiết lập OWASP Security Headers.
 */

const securityHeaders = [
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains; preload',
  },
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'none';",
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(self)',
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // File POD tối đa 5 MiB và phần đóng gói multipart.
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  output: 'standalone',
  // Các tệp libvips nạp lúc chạy không phải lúc nào cũng được Next truy vết.
  outputFileTracingIncludes: {
    '/*': ['node_modules/@img/sharp-*/lib/**/*'],
  },
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
