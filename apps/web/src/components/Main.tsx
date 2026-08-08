import type { ReactNode } from "react";

export function Main({ children }: { children: ReactNode }) {
	return (
		<main className="px-6 py-4">{children}</main>
	);
}
