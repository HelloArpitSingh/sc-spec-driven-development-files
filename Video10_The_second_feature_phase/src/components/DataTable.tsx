import type { FC, PropsWithChildren } from "hono/jsx";

/** Accessible table: captioned, column-scoped headers, keyboard-scrollable on narrow screens. */
export const DataTable: FC<PropsWithChildren<{ label: string; headers: string[] }>> = ({ label, headers, children }) => (
  <div class="table-wrap" role="region" aria-label={label} tabindex={0}>
    <table>
      <caption class="visually-hidden">{label}</caption>
      <thead>
        <tr>{headers.map((h) => <th scope="col">{h}</th>)}</tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);
