import type { FC, PropsWithChildren } from "hono/jsx";
import { Header } from "./Header.js";
import { Footer } from "./Footer.js";
import { Main } from "./Main.js";

export interface LayoutProps {
  /** Page-specific title; the site name is appended. */
  title?: string;
  /** Top-level nav path this page belongs to, used for aria-current. */
  path?: string;
}

export const Layout: FC<PropsWithChildren<LayoutProps>> = ({ children, title, path }) => (
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>{title ? `${title} – AgentClinic` : "AgentClinic"}</title>
      <link rel="stylesheet" href="/static/style.css" />
    </head>
    <body>
      <Header path={path} />
      <Main>{children}</Main>
      <Footer />
    </body>
  </html>
);
