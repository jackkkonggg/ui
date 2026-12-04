import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../../", import.meta.url))

/** @type {import('next').NextConfig} */
const config = {
  devIndicators: false,
  turbopack: { root },
  allowedDevOrigins: process.env.VEGA_DEV_HOST ? [process.env.VEGA_DEV_HOST] : [],
  outputFileTracingIncludes: { "/docs/**": ["./vega/examples/*.tsx", "./components/docs-content-button-example.tsx"] },
  async redirects() {
    return [
      { source: "/v2", destination: "/docs/components/button", permanent: false },
      { source: "/v2/components/:name", destination: "/docs/components/:name", permanent: false },
      { source: "/v2/monitoring", destination: "/monitoring", permanent: false },
    ]
  },
}

export default config
