import type { Child } from 'hono/jsx'
import { Header } from './Header.js'
import { Footer } from './Footer.js'

export const Layout = ({ title, children }: { title: string; children?: Child }) => (
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title}</title>
      <link rel="stylesheet" href="/static/style.css" />
    </head>
    <body>
      <Header />
      {children}
      <Footer />
    </body>
  </html>
)
