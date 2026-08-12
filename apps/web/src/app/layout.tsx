import type { ReactNode } from "react";

import "./globals.css";
import { JetBrains_Mono } from "next/font/google";
import { cn } from "@/lib/utils";
import { Header } from "@/components/Header";
import { Main } from "@/components/Main";

const jetbrainsMono = JetBrains_Mono({subsets:['latin'],variable:'--font-mono'});

export const metadata = {
  title: "postgres-everything",
};

/**
 * App Router root layout. Sets the document shell (mono font, `Header`,
 * scrollable `Main`) that wraps every page.
 *
 * @param props.children - The active page/route content.
 * @returns The `<html>`/`<body>` document shell.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn("font-mono", jetbrainsMono.variable)}>
      <body className="flex h-svh flex-col">
        <Header />
        <Main>{children}</Main>
      </body>
    </html>
  );
}
