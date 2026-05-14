import {
  CandidateIdSchema,
  EnrichmentIdSchema,
  EnrichmentKeySchema,
  type Candidate,
  type Enrichment,
  type GeneratedSchema,
} from "./schemas.js";

export const defaultQuery =
  "Find LLM observability and evaluation platforms that support production tracing, offline evals, and self-hosted or VPC deployment.";

export function snapshotSchema(): GeneratedSchema {
  return {
    enrichments: [
      {
        key: EnrichmentKeySchema.parse("production_tracing"),
        label: "Production tracing",
        type: "CRITERION",
        humanDescription: "Can the platform trace production LLM application runs?",
        specificInstructions:
          "Look for observability, traces, spans, sessions, prompt traces, or production monitoring for LLM applications. Prefer product docs over marketing pages.",
        data: {
          passWhen:
            "The evidence describes tracing or observability for production LLM application runs.",
          failWhen:
            "The evidence only describes offline experiments or generic analytics without production tracing.",
          unclearWhen:
            "The evidence mentions monitoring or observability but does not prove production LLM tracing.",
        },
      },
      {
        key: EnrichmentKeySchema.parse("offline_evals"),
        label: "Offline evals",
        type: "CRITERION",
        humanDescription: "Can the platform run offline evaluations on datasets or experiments?",
        specificInstructions:
          "Look for dataset evaluation, experiments, graders, regression testing, prompt evaluation, or CI-style eval workflows.",
        data: {
          passWhen: "The evidence describes offline or dataset-based eval workflows.",
          failWhen: "The product only captures logs/traces and has no eval workflow.",
          unclearWhen:
            "The evidence mentions evaluation but not enough detail to verify offline evals.",
        },
      },
      {
        key: EnrichmentKeySchema.parse("self_hosted_or_vpc"),
        label: "Self-hosted / VPC",
        type: "CRITERION",
        humanDescription:
          "Can the platform run self-hosted, in a private cloud, or in a customer VPC?",
        specificInstructions:
          "Look for self-hosting docs, Docker/Kubernetes deployment, private cloud, VPC, data plane, or enterprise deployment options.",
        data: {
          passWhen:
            "The evidence describes self-hosting, private cloud, VPC, or customer-controlled deployment.",
          failWhen: "The evidence only offers hosted SaaS with no private deployment option.",
          unclearWhen:
            "The deployment model is not specified or only implied by enterprise language.",
        },
      },
      {
        key: EnrichmentKeySchema.parse("platform"),
        label: "Platform",
        type: "TEXT",
        humanDescription: "Platform or product name.",
        specificInstructions:
          "Return the shortest canonical product or platform name supported by the citation.",
        data: { maxLength: 80 },
      },
      {
        key: EnrichmentKeySchema.parse("website"),
        label: "Website",
        type: "URL",
        humanDescription: "Canonical product website.",
        specificInstructions: "Return the best canonical homepage or docs URL.",
        data: { allowedSchemes: ["https"] },
      },
      {
        key: EnrichmentKeySchema.parse("open_source_signal"),
        label: "Open source signal",
        type: "TEXT",
        humanDescription: "Short description of the open-source or public repo signal.",
        specificInstructions:
          "Use a short source-backed phrase such as open source, public GitHub repo, SDK only, or no clear OSS signal.",
        data: { maxLength: 160 },
      },
      {
        key: EnrichmentKeySchema.parse("why_matched"),
        label: "Why Matched",
        type: "TEXT",
        humanDescription:
          "Short source-backed explanation for why this platform belongs in the table.",
        specificInstructions:
          "Summarize the strongest cited evidence across tracing, evals, and deployment in one sentence.",
        data: { maxLength: 240 },
      },
    ],
  };
}

