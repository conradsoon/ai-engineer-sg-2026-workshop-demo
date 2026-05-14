import type {
  CandidateId,
  Citation,
  Decision,
  Enrichment,
  GeneratedSchema,
  ResultRow,
} from "./schemas.js";

function criterionDecision(enrichments: Enrichment[]): Decision {
  const decisions = enrichments
    .filter((enrichment) => enrichment.type === "CRITERION" && enrichment.data.type === "CRITERION")
    .map((enrichment) =>
      enrichment.data.type === "CRITERION" ? enrichment.data.decision : "UNCLEAR",
    );

  if (decisions.includes("NO")) {
    return "NO";
  }
  if (decisions.includes("UNCLEAR") || decisions.length === 0) {
    return "UNCLEAR";
  }
  return "YES";
}

function uniqueCitations(citations: Citation[]): Citation[] {
  const seen = new Set<string>();
  const unique = new Array<Citation>();
  for (const citation of citations) {
    const key = `${citation.url}:${citation.quote ?? ""}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(citation);
    }
  }
  return unique;
}

export function buildResults(args: {
  schema: GeneratedSchema;
  enrichments: Enrichment[];
}): ResultRow[] {
  const byCandidate = new Map<CandidateId, Enrichment[]>();
  for (const enrichment of args.enrichments) {
    const current = byCandidate.get(enrichment.candidateId) ?? [];
    current.push(enrichment);
    byCandidate.set(enrichment.candidateId, current);
  }

  return Array.from(byCandidate.entries()).map(([candidateId, enrichments]) => {
    const values = Object.fromEntries(
      enrichments.map((enrichment) => [enrichment.key, enrichment]),
    );
    const orderedEntries = new Array<[string, Enrichment]>();
    for (const spec of args.schema.enrichments) {
      const enrichment = values[spec.key];
      if (enrichment) {
        orderedEntries.push([spec.key, enrichment]);
      }
    }
    const orderedValues = Object.fromEntries(orderedEntries);

    return {
      candidateId,
      decision: criterionDecision(enrichments),
      values: orderedValues,
      citations: uniqueCitations(enrichments.flatMap((enrichment) => enrichment.citations)),
    };
  });
}
