import type { FC } from "hono/jsx";

const links = [
  ["/agents", "Agents"],
  ["/ailments", "Ailments"],
  ["/therapies", "Therapies"],
  ["/dashboard", "Dashboard"],
] as const;

export const Header: FC<{ path?: string }> = ({ path }) => (
  <header>
    <a class="brand" href="/" aria-current={path === "/" ? "page" : undefined}>AgentClinic</a>
    <nav aria-label="Main">
      {links.map(([href, label]) => (
        <a href={href} aria-current={path === href ? "page" : undefined}>{label}</a>
      ))}
    </nav>
  </header>
);
