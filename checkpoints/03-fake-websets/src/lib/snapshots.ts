import {
  CandidateIdSchema,
  EnrichmentIdSchema,
  EnrichmentKeySchema,
  type Candidate,
  type Enrichment,
  type GeneratedSchema,
} from "./schemas.js";

export const defaultQuery =
  "Find search API providers for AI products that offer web search, content retrieval, and developer-friendly integration.";

export function snapshotSchema(): GeneratedSchema {
  return {
    enrichments: [
      {
        key: EnrichmentKeySchema.parse("web_search_api"),
        label: "Web search API",
        type: "CRITERION",
        humanDescription: "Can the system return ranked web search results through an API?",
        specificInstructions:
          "Look for search API docs, web search endpoints, ranked result objects, or product pages that describe API access to web search results.",
        data: {
          passWhen: "The evidence describes a web search API or search endpoint.",
          failWhen: "The evidence only describes a consumer search app with no API.",
          unclearWhen: "The evidence mentions search but does not prove API access.",
        },
      },
      {
        key: EnrichmentKeySchema.parse("content_retrieval"),
        label: "Content retrieval",
        type: "CRITERION",
        humanDescription:
          "Can the system return content, snippets, highlights, summaries, or extracted page text?",
        specificInstructions:
          "Look for contents, extract, snippets, highlights, summaries, crawled pages, or result payload fields that give text for downstream agents.",
        data: {
          passWhen:
            "The evidence describes returned snippets, highlights, summaries, extracted text, or page contents.",
          failWhen: "The evidence only returns URLs with no usable content payload.",
          unclearWhen: "The returned content format is not described.",
        },
      },
      {
        key: EnrichmentKeySchema.parse("developer_integration"),
        label: "Developer integration",
        type: "CRITERION",
        humanDescription: "Is the system documented for developers building apps or agents?",
        specificInstructions:
          "Look for API reference docs, SDKs, client libraries, auth examples, quickstarts, or product positioning for developers and agents.",
        data: {
          passWhen: "The evidence shows developer docs, SDKs, quickstarts, or integration APIs.",
          failWhen: "The evidence only describes a manual UI or consumer app.",
          unclearWhen: "Developer integration evidence is absent or ambiguous.",
        },
      },
      {
        key: EnrichmentKeySchema.parse("system"),
        label: "System",
        type: "TEXT",
        humanDescription: "Canonical search API provider or product name.",
        specificInstructions:
          "Return the shortest canonical product or system name supported by the citation.",
        data: { maxLength: 80 },
      },
      {
        key: EnrichmentKeySchema.parse("website"),
        label: "Website",
        type: "URL",
        humanDescription: "Canonical product website or developer docs URL.",
        specificInstructions: "Return the best canonical https homepage or docs URL.",
        data: { allowedSchemes: ["https"] },
      },
      {
        key: EnrichmentKeySchema.parse("search_surface"),
        label: "Search Surface",
        type: "TEXT",
        humanDescription: "Short description of what search/retrieval surface is exposed.",
        specificInstructions:
          "Use a short source-backed phrase describing the API surface, such as neural web search, agent search/extract, or independent web search endpoints.",
        data: { maxLength: 180 },
      },
      {
        key: EnrichmentKeySchema.parse("ideal_use_case"),
        label: "Ideal Use Case",
        type: "TEXT",
        humanDescription: "Short source-backed use case for this search API provider.",
        specificInstructions:
          "Summarize where this system fits best for AI products or agent workflows.",
        data: { maxLength: 240 },
      },
    ],
  };
}

export function snapshotCandidates(): Candidate[] {
  const now = new Date().toISOString();
  return [
    {
      id: CandidateIdSchema.parse("cand_exa"),
      title: "Exa",
      url: "https://exa.ai/",
      highlights: [
        "Exa provides a search API built for AI applications with neural search over web content.",
        "The API can return results with contents, highlights, summaries, and live crawling options.",
        "Exa publishes docs and SDK examples for integrating search and contents endpoints.",
      ],
      sourceQuery: "search API for AI applications contents highlights SDK",
      sourceReason: "Find AI-native search API providers with retrieval and developer evidence.",
      seenAt: now,
    },
    {
      id: CandidateIdSchema.parse("cand_tavily"),
      title: "Tavily",
      url: "https://tavily.com/",
      highlights: [
        "Tavily is a search API optimized for LLMs and AI agents.",
        "Tavily exposes search, extract, crawl, and map APIs for retrieving web content.",
        "The docs show SDKs and API parameters for developer integration.",
      ],
      sourceQuery: "Tavily search API LLM agents extract crawl SDK",
      sourceReason: "Find search API providers built for agentic web research and retrieval.",
      seenAt: now,
    },
    {
      id: CandidateIdSchema.parse("cand_brave_search_api"),
      title: "Brave Search API",
      url: "https://brave.com/search/api/",
      highlights: [
        "Brave Search API provides web, news, image, and video search endpoints.",
        "Search results include snippets and metadata that applications can consume.",
        "The API is documented for developers and uses API-token access.",
      ],
      sourceQuery: "Brave Search API web search endpoint snippets developer docs",
      sourceReason: "Find general web search APIs that can back search-enabled products.",
      seenAt: now,
    },
  ];
}