export function snapshotCandidates(): Candidate[] {
  const now = new Date().toISOString();
  return [
    {
      id: CandidateIdSchema.parse("cand_langfuse"),
      title: "Langfuse",
      url: "https://langfuse.com/",
      highlights: [
        "Langfuse is an open-source LLM engineering platform with tracing, prompt management, and evaluations.",
        "The docs describe self-hosting and deployment options for teams that need control over data.",
        "Langfuse supports datasets, experiments, and scoring workflows for LLM evals.",
      ],
      sourceQuery: "LLM observability evaluation platform production tracing self hosted",
      sourceReason: "Find platforms with tracing, evals, and private deployment evidence.",
      seenAt: now,
    },
    {
      id: CandidateIdSchema.parse("cand_phoenix"),
      title: "Arize Phoenix",
      url: "https://phoenix.arize.com/",
      highlights: [
        "Phoenix is an open-source AI observability and evaluation platform.",
        "Phoenix traces LLM application calls and supports span-level debugging.",
        "Phoenix can run locally or be deployed by teams that want an open-source stack.",
      ],
      sourceQuery: "open source LLM observability evals traces self hosted",
      sourceReason: "Find open-source LLM observability systems with eval and deployment evidence.",
      seenAt: now,
    },
    {
      id: CandidateIdSchema.parse("cand_braintrust"),
      title: "Braintrust",
      url: "https://www.braintrust.dev/",
      highlights: [
        "Braintrust provides evaluations, prompt playgrounds, logging, and observability for AI products.",
        "The docs describe tracing and logging production application calls.",
        "Enterprise deployment details are less explicit in public pages.",
      ],
      sourceQuery: "LLM eval platform tracing production logs VPC deployment",
      sourceReason:
        "Find commercial eval platforms with production tracing and private deployment signals.",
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
      id: EnrichmentIdSchema.parse("enr_langfuse_tracing"),
      candidateId: CandidateIdSchema.parse("cand_langfuse"),
      key: EnrichmentKeySchema.parse("production_tracing"),
      label: "Production tracing",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The supplied evidence describes LLM tracing and observability.",
      confidence: "high",
      citations: [
        citation(
          "https://langfuse.com/",
          "Langfuse",
          "open-source LLM engineering platform with tracing",
        ),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_langfuse_evals"),
      candidateId: CandidateIdSchema.parse("cand_langfuse"),
      key: EnrichmentKeySchema.parse("offline_evals"),
      label: "Offline evals",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence mentions datasets, experiments, scoring, and eval workflows.",
      confidence: "high",
      citations: [
        citation(
          "https://langfuse.com/",
          "Langfuse",
          "datasets, experiments, and scoring workflows",
        ),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_langfuse_deploy"),
      candidateId: CandidateIdSchema.parse("cand_langfuse"),
      key: EnrichmentKeySchema.parse("self_hosted_or_vpc"),
      label: "Self-hosted / VPC",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence describes self-hosting and controlled deployment options.",
      confidence: "high",
      citations: [
        citation("https://langfuse.com/", "Langfuse", "self-hosting and deployment options"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_langfuse_platform"),
      candidateId: CandidateIdSchema.parse("cand_langfuse"),
      key: EnrichmentKeySchema.parse("platform"),
      label: "Platform",
      type: "TEXT",
      data: { type: "TEXT", value: "Langfuse" },
      reasoning: "The candidate title gives the product name.",
      confidence: "high",
      citations: [citation("https://langfuse.com/", "Langfuse", "Langfuse")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_langfuse_website"),
      candidateId: CandidateIdSchema.parse("cand_langfuse"),
      key: EnrichmentKeySchema.parse("website"),
      label: "Website",
      type: "URL",
      data: { type: "URL", value: "https://langfuse.com/" },
      reasoning: "The candidate URL is the canonical website.",
      confidence: "high",
      citations: [citation("https://langfuse.com/", "Langfuse", "Langfuse")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_langfuse_oss"),
      candidateId: CandidateIdSchema.parse("cand_langfuse"),
      key: EnrichmentKeySchema.parse("open_source_signal"),
      label: "Open source signal",
      type: "TEXT",
      data: { type: "TEXT", value: "Open-source platform with public self-hosting path." },
      reasoning: "The evidence explicitly calls the platform open source.",
      confidence: "high",
      citations: [
        citation("https://langfuse.com/", "Langfuse", "open-source LLM engineering platform"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_langfuse_why"),
      candidateId: CandidateIdSchema.parse("cand_langfuse"),
      key: EnrichmentKeySchema.parse("why_matched"),
      label: "Why Matched",
      type: "TEXT",
      data: {
        type: "TEXT",
        value:
          "Open-source LLM observability platform with tracing, offline eval workflows, and self-hosting evidence.",
      },
      reasoning: "This combines the strongest tracing, eval, and deployment evidence.",
      confidence: "high",
      citations: [
        citation(
          "https://langfuse.com/",
          "Langfuse",
          "tracing, prompt management, and evaluations",
        ),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_phoenix_tracing"),
      candidateId: CandidateIdSchema.parse("cand_phoenix"),
      key: EnrichmentKeySchema.parse("production_tracing"),
      label: "Production tracing",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence describes span-level LLM trace debugging.",
      confidence: "high",
      citations: [
        citation("https://phoenix.arize.com/", "Arize Phoenix", "traces LLM application calls"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_phoenix_evals"),
      candidateId: CandidateIdSchema.parse("cand_phoenix"),
      key: EnrichmentKeySchema.parse("offline_evals"),
      label: "Offline evals",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence identifies Phoenix as an observability and evaluation platform.",
      confidence: "high",
      citations: [
        citation(
          "https://phoenix.arize.com/",
          "Arize Phoenix",
          "observability and evaluation platform",
        ),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_phoenix_deploy"),
      candidateId: CandidateIdSchema.parse("cand_phoenix"),
      key: EnrichmentKeySchema.parse("self_hosted_or_vpc"),
      label: "Self-hosted / VPC",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence says Phoenix can run locally or be deployed by teams.",
      confidence: "medium",
      citations: [
        citation("https://phoenix.arize.com/", "Arize Phoenix", "run locally or be deployed"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_phoenix_platform"),
      candidateId: CandidateIdSchema.parse("cand_phoenix"),
      key: EnrichmentKeySchema.parse("platform"),
      label: "Platform",
      type: "TEXT",
      data: { type: "TEXT", value: "Arize Phoenix" },
      reasoning: "The candidate title gives the product name.",
      confidence: "high",
      citations: [citation("https://phoenix.arize.com/", "Arize Phoenix", "Phoenix")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_phoenix_website"),
      candidateId: CandidateIdSchema.parse("cand_phoenix"),
      key: EnrichmentKeySchema.parse("website"),
      label: "Website",
      type: "URL",
      data: { type: "URL", value: "https://phoenix.arize.com/" },
      reasoning: "The candidate URL is the product website.",
      confidence: "high",
      citations: [citation("https://phoenix.arize.com/", "Arize Phoenix", "Phoenix")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_phoenix_oss"),
      candidateId: CandidateIdSchema.parse("cand_phoenix"),
      key: EnrichmentKeySchema.parse("open_source_signal"),
      label: "Open source signal",
      type: "TEXT",
      data: { type: "TEXT", value: "Open-source AI observability and evaluation platform." },
      reasoning: "The evidence explicitly calls Phoenix open source.",
      confidence: "high",
      citations: [
        citation("https://phoenix.arize.com/", "Arize Phoenix", "open-source AI observability"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_phoenix_why"),
      candidateId: CandidateIdSchema.parse("cand_phoenix"),
      key: EnrichmentKeySchema.parse("why_matched"),
      label: "Why Matched",
      type: "TEXT",
      data: {
        type: "TEXT",
        value:
          "Open-source observability and evaluation platform with LLM tracing and local/deployed operation evidence.",
      },
      reasoning: "This combines the candidate's eval, tracing, and deployment evidence.",
      confidence: "high",
      citations: [
        citation(
          "https://phoenix.arize.com/",
          "Arize Phoenix",
          "observability and evaluation platform",
        ),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_braintrust_tracing"),
      candidateId: CandidateIdSchema.parse("cand_braintrust"),
      key: EnrichmentKeySchema.parse("production_tracing"),
      label: "Production tracing",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence mentions logging and tracing production application calls.",
      confidence: "high",
      citations: [
        citation(
          "https://www.braintrust.dev/",
          "Braintrust",
          "tracing and logging production application calls",
        ),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_braintrust_evals"),
      candidateId: CandidateIdSchema.parse("cand_braintrust"),
      key: EnrichmentKeySchema.parse("offline_evals"),
      label: "Offline evals",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "YES" },
      reasoning: "The evidence describes evaluations and prompt playground workflows.",
      confidence: "high",
      citations: [
        citation("https://www.braintrust.dev/", "Braintrust", "evaluations, prompt playgrounds"),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_braintrust_deploy"),
      candidateId: CandidateIdSchema.parse("cand_braintrust"),
      key: EnrichmentKeySchema.parse("self_hosted_or_vpc"),
      label: "Self-hosted / VPC",
      type: "CRITERION",
      data: { type: "CRITERION", decision: "UNCLEAR" },
      reasoning:
        "The evidence says enterprise deployment details are less explicit in public pages.",
      confidence: "medium",
      citations: [
        citation(
          "https://www.braintrust.dev/",
          "Braintrust",
          "Enterprise deployment details are less explicit",
        ),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_braintrust_platform"),
      candidateId: CandidateIdSchema.parse("cand_braintrust"),
      key: EnrichmentKeySchema.parse("platform"),
      label: "Platform",
      type: "TEXT",
      data: { type: "TEXT", value: "Braintrust" },
      reasoning: "The candidate title gives the product name.",
      confidence: "high",
      citations: [citation("https://www.braintrust.dev/", "Braintrust", "Braintrust")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_braintrust_website"),
      candidateId: CandidateIdSchema.parse("cand_braintrust"),
      key: EnrichmentKeySchema.parse("website"),
      label: "Website",
      type: "URL",
      data: { type: "URL", value: "https://www.braintrust.dev/" },
      reasoning: "The candidate URL is the canonical website.",
      confidence: "high",
      citations: [citation("https://www.braintrust.dev/", "Braintrust", "Braintrust")],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_braintrust_oss"),
      candidateId: CandidateIdSchema.parse("cand_braintrust"),
      key: EnrichmentKeySchema.parse("open_source_signal"),
      label: "Open source signal",
      type: "TEXT",
      data: {
        type: "TEXT",
        value: "SDK and docs signal; no clear open-source platform claim in supplied evidence.",
      },
      reasoning: "The supplied highlights do not claim the whole platform is open source.",
      confidence: "medium",
      citations: [
        citation(
          "https://www.braintrust.dev/",
          "Braintrust",
          "evaluations, prompt playgrounds, logging",
        ),
      ],
      createdAt: now,
    },
    {
      id: EnrichmentIdSchema.parse("enr_braintrust_why"),
      candidateId: CandidateIdSchema.parse("cand_braintrust"),
      key: EnrichmentKeySchema.parse("why_matched"),
      label: "Why Matched",
      type: "TEXT",
      data: {
        type: "TEXT",
        value:
          "Evaluation and production logging platform with strong eval/tracing evidence but unclear public self-hosted or VPC proof.",
      },
      reasoning:
        "This combines the strong eval and tracing evidence with the deployment uncertainty.",
      confidence: "high",
      citations: [
        citation(
          "https://www.braintrust.dev/",
          "Braintrust",
          "evaluations, prompt playgrounds, logging",
        ),
      ],
      createdAt: now,
    },
  ];
}
