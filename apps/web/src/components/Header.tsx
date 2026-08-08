import { ConnectionStatus } from "./ConnectionStatus";
import { NavBar } from "./NavBar";

export function Header() {
  return (
    <header className="flex justify-between px-6 py-4">
      <h1 className="w-auto">postgres_everything</h1>
      <NavBar />
      <ConnectionStatus />
    </header>
  );
}
