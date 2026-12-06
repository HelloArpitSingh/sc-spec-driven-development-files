import { Layout } from "../components/Layout.js";

export function NotFoundPage() {
  return (
    <Layout title="Page not found">
      <h1>Page not found</h1>
      <p>We couldn't find that page. Try the <a href="/agents">agents list</a> or head back <a href="/">home</a>.</p>
    </Layout>
  );
}
