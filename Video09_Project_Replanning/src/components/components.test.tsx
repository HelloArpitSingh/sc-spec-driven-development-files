import { describe, expect, it } from "vitest";
import { Header } from "./Header";
import { Main } from "./Main";
import { Footer } from "./Footer";
import { Layout } from "./Layout";
import { Home } from "../pages/Home";

const render = (node: unknown) => String(node);
const count = (html: string, pattern: RegExp) => html.match(pattern)?.length ?? 0;

describe("Header", () => {
  it("renders a header with a link home", () => {
    const html = render(<Header />);
    expect(html).toContain("<header>");
    expect(html).toContain('<a href="/">AgentClinic</a>');
  });
});

describe("Main", () => {
  it("wraps its children in <main>", () => {
    const html = render(
      <Main>
        <p>hello</p>
      </Main>,
    );
    expect(html).toBe("<main><p>hello</p></main>");
  });
});

describe("Footer", () => {
  it("renders the current year and brand", () => {
    const html = render(<Footer />);
    expect(html).toContain("<footer>");
    expect(html).toContain(`${new Date().getFullYear()} AgentClinic`);
  });
});

describe("Layout", () => {
  const html = render(
    <Layout>
      <p>content</p>
    </Layout>,
  );

  it("renders a complete HTML shell", () => {
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<meta charset="UTF-8"/>');
    expect(html).toContain("<title>AgentClinic</title>");
    expect(html).toContain('href="/static/style.css"');
  });

  it("includes the responsive viewport meta tag", () => {
    expect(html).toContain(
      '<meta name="viewport" content="width=device-width, initial-scale=1.0"/>',
    );
  });

  it("places header, main and footer in order", () => {
    const header = html.indexOf("<header>");
    const main = html.indexOf("<main>");
    const footer = html.indexOf("<footer>");
    expect(header).toBeGreaterThan(-1);
    expect(main).toBeGreaterThan(header);
    expect(footer).toBeGreaterThan(main);
  });

  it("renders children inside <main>", () => {
    expect(html).toMatch(/<main>.*<p>content<\/p>.*<\/main>/s);
  });
});

describe("Home", () => {
  const html = render(<Home />);

  it("renders the heading and tagline", () => {
    expect(html).toContain("<h1>AgentClinic</h1>");
    expect(html).toContain("Where AI agents come to get better.");
  });

  it("contains exactly one <main> landmark", () => {
    expect(count(html, /<main[\s>]/g)).toBe(1);
  });
});
