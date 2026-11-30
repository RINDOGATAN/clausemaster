import { useEffect } from "react";

/** The part of the root element this module touches, so the rule can be tested without a browser. */
export interface LangTarget {
  getAttribute(name: "lang"): string | null;
  setAttribute(name: "lang", value: string): void;
  removeAttribute(name: "lang"): void;
}

/**
 * Sets the document's language attribute and returns a function that puts back
 * the value it found (or removes the attribute if there was none).
 */
export function applyDocumentLang(root: LangTarget, lang: string): () => void {
  const previous = root.getAttribute("lang");
  root.setAttribute("lang", lang);
  return () => {
    if (previous === null) root.removeAttribute("lang");
    else root.setAttribute("lang", previous);
  };
}

/**
 * Keeps the document's language attribute in step with a page that switches
 * language in the browser (WCAG 3.1.1), for as long as that page is mounted.
 * Each change undoes the previous one first, so when the page unmounts (for
 * example on a link to an English-only page) the attribute is back to the value
 * the server rendered.
 */
export function useDocumentLang(lang: string): void {
  useEffect(() => applyDocumentLang(document.documentElement, lang), [lang]);
}
