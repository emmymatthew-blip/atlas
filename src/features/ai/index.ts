export type {
  EmbeddingVector,
  PreferenceProfile,
  QueryUnderstanding,
  DiscoveryEnrichmentResult,
  AssistantRequest,
  AssistantResponse,
  BusinessAiAction,
  BusinessAiResult,
  AiProviderMode,
} from "./types/ai";

export { understandQuery } from "./utils/query-understanding";
export {
  cosineSimilarity,
  localEmbed,
  clamp01,
  EMBEDDING_DIMENSIONS,
} from "./utils/vector";

export { AssistantPanel } from "./components/assistant-panel";
export { BusinessAiTools } from "./components/business-ai-tools";
export { useAssistant } from "./hooks/use-assistant";
