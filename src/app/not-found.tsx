import type { Metadata } from "next";
import Link from "next/link";

// Our own 404 page: one title, a main landmark and a link home.
export const metadata: Metadata = {
  title: "Page not found | Clausemaster",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-24 text-center bg-background">
      <h1 className="text-3xl font-bold text-foreground">Page not found</h1>
      <Link href="/" className="btn-brutal text-sm px-4 py-2">
        Home
      </Link>
    </main>
  );
}
