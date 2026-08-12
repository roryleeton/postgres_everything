import type { ReactNode } from "react";

/**
 * Scrollable main content area below the header.
 *
 * @param props.children - Page content to render inside the scroll region.
 */
export function Main({ children }: { children: ReactNode }) {
	return (
		<main className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">{children}</main>
	);
}
