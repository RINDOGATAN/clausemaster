import type { Metadata } from "next";

// The sign-in page has its own title and is kept out of search results.
// robots.txt allows it, so crawlers can read this noindex.
export const metadata: Metadata = {
  title: "Sign in | Clausemaster",
  robots: { index: false, follow: true },
};

export default function SignInLayout({ children }: { children: React.ReactNode }) {
  return children;
}
