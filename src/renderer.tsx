import { jsxRenderer } from 'hono/jsx-renderer'

export const renderer = jsxRenderer(({ children }) => {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1, user-scalable=no"
        />
        <meta name="theme-color" content="#f4f2ef" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="description" content="EstateIQ — AI-powered real estate. Find your next home with AI search, smart valuations and neighbourhood insight." />
        <title>EstateIQ — AI Knows Your Next Home</title>
        <link rel="icon" href="/static/img/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/static/css/app.css" />
      </head>
      <body>
        <div id="app">{children}</div>
        <div id="sheet-root"></div>
        <div id="toast-root" class="toasts"></div>
        <script type="module" src="/static/js/app.js"></script>
      </body>
    </html>
  )
})
