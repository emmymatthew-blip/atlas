export type {
  CategoryRecord,
  CategoryTreeNode,
  CategorySuggestion,
  ListCategoriesInput,
} from "./types";

export {
  listCategories,
  listPopularCategories,
  getCategoryById,
  getCategoryBySlug,
  getCategoryPath,
  buildCategoryTree,
  flattenCategoryTree,
} from "./services/category-service";

export { suggestCategories } from "./services/suggest-categories";