function citation(url: string, title: string, quote: string) {
  return { url, title, quote };
}

export function snapshotEnrichments(): Enrichment[] {
  const now = new Date().toISOString();
  return [
    {
      id: EnrichmentIdSchema.parse("enr_exa_search_api"),
      candidateId: CandidateIdSchema.parse("cand_exa"),
      key: EnrichmentKeySchema.parse("web_search_api"),
      label: "Web search API",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The supplied evidence describes a search API built for AI applications.",
      confidence: "high",
      citations: [
        citation("https://exa.ai/", "Exa", "search API built for AI applications"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_exa_content"),
      candidateId: CandidateIdSchema.parse("cand_exa"),
      key: EnrichmentKeySchema.parse("content_retrieval"),
      label: "Content retrieval",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence mentions contents, highlights, summaries, and live crawling.",
      confidence: "high",
      citations: [
        citation("https://exa.ai/", "Exa", "contents, highlights, summaries"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_exa_developer"),
      candidateId: CandidateIdSchema.parse("cand_exa"),
      key: EnrichmentKeySchema.parse("developer_integration"),
      label: "Developer integration",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence mentions docs and SDK examples for integration.",
      confidence: "high",
      citations: [
        citation("https://exa.ai/", "Exa", "docs and SDK examples"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_exa_system"),
      candidateId: CandidateIdSchema.parse("cand_exa"),
      key: EnrichmentKeySchema.parse("system"),
      label: "System",
      type: "TEXT",
      data: { type: "TEXT", value: "Exa" },
      reasoning: "The candidate title gives the product name.",
      confidence: "high",
      citations: [citation("https://exa.ai/", "Exa", "Exa")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_exa_website"),
      candidateId: CandidateIdSchema.parse("cand_exa"),
      key: EnrichmentKeySchema.parse("website"),
      label: "Website",
      type: "URL",
      data: { type: "URL", value: "https://exa.ai/" },
      reasoning: "The candidate URL is the canonical website.",
      confidence: "high",
      citations: [citation("https://exa.ai/", "Exa", "Exa")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_exa_surface"),
      candidateId: CandidateIdSchema.parse("cand_exa"),
      key: EnrichmentKeySchema.parse("search_surface"),
      label: "Search Surface",
      type: "TEXT",
      data: { type: "TEXT", value: "AI-native neural web search with contents and highlights." },
      reasoning: "The supplied evidence names neural search and content-returning options.",
      confidence: "high",
      citations: [
        citation("https://exa.ai/", "Exa", "neural search over web content"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_exa_use_case"),
      candidateId: CandidateIdSchema.parse("cand_exa"),
      key: EnrichmentKeySchema.parse("ideal_use_case"),
      label: "Ideal Use Case",
      type: "TEXT",
      data: {
        type: "TEXT",
        value:
          "Best fit for AI products that need semantic web search plus retrieved content for agents.",
      },
      reasoning: "This combines the search API and content retrieval evidence.",
      confidence: "high",
      citations: [
        citation("https://exa.ai/", "Exa", "search API built for AI applications"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_tavily_search_api"),
      candidateId: CandidateIdSchema.parse("cand_tavily"),
      key: EnrichmentKeySchema.parse("web_search_api"),
      label: "Web search API",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence identifies Tavily as a search API for LLMs and agents.",
      confidence: "high",
      citations: [
        citation("https://tavily.com/", "Tavily", "search API optimized for LLMs"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_tavily_content"),
      candidateId: CandidateIdSchema.parse("cand_tavily"),
      key: EnrichmentKeySchema.parse("content_retrieval"),
      label: "Content retrieval",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence describes extract, crawl, and retrieval APIs.",
      confidence: "high",
      citations: [
        citation("https://tavily.com/", "Tavily", "search, extract, crawl, and map APIs"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_tavily_developer"),
      candidateId: CandidateIdSchema.parse("cand_tavily"),
      key: EnrichmentKeySchema.parse("developer_integration"),
      label: "Developer integration",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence mentions SDKs and API parameters in the docs.",
      confidence: "high",
      citations: [
        citation("https://tavily.com/", "Tavily", "SDKs and API parameters"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_tavily_system"),
      candidateId: CandidateIdSchema.parse("cand_tavily"),
      key: EnrichmentKeySchema.parse("system"),
      label: "System",
      type: "TEXT",
      data: { type: "TEXT", value: "Tavily" },
      reasoning: "The candidate title gives the product name.",
      confidence: "high",
      citations: [citation("https://tavily.com/", "Tavily", "Tavily")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_tavily_website"),
      candidateId: CandidateIdSchema.parse("cand_tavily"),
      key: EnrichmentKeySchema.parse("website"),
      label: "Website",
      type: "URL",
      data: { type: "URL", value: "https://tavily.com/" },
      reasoning: "The candidate URL is the canonical website.",
      confidence: "high",
      citations: [citation("https://tavily.com/", "Tavily", "Tavily")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_tavily_surface"),
      candidateId: CandidateIdSchema.parse("cand_tavily"),
      key: EnrichmentKeySchema.parse("search_surface"),
      label: "Search Surface",
      type: "TEXT",
      data: { type: "TEXT", value: "Agent-oriented search, extract, crawl, and map APIs." },
      reasoning: "The evidence lists the relevant retrieval API surfaces.",
      confidence: "high",
      citations: [
        citation("https://tavily.com/", "Tavily", "search, extract, crawl, and map APIs"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_tavily_use_case"),
      candidateId: CandidateIdSchema.parse("cand_tavily"),
      key: EnrichmentKeySchema.parse("ideal_use_case"),
      label: "Ideal Use Case",
      type: "TEXT",
      data: {
        type: "TEXT",
        value:
          "Best fit for LLM agents that need search plus extraction/crawling in one API surface.",
      },
      reasoning: "The supplied evidence directly positions Tavily for LLMs and agents.",
      confidence: "high",
      citations: [
        citation("https://tavily.com/", "Tavily", "optimized for LLMs and AI agents"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_brave_search_api"),
      candidateId: CandidateIdSchema.parse("cand_brave_search_api"),
      key: EnrichmentKeySchema.parse("web_search_api"),
      label: "Web search API",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence describes Brave Search API web search endpoints.",
      confidence: "high",
      citations: [
        citation("https://brave.com/search/api/", "Brave Search API", "web, news, image, and video search endpoints"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_brave_content"),
      candidateId: CandidateIdSchema.parse("cand_brave_search_api"),
      key: EnrichmentKeySchema.parse("content_retrieval"),
      label: "Content retrieval",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence says result payloads include snippets and metadata.",
      confidence: "medium",
      citations: [
        citation("https://brave.com/search/api/", "Brave Search API", "snippets and metadata"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_brave_developer"),
      candidateId: CandidateIdSchema.parse("cand_brave_search_api"),
      key: EnrichmentKeySchema.parse("developer_integration"),
      label: "Developer integration",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence describes developer documentation and API-token access.",
      confidence: "high",
      citations: [
        citation("https://brave.com/search/api/", "Brave Search API", "documented for developers"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_brave_system"),
      candidateId: CandidateIdSchema.parse("cand_brave_search_api"),
      key: EnrichmentKeySchema.parse("system"),
      label: "System",
      type: "TEXT",
      data: { type: "TEXT", value: "Brave Search API" },
      reasoning: "The candidate title gives the product name.",
      confidence: "high",
      citations: [
        citation("https://brave.com/search/api/", "Brave Search API", "Brave Search API"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_brave_website"),
      candidateId: CandidateIdSchema.parse("cand_brave_search_api"),
      key: EnrichmentKeySchema.parse("website"),
      label: "Website",
      type: "URL",
      data: { type: "URL", value: "https://brave.com/search/api/" },
      reasoning: "The candidate URL is the product API page.",
      confidence: "high",
      citations: [
        citation("https://brave.com/search/api/", "Brave Search API", "Brave Search API"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_brave_surface"),
      candidateId: CandidateIdSchema.parse("cand_brave_search_api"),
      key: EnrichmentKeySchema.parse("search_surface"),
      label: "Search Surface",
      type: "TEXT",
      data: { type: "TEXT", value: "Independent web, news, image, and video search endpoints." },
      reasoning: "The evidence lists the search verticals exposed by the API.",
      confidence: "high",
      citations: [
        citation("https://brave.com/search/api/", "Brave Search API", "web, news, image, and video search endpoints"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_brave_use_case"),
      candidateId: CandidateIdSchema.parse("cand_brave_search_api"),
      key: EnrichmentKeySchema.parse("ideal_use_case"),
      label: "Ideal Use Case",
      type: "TEXT",
      data: {
        type: "TEXT",
        value:
          "Best fit for products that need a general-purpose web search API with snippets and metadata.",
      },
      reasoning: "This combines the API endpoint and snippet evidence.",
      confidence: "medium",
      citations: [
        citation("https://brave.com/search/api/", "Brave Search API", "snippets and metadata"),
      ],
      createdAt: now,
    },
  ];
}
