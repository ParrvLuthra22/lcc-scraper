import {
  canonicalUrl,
  initialRecords,
  sourceSimilarity,
  type Job,
  type SourceRecord,
} from "./data";

export type DemoIngestionResult = {
  records: SourceRecord[];
  received: number;
  unchanged: number;
  linked: number;
  queued: number;
  potentialDuplicates: number;
  invalid: number;
};

const isInvalid = (record: SourceRecord) =>
  !record.raw.title?.trim() ||
  !record.raw.company?.trim() ||
  record.warnings.some(
    (warning) =>
      warning.startsWith("Missing") ||
      warning.startsWith("Application URL redirects") ||
      warning.startsWith("Application URL is invalid"),
  );

/**
 * Runs the local fixture through the same high-level stages expected of the
 * production worker. It performs no network requests and never publishes a
 * new opportunity. Only an exact normalized listing URL can link automatically;
 * fuzzy matches stay in the admin review queue.
 */
export function runDemoIngestion(
  existingRecords: SourceRecord[],
  jobs: Job[],
  enabledSources: string[],
  observedAt: string,
): DemoIngestionResult {
  const incoming = initialRecords.filter((record) =>
    enabledSources.includes(record.source),
  );
  const records = [...existingRecords];
  const result: DemoIngestionResult = {
    records,
    received: incoming.length,
    unchanged: 0,
    linked: 0,
    queued: 0,
    potentialDuplicates: 0,
    invalid: 0,
  };

  for (const observation of incoming) {
    const seen = records.some(
      (record) =>
        record.source === observation.source &&
        record.externalId === observation.externalId,
    );
    if (seen) {
      result.unchanged += 1;
      continue;
    }

    const invalid = isInvalid(observation);
    const exactUrlMatch = invalid
      ? undefined
      : jobs.find(
          (job) => canonicalUrl(job.url) === canonicalUrl(observation.url),
        );
    const fuzzyMatches = invalid || exactUrlMatch
      ? []
      : jobs
          .map((job) => ({ job, score: sourceSimilarity(observation.raw, job) }))
          .filter(
            ({ score }) =>
              score.score >= 0.6 && score.company >= 0.8 && score.title >= 0.72,
          )
          .sort((a, b) => b.score.score - a.score.score);

    const classification = invalid
      ? "Invalid / incomplete"
      : exactUrlMatch
        ? "Canonical URL match"
        : fuzzyMatches.length
          ? "Potential duplicate"
          : "New opportunity";
    const next: SourceRecord = {
      ...observation,
      id: `ing-${encodeURIComponent(observation.source)}-${encodeURIComponent(observation.externalId)}`,
      canonicalUrl: canonicalUrl(observation.url),
      lastSeen: observedAt,
      classification,
      status: exactUrlMatch ? "Linked" : "Pending",
      opportunityId: exactUrlMatch?.id,
      warnings:
        classification === "Potential duplicate"
          ? [
              ...observation.warnings,
              "Possible match only; an administrator must review before linking.",
            ]
          : observation.warnings,
    };

    records.push(next);
    if (invalid) result.invalid += 1;
    else if (exactUrlMatch) result.linked += 1;
    else {
      result.queued += 1;
      if (fuzzyMatches.length) result.potentialDuplicates += 1;
    }
  }

  return { ...result, records };
}
