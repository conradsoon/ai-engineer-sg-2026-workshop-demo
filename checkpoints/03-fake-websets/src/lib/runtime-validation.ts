import { EnrichmentKeySchema, type EnrichmentDraft, type GeneratedSchema } from "./schemas.js";

export function validateEnrichmentDraftAgainstSchema(
  enrichment: EnrichmentDraft,
  schema: GeneratedSchema,
): EnrichmentDraft {
  const key = EnrichmentKeySchema.safeParse(enrichment.key);
  if (!key.success) {
    throw new Error(`Invalid enrichment key: ${enrichment.key}`);
  }

  const spec = schema.enrichments.find((item) => item.key === key.data);
  if (!spec) {
    throw new Error(`Unknown enrichment key: ${enrichment.key}`);
  }

  if (enrichment.type !== spec.type) {
    throw new Error(`Expected ${spec.type}, got ${enrichment.type}`);
  }

  if (enrichment.label !== spec.label) {
    throw new Error(`Expected label ${spec.label}, got ${enrichment.label}`);
  }

  if (enrichment.data.type !== spec.type) {
    throw new Error(`Expected data.${spec.type}, got data.${enrichment.data.type}`);
  }

  if (
    spec.type === "TEXT" &&
    enrichment.data.type === "TEXT" &&
    enrichment.data.value !== null &&
    enrichment.data.value.length > spec.data.maxLength
  ) {
    throw new Error(`Text field ${spec.key} exceeds maxLength`);
  }

  if (spec.type === "URL" && enrichment.data.type === "URL" && enrichment.data.value !== null) {
    const scheme = new URL(enrichment.data.value).protocol.replace(":", "");
    if (!spec.data.allowedSchemes.includes(scheme)) {
      throw new Error(`URL field ${spec.key} uses disallowed scheme`);
    }
  }

  if (
    spec.type === "ENUM" &&
    enrichment.data.type === "ENUM" &&
    enrichment.data.value !== null &&
    !spec.data.options.includes(enrichment.data.value)
  ) {
    throw new Error(`Enum field ${spec.key} returned an unknown option`);
  }

  return enrichment;
}

export function validateEnrichmentSet(drafts: EnrichmentDraft[], schema: GeneratedSchema): void {
  const expectedKeys = new Set(schema.enrichments.map((spec) => spec.key));
  const actualKeys = new Set<string>();

  for (const draft of drafts) {
    validateEnrichmentDraftAgainstSchema(draft, schema);
    if (actualKeys.has(draft.key)) {
      throw new Error(`Duplicate enrichment key: ${draft.key}`);
    }
    actualKeys.add(draft.key);
  }

  for (const key of expectedKeys) {
    if (!actualKeys.has(key)) {
      throw new Error(`Missing enrichment key: ${key}`);
    }
  }
}
