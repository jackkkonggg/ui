import { existsSync } from "fs"
import path from "path"
import { createMDX } from "fumadocs-mdx/next"

if (
  process.env.NODE_ENV === "development" &&
  !existsSync(new URL("./styles/ui-sdk-vega/ui/button.tsx", import.meta.url))
) {
  throw new Error(
    "Run pnpm registry:build to generate Vega components before starting Next.js."
  )
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.VEGA_STANDALONE === "1" && { output: "standalone" }),
  devIndicators: false,
  allowedDevOrigins: process.env.VEGA_DEV_HOST
    ? [process.env.VEGA_DEV_HOST]
    : [],
  experimental: {
    turbopackSharedRuntime: false,
    optimizePackageImports: [
      "@phosphor-icons/react",
      "@phosphor-icons/react/dist/ssr",
    ],
  },
  outputFileTracingIncludes: {
    "/*": [
      "./public/r/vega/*.json",
      "./registry/**/*",
      "./styles/**/*",
      "./examples/**/*",
      "./app/**/examples/**/*",
    ],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "avatar.vercel.sh",
      },
    ],
  },
  turbopack: {
    root: path.resolve(import.meta.dirname, "../.."),
  },
  redirects() {
    return [
      ...[
        ["/create", "/docs/installation"],
        ["/new", "/docs/installation"],
        ["/docs/new", "/docs/installation"],
        ["/themes", "/docs/theming"],
        ["/colors", "/docs/theming"],
        ["/branding", "/docs/theming"],
        ["/docs/dark-mode/:path*", "/docs/theming"],
        ["/typeset", "/typography"],
        ["/docs/typeset", "/typography"],
        ["/docs/components/:base(base|aria|radix)/typography", "/typography"],
        ["/docs/installation/:path+", "/docs/installation"],
        ["/docs/forms/:path+", "/docs/forms"],
        ["/docs/registry/:path*", "/docs/installation"],
        ["/docs/components-json", "/docs/installation"],
        ["/docs/package-imports", "/docs/installation"],
        ["/docs/cli", "/docs/installation"],
        ["/cli", "/docs/installation"],
      ].map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
      {
        source: "/v2",
        destination: "/docs/components/button",
        permanent: false,
      },
      {
        source: "/v2/components/:name",
        destination: "/docs/components/:name",
        permanent: false,
      },
      {
        source: "/docs/components/:base(base|aria|radix)/:name",
        destination: "/docs/components/ui-sdk/:name",
        permanent: false,
      },
      {
        source: "/docs/components/ui-sdk/native-select",
        destination: "/docs/components/ui-sdk/select",
        permanent: true,
      },
      {
        source: "/docs/components/ui-sdk/native-select.md",
        destination: "/docs/components/ui-sdk/select.md",
        permanent: true,
      },
      // Form redirects to /docs/forms.
      {
        source: "/docs/components/form",
        destination: "/docs/forms",
        permanent: true,
      },
      {
        source: "/docs/components/radix/form",
        destination: "/docs/forms",
        permanent: true,
      },
      {
        source: "/docs/components/base/form",
        destination: "/docs/forms",
        permanent: true,
      },
      {
        source: "/docs/components/aria/form",
        destination: "/docs/forms",
        permanent: true,
      },
      // Base UI Sonner redirects to Toast.
      {
        source: "/docs/components/base/sonner",
        destination: "/docs/components/base/toast",
        permanent: true,
      },
      {
        source: "/docs/components/base/sonner.md",
        destination: "/docs/components/base/toast.md",
        permanent: true,
      },
      // Component redirects to the ui-sdk documentation.
      {
        source: "/docs/components/:name((?!radix|base|aria|ui-sdk|form)[^/]+)",
        destination: "/docs/components/ui-sdk/:name",
        permanent: false,
      },
      {
        source:
          "/docs/components/:name((?!radix|base|aria|ui-sdk|form)[^/]+).md",
        destination: "/docs/components/ui-sdk/:name.md",
        permanent: false,
      },
      {
        source: "/examples",
        destination: "/blocks",
        permanent: false,
      },
      // Other redirects.
      {
        source: "/components",
        destination: "/docs/components",
        permanent: true,
      },
      {
        source: "/docs/primitives/:path*",
        destination: "/docs/components/:path*",
        permanent: true,
      },
      {
        source: "/sidebar",
        destination: "/docs/components/sidebar",
        permanent: true,
      },
      {
        source: "/charts",
        destination: "/charts/area",
        permanent: true,
      },
      {
        source: "/view/styles/:style/:name",
        destination: "/view/ui-sdk-vega/:name",
        permanent: true,
      },
      {
        source: "/docs/:path*.mdx",
        destination: "/docs/:path*.md",
        permanent: true,
      },
      {
        source: "/code/:path*",
        destination:
          "https://raw.githubusercontent.com/jackkkonggg/ui/main/:path*",
        permanent: false,
      },
    ]
  },
  rewrites() {
    return [
      {
        source: "/docs/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/init.md",
        destination: "/init/md",
      },
      // The OIDC registry (shadcn-ui/oidc-ui) is a separate Vercel project
      // served under /oidc. It sets basePath: "/oidc", so the prefix is
      // forwarded as-is. RSC requests for the zone's HOME page get
      // normalized to /oidc.rsc, /oidc.prefetch.rsc and /oidc.segments/*
      // (dot, not slash) before rewrites run, and the oidc deployment has
      // no literal outputs at those paths — so send them to /oidc and let
      // the forwarded RSC headers select the payload there.
      {
        source: "/oidc",
        destination: "https://oidc.shadcn.com/oidc",
      },
      {
        source: "/oidc.rsc",
        destination: "https://oidc.shadcn.com/oidc",
      },
      {
        source: "/oidc.prefetch.rsc",
        destination: "https://oidc.shadcn.com/oidc",
      },
      {
        source: "/oidc.segments/:path*",
        destination: "https://oidc.shadcn.com/oidc",
      },
      {
        source: "/oidc/:path*",
        destination: "https://oidc.shadcn.com/oidc/:path*",
      },
    ]
  },
}

const withMDX = createMDX({})

export default withMDX(nextConfig)
