export const featuredProjects = [
  {
    title: 'Quiver',
    description: 'Forecasting and inventory planning',
    href: 'https://www.quiver.dk',
    detail: 'Engineer',
    logo: '/logos/quiver-icon.svg',
    icon: 'i-lucide-chart-spline'
  },
  {
    title: 'Handfast Studio',
    description: 'Personalized software and AI workshops',
    href: 'https://handfaststudio.com/',
    detail: 'Founder',
    logo: '/logos/handfast-studio.svg',
    icon: 'i-lucide-sparkles'
  },
  {
    title: 'Nuxt ecosystem',
    description: 'Core, UI, Content, and modules',
    href: 'https://nuxters.nuxt.com/onmax',
    detail: '250+ merged PRs',
    logo: null,
    icon: 'i-simple-icons-nuxtdotjs'
  },
  {
    title: 'Better Auth for Nuxt',
    description: 'Auth module with SSR-safe sessions',
    href: 'https://better-auth.nuxt.dev',
    detail: 'Maintainer',
    logo: null,
    icon: 'i-simple-icons-betterauth'
  },
  {
    title: 'ViteHub',
    description: 'Agents and server primitives for Vite',
    href: 'https://vitehub.dev',
    detail: 'Creator',
    logo: '/logos/vitehub.svg',
    icon: 'i-simple-icons-vite'
  },
  {
    title: 'Nimiq',
    description: 'Wallet, payments, and shared UI',
    href: 'https://nimiq.com',
    detail: 'Frontend engineer',
    logo: '/logos/nimiq.svg',
    icon: 'i-lucide-orbit'
  },
  {
    title: 'Cactus',
    description: 'Website blocker for macOS',
    href: 'https://usecactus.app',
    detail: 'Founder',
    logo: '/logos/cactus.svg',
    icon: 'i-lucide-focus'
  },
  {
    title: 'Comark UI',
    description: 'Markdown components for docs and reports',
    href: 'https://comark-ui.onmax.me',
    detail: 'Creator',
    logo: '/logos/comark-ui.svg',
    icon: 'i-lucide-package'
  }
] as const

export const projectGroups = [
  {
    title: 'Nuxt modules',
    icon: 'i-simple-icons-nuxtdotjs',
    projects: [
      {
        title: 'Nuxt Safe Runtime Config',
        description: 'Standard Schema validation for Nuxt runtime configuration.',
        href: 'https://github.com/onmax/nuxt-safe-runtime-config'
      },
      {
        title: 'Nuxt Convex',
        description: 'A Nuxt module for integrating Convex applications.',
        href: 'https://github.com/onmax/nuxt-convex'
      },
      {
        title: 'Nuxt Formisch',
        description: 'A schema-based, headless Formisch integration for Nuxt.',
        href: 'https://github.com/onmax/nuxt-formisch'
      },
      {
        title: 'NuxtHub Better Auth Starter',
        description: 'A practical NuxtHub and Better Auth starter with OAuth.',
        href: 'https://github.com/onmax/nuxthub-better-auth-starter'
      }
    ]
  },
  {
    title: 'Agents and developer tools',
    icon: 'i-lucide-bot',
    projects: [
      {
        title: 'Nuxt Skill Hub',
        description: 'Best practices and module guidance for AI coding agents working with Nuxt.',
        href: 'https://github.com/onmax/nuxt-skill-hub'
      },
      {
        title: 'Vite Doctor',
        description: 'Diagnostics for catching common problems in Vite projects.',
        href: 'https://github.com/onmax/vite-doctor'
      },
      {
        title: 'DB Compat',
        description: 'A compatibility matrix for SQL behavior across database drivers.',
        href: 'https://github.com/onmax/db-compat'
      }
    ]
  },
  {
    title: 'Nimiq libraries',
    icon: 'i-lucide-orbit',
    projects: [
      {
        title: 'Albatross RPC Client',
        description: 'A fully typed Nimiq RPC client for TypeScript.',
        href: 'https://github.com/onmax/albatross-rpc-client-ts'
      },
      {
        title: 'Nimiq Identicons',
        description: 'The modern implementation of Nimiq identicons.',
        href: 'https://github.com/onmax/nimiq-identicons'
      },
      {
        title: 'Nimiq Awesome',
        description: 'A curated directory of applications and libraries in the ecosystem.',
        href: 'https://github.com/onmax/nimiq-awesome'
      },
      {
        title: 'Nimiq MCP',
        description: 'An MCP server for interacting with the Nimiq blockchain.',
        href: 'https://github.com/onmax/nimiq-mcp'
      }
    ]
  },
  {
    title: 'Tools for sellers',
    icon: 'i-lucide-store',
    projects: [
      {
        title: 'LessonCrate',
        description: 'Export a Teachers Pay Teachers store to Shopify, Etsy or Payhip.',
        href: 'https://lessoncrate.onmax.me/'
      },
      {
        title: 'Printable Pack Builder',
        description: 'Turn one image into five printable sizes and a buyer’s guide.',
        href: 'https://printable-pack-builder.pages.dev/'
      }
    ]
  },
  {
    title: 'MCP apps',
    icon: 'i-lucide-blocks',
    projects: [
      {
        title: 'Lesson Video',
        description: 'Turn notes into video lessons.',
        href: 'https://lessons.onmax.me/'
      },
      {
        title: 'Card Mailer',
        description: 'Mail photo postcards to US addresses.',
        href: 'https://cards.onmax.me/'
      },
      {
        title: 'Inkbind',
        description: 'Print a story or recipe book.',
        href: 'https://inkbind.onmax.me/'
      },
      {
        title: 'Remite',
        description: 'Send a burofax within Spain.',
        href: 'https://burofax.onmax.me/es/'
      }
    ]
  }
] as const
