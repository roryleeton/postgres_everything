import type { ReactNode } from "react";

export function Main({ children }: { children: ReactNode }) {
	return (
		<main className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">{children}</main>
	);
}
