/**
 * Server-only AI services. Do not import from Client Components.
 */
export { embedText, getAiProviderMode, isAiConfigured, completeText } from "./services/provider";
export {
  upsertContentEmbedding,
  getContentEmbeddingMap,
  getUserEmbeddingVector,
  semanticDiscoveryIds,
  upsertUserEmbedding,
} from "./services/embedding-service";
export { generateDiscoveryTags } from "./services/tagging-service";
export { scoreDiscoveryQuality } from "./services/quality-service";
export { assessDiscoveryModeration } from "./services/moderation-service";
export {
  buildPreferenceProfile,
  refreshUserPreferenceEmbedding,
} from "./services/preference-service";
export { enrichDiscovery } from "./services/enrichment-pipeline";
export {
  enqueueAiJob,
  enqueueDiscoveryEnrichment,
  enqueueUserEmbedding,
  processAiJobs,
} from "./services/job-queue";
export { runDiscoveryAssistant } from "./services/assistant-service";
export { runBusinessAiTool } from "./services/business-ai-service";
export {
  expandSearchWithSemantics,
  semanticScoreForDiscovery,
} from "./services/semantic-search";
