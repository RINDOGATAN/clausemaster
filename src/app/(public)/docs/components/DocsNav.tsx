"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Route,
  Scale,
  Rocket,
  Shield,
  Brain,
  MessageSquare,
} from "lucide-react";

const sections = [
  { title: "Getting Started", href: "/docs", icon: BookOpen },
  { title: "End-to-End Guide", href: "/docs/guide", icon: Route },
  { title: "For Lawyers", href: "/docs/publisher", icon: Scale },
  { title: "For Startups", href: "/docs/client", icon: Rocket },
  { title: "For Admins", href: "/docs/internal", icon: Shield },
  { title: "AI Analysis", href: "/docs/analysis", icon: Brain },
  { title: "Review System", href: "/docs/reviews", icon: MessageSquare },
];

export function DocsNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-3">
        Documentation
      </p>
      {sections.map((section) => {
        const isActive =
          pathname === section.href ||
          (section.href !== "/docs" && pathname?.startsWith(section.href));

        return (
          <Link
            key={section.href}
            href={section.href}
            aria-current={pathname === section.href ? "page" : undefined}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
              isActive
                ? "text-primary bg-primary/10 border-l-2 border-primary font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <section.icon className="w-4 h-4 shrink-0" />
            {section.title}
          </Link>
        );
      })}
    </nav>
  );
}
