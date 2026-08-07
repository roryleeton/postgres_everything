import { ConnectionStatus } from "./ConnectionStatus";

export function Header() {
  return (
    <header className="flex justify-between">
      <h1 className="w-auto">postgres-everything</h1>
      <ConnectionStatus />
    </header>
  );
}
