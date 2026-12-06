import {FC} from "hono/jsx";

export const Header: FC = () => (
    <header>
        <a class="brand" href="/">AgentClinic</a>
        <nav aria-label="Main">
            <a href="/agents">Agents</a>
            <a href="/ailments">Ailments</a>
            <a href="/therapies">Therapies</a>
            <a href="/dashboard">Dashboard</a>
        </nav>
    </header>
);
