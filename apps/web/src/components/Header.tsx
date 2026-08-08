import { ConnectionStatus } from "./ConnectionStatus";

export function Header() {
  return (
    <header className="flex justify-between px-6 py-4">
      <h1 className="w-auto">postgres_everything</h1>
      <ConnectionStatus />
    </header>
  );
}
