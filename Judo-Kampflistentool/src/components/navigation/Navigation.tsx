import { Link, useRoute } from "wouter";
import "./navigation.css";

export default function Navigation() {
  const [isAddPage] = useRoute("/");
  const [isCreateFightsPage] = useRoute("/create-fights");

  return (
    <header className="app-header">
      <nav className="app-navigation" aria-label="Hauptnavigation">
        <Link
          href="/"
          className="app-navigation-link"
          aria-current={isAddPage ? "page" : undefined}
        >
          Kämpfer*innen
        </Link>
        <Link
          href="/create-fights"
          className="app-navigation-link"
          aria-current={isCreateFightsPage ? "page" : undefined}
        >
          Kämpfe erstellen
        </Link>
      </nav>
    </header>
  );
}
