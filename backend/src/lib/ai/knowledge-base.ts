import type { BrandConfig } from "@/lib/brand";
import {
  ADVISOR_KNOWLEDGE_MAP,
  ADVISOR_KNOWLEDGE_VERSION,
  type KnowledgeMapEntry,
} from "./knowledge-map";

export { ADVISOR_KNOWLEDGE_VERSION };

export interface KnowledgeDocument {
  id: string;
  category: string;
  title: string;
  keywords: string[];
  summary: string;
  content: string;
  shortAnswer?: string;
  bnTitle?: string;
  bnSummary?: string;
  bnContent?: string;
  bnShortAnswer?: string;
  bnKeywords?: string[];
  nextStep?: string;
  bnNextStep?: string;
  sources?: readonly string[];
  ctaLabel?: string;
  ctaHref?: string;
}

function fromMapEntry(entry: KnowledgeMapEntry): KnowledgeDocument {
  return {
    id: entry.id,
    category: entry.category,
    title: entry.title,
    keywords: [...entry.keywords],
    summary: entry.shortAnswer,
    shortAnswer: entry.shortAnswer,
    content: entry.content,
    bnTitle: entry.bnTitle,
    bnSummary: entry.bnShortAnswer,
    bnShortAnswer: entry.bnShortAnswer,
    bnContent: entry.bnContent,
    bnKeywords: [...entry.bnKeywords],
    nextStep: entry.nextStep,
    bnNextStep: entry.bnNextStep,
    sources: entry.sources,
    ctaLabel: entry.ctaLabel,
    ctaHref: entry.ctaHref,
  };
}

/**
 * Approved PayStrax knowledge base derived from the versioned knowledge map.
 */
export const CIRCUSPAY_KNOWLEDGE_BASE: KnowledgeDocument[] =
  ADVISOR_KNOWLEDGE_MAP.map(fromMapEntry);

export function buildApprovedKnowledge(brand: BrandConfig): KnowledgeDocument[] {
  const brandFaqs: KnowledgeDocument[] = brand.faqs.map(({ q, a }, i) => ({
    id: `published-faq-${i}`,
    category: "Published FAQ",
    title: q,
    content: a,
    summary: a,
    shortAnswer: a,
    keywords: tokenize(q),
    sources: ["brand.published.faqs"],
    ctaLabel: "Merchant review guide",
    ctaHref: "/merchant-review",
  }));

  const legalClause = brand.legalName ? ` Operated by ${brand.legalName}.` : "";
  const methodsList = brand.paymentMethods.length
    ? brand.paymentMethods.join(", ")
    : "Cards, Digital wallets, Bank transfers, Local methods";

  const coreDocs = CIRCUSPAY_KNOWLEDGE_BASE.map((doc) => {
    if (doc.id === "km-payment-methods-integration") {
      return {
        ...doc,
        shortAnswer: `During underwriting you can discuss ${methodsList} across target regions, and inspect conceptual HTTPS JSON and webhook examples in #developers. Live API keys and enabled methods require underwriting approval and real provider onboarding.`,
        content: `Published payment methods available to discuss during review: ${methodsList}.${legalClause} ${doc.content}`,
      };
    }
    if (doc.id === "km-onboarding-underwriting" && legalClause) {
      return {
        ...doc,
        content: `${brand.name}${legalClause} ${doc.content}`,
      };
    }
    return doc;
  });

  return [...coreDocs, ...brandFaqs];
}

export interface RetrievalResult {
  doc: KnowledgeDocument;
  score: number;
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "your",
  "have",
  "what",
  "does",
  "how",
  "can",
  "you",
  "are",
  "about",
  "our",
  "into",
  "more",
  "tell",
  "please",
  "want",
  "need",
  "will",
  "just",
  "there",
  "here",
  "paystrax",
  "is",
  "it",
  "my",
  "do",
  "who",
  "when",
  "much",
  "use",
  "support",
  "এবং",
  "করে",
  "জন্য",
  "হয়",
  "কি",
  "কী",
  "আমি",
  "আমার",
  "আপনার",
  "এটা",
  "কীভাবে",
  "হচ্ছে",
  "করব",
  "পারব",
  "এখন",
  "এখনই",
]);

export function tokenize(text: string): string[] {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]+/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
    .map((token) => token.length > 3 && /^[a-z]+s$/.test(token) && !token.endsWith("ss") ? token.slice(0, -1) : token);
}

export function retrieveKnowledge(
  query: string,
  topK = 3,
  documents: KnowledgeDocument[] = CIRCUSPAY_KNOWLEDGE_BASE
): RetrievalResult[] {
  const normalizedQuery = query.normalize("NFC").toLowerCase().trim().replace(/[?!.।]+$/, "");
  const tokens = tokenize(normalizedQuery);
  const queryTerms = new Set(tokens);
  const queryPhrase = ` ${tokens.join(" ")} `;

  const scored: RetrievalResult[] = documents.map((doc) => {
    let score = 0;
    const keywordTerms = new Set<string>();
    const keywordPhrases = new Set<string>();
    for (const keyword of [...doc.keywords, ...(doc.bnKeywords || [])]) {
      if (normalizedQuery === keyword.normalize("NFC").toLowerCase()) score += 8;
      const terms = tokenize(keyword);
      if (terms.length === 1) keywordTerms.add(terms[0]);
      if (terms.length > 1) keywordPhrases.add(terms.join(" "));
    }
    for (const phrase of keywordPhrases) {
      if (queryPhrase.includes(` ${phrase} `)) score += 6;
    }
    const titleTerms = new Set(tokenize(`${doc.title} ${doc.bnTitle || ""}`));
    for (const token of queryTerms) {
      if (keywordTerms.has(token)) score += 3;
      if (titleTerms.has(token)) score += 1;
    }

    // Prefer exact FAQ matches when a visitor clicks a published FAQ question verbatim
    if (doc.id.startsWith("published-faq-") && normalizedQuery === doc.title.toLowerCase()) {
      score += 12;
    }

    return { doc, score };
  });

  return scored
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export const SUGGESTED_ADVISOR_PROMPTS = [
  "How does merchant review work?",
  "How are fees and settlement schedules determined?",
  "What can I do in the merchant portal after signing up?",
  "How can I contact a human specialist?",
];
