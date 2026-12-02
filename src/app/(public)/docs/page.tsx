import type { Metadata } from "next";
import Link from "next/link";
import {
  Scale,
  Shield,
  Brain,
  MessageSquare,
  Upload,
  Globe,
} from "lucide-react";
import { brand } from "@/config/brand";
import { docsPageJsonLd, jsonLdText } from "@/lib/structured-data";

// Each documentation page names its own address as canonical.
export const metadata: Metadata = {
  title: "Clausemaster Documentation",
  description:
    "Everything you need to build legal skills, extend your own todo.law stack, and contribute to the LegalQuants community on Clausemaster.",
  alternates: { canonical: "/docs" },
};

export default function DocsOverviewPage() {
  return (
    <div className="space-y-16">
      {/* Structured data from the page's own words (src/lib/structured-data.ts). */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(docsPageJsonLd("/docs", metadata.description ?? "")) }} />
      {/* Hero */}
      <section>
        <h1 className="text-3xl font-bold text-foreground mb-3">
          {brand.name} Documentation
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
          Everything you need to build legal skills, extend your own todo.law
          stack, and contribute to the LegalQuants community on {brand.name}.
        </p>
      </section>

      {/* Quick Start */}
      <section id="quick-start" className="scroll-mt-20">
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Quick Start
        </h2>
        <div className="card-brutal space-y-4">
          {[
            {
              step: 1,
              title: "Sign In",
              desc: "Use your email (magic link) or Google account to sign in.",
            },
            {
              step: 2,
              title: "Create a Skill",
              desc: "Upload a document and generate a draft with clause options or assessment criteria.",
            },
            {
              step: 3,
              title: "Review the Draft",
              desc: "Edit the draft before publishing. Every published skill includes evaluation cases that need lawyer review.",
            },
            {
              step: 4,
              title: "Install to Your Stack",
              desc: "Install the skill into Dealroom (contract skills) or DPO Central (assessments) on your own deployment.",
            },
            {
              step: 5,
              title: "Contribute to LegalQuants",
              desc: "Publish open skills to the LegalQuants community. Every skill is dual-format for todo.law and LQ.",
            },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 text-primary flex items-center justify-center text-sm font-bold shrink-0">
                {item.step}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {item.title}
                </p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-4">
          For a full walkthrough of the workflow, see the{" "}
          <Link href="/docs/guide" className="text-primary underline underline-offset-2">
            End-to-End Guide
          </Link>
          .
        </p>
      </section>

      {/* Two Paths */}
      <section id="roles" className="scroll-mt-20">
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Choose Your Path
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {brand.name} documentation is organized by role.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/docs/publisher" className="group">
            <div className="card-brutal h-full transition-all group-hover:border-primary/40 group-hover:shadow-hover">
              <Scale className="w-8 h-8 text-primary mb-3" />
              <h3 className="text-sm font-semibold text-foreground mb-1">
                Publisher
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Create legal skills, extend your own todo.law stack, and
                contribute open skills to the LegalQuants community.
              </p>
            </div>
          </Link>

          <Link href="/docs/internal" className="group">
            <div className="card-brutal h-full transition-all group-hover:border-primary/40 group-hover:shadow-hover">
              <Shield className="w-8 h-8 text-primary mb-3" />
              <h3 className="text-sm font-semibold text-foreground mb-1">
                Admin / Internal
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Review and publish submitted skills, and administer invite
                codes.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Platform Features */}
      <section id="features" className="scroll-mt-20">
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Platform Features
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          The main areas of the product.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/docs/analysis" className="group">
            <div className="card-brutal h-full transition-all group-hover:border-primary/40">
              <Brain className="w-6 h-6 text-primary mb-2" />
              <h3 className="text-sm font-semibold text-foreground mb-1">
                AI Analysis Pipeline
              </h3>
              <p className="text-xs text-muted-foreground">
                Three-step AI pipeline: classification, clause extraction, and
                issue flagging.
              </p>
            </div>
          </Link>

          <Link href="/docs/reviews" className="group">
            <div className="card-brutal h-full transition-all group-hover:border-primary/40">
              <MessageSquare className="w-6 h-6 text-primary mb-2" />
              <h3 className="text-sm font-semibold text-foreground mb-1">
                Review System
              </h3>
              <p className="text-xs text-muted-foreground">
                Accept review requests, provide expert notes on contracts, and
                track review status.
              </p>
            </div>
          </Link>

          <div className="card-brutal h-full">
            <Upload className="w-6 h-6 text-primary mb-2" />
            <h3 className="text-sm font-semibold text-foreground mb-1">
              Smart Upload
            </h3>
            <p className="text-xs text-muted-foreground">
              Drag-and-drop upload with support for PDF, DOCX, and TXT formats.
              Text is extracted automatically.
            </p>
          </div>

          <div className="card-brutal h-full">
            <Globe className="w-6 h-6 text-primary mb-2" />
            <h3 className="text-sm font-semibold text-foreground mb-1">
              Multi-Language
            </h3>
            <p className="text-xs text-muted-foreground">
              Full interface support for English and Spanish via next-intl.
            </p>
          </div>
        </div>
      </section>

      {/* Tech Highlights */}
      <section id="tech" className="scroll-mt-20">
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Built With
        </h2>
        <div className="flex flex-wrap gap-2">
          {[
            "Next.js 16",
            "React 19",
            "TypeScript",
            "tRPC",
            "Prisma + PostgreSQL",
            "Vercel AI SDK",
            "Claude AI",
            "Tailwind CSS",
            "NextAuth",
          ].map((tech) => (
            <span
              key={tech}
              className="tag-accent"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
