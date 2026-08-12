import { ConnectionStatus } from "./ConnectionStatus";
import { NavBar } from "./NavBar";

/** Site header: title, primary nav, and the live API connection status badge. */
export function Header() {
  return (
    <header className="flex justify-between px-6 py-4">
      <h1 className="w-auto">postgres_everything</h1>
      <NavBar />
      <ConnectionStatus />
    </header>
  );
}
