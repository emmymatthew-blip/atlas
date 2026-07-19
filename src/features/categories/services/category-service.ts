import type { DiscoveryType, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  CategoryRecord,
  CategoryTreeNode,
  ListCategoriesInput,
} from "@/features/categories/types";

function mapCategory(row: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  parentId: string | null;
  discoveryTypes: DiscoveryType[];
  keywords: string[];
  isActive: boolean;
  isPopular: boolean;
  sortOrder: number;
}): CategoryRecord {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    icon: row.icon,
    color: row.color,
    parentId: row.parentId,
    discoveryTypes: row.discoveryTypes,
    keywords: row.keywords,
    isActive: row.isActive,
    isPopular: row.isPopular,
    sortOrder: row.sortOrder,
  };
}

function matchesDiscoveryType(
  types: DiscoveryType[],
  discoveryType?: string | null,
) {
  if (!discoveryType) return true;
  if (types.length === 0) return true;
  return types.includes(discoveryType as DiscoveryType);
}

export async function listCategories(input: ListCategoriesInput = {}) {
  const activeOnly = input.activeOnly !== false;
  const where: Prisma.CategoryWhereInput = {};

  if (activeOnly) where.isActive = true;
  if (input.popularOnly) where.isPopular = true;
  if (input.parentId === null) where.parentId = null;
  else if (input.parentId) where.parentId = input.parentId;

  if (input.q?.trim()) {
    const q = input.q.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { keywords: { has: q.toLowerCase() } },
    ];
  }

  const rows = await prisma.category.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      icon: true,
      color: true,
      parentId: true,
      discoveryTypes: true,
      keywords: true,
      isActive: true,
      isPopular: true,
      sortOrder: true,
    },
  });

  const mapped = rows
    .map(mapCategory)
    .filter((row) => matchesDiscoveryType(row.discoveryTypes, input.discoveryType));

  return mapped;
}

export async function getCategoryById(id: string) {
  const row = await prisma.category.findFirst({
    where: { id, isActive: true },
  });
  return row ? mapCategory(row) : null;
}

export async function getCategoryBySlug(slug: string) {
  const row = await prisma.category.findFirst({
    where: { slug, isActive: true },
  });
  return row ? mapCategory(row) : null;
}

export async function getCategoryPath(categoryId: string): Promise<CategoryRecord[]> {
  const path: CategoryRecord[] = [];
  let currentId: string | null = categoryId;
  const guard = new Set<string>();

  while (currentId && !guard.has(currentId)) {
    guard.add(currentId);
    const row: Awaited<ReturnType<typeof prisma.category.findUnique>> =
      await prisma.category.findUnique({ where: { id: currentId } });
    if (!row) break;
    path.unshift(mapCategory(row));
    currentId = row.parentId;
  }

  return path;
}

export async function buildCategoryTree(
  input: ListCategoriesInput = {},
): Promise<CategoryTreeNode[]> {
  const flat = await listCategories({
    ...input,
    parentId: undefined,
    popularOnly: false,
    flat: true,
  });

  const byParent = new Map<string | null, CategoryRecord[]>();
  for (const row of flat) {
    const key = row.parentId;
    const list = byParent.get(key) ?? [];
    list.push(row);
    byParent.set(key, list);
  }

  function walk(
    parentId: string | null,
    depth: number,
    path: string[],
  ): CategoryTreeNode[] {
    const children = byParent.get(parentId) ?? [];
    return children.map((node) => {
      const nextPath = [...path, node.name];
      return {
        ...node,
        depth,
        path: nextPath,
        children: walk(node.id, depth + 1, nextPath),
      };
    });
  }

  if (input.parentId) {
    return walk(input.parentId, 0, []);
  }

  return walk(null, 0, []);
}

/** Flatten tree for pickers that need searchable leaf+branch list. */
export function flattenCategoryTree(nodes: CategoryTreeNode[]): CategoryTreeNode[] {
  const out: CategoryTreeNode[] = [];
  function visit(list: CategoryTreeNode[]) {
    for (const node of list) {
      out.push(node);
      if (node.children.length) visit(node.children);
    }
  }
  visit(nodes);
  return out;
}

export async function listPopularCategories(
  discoveryType?: string | null,
) {
  return listCategories({
    discoveryType,
    popularOnly: true,
    activeOnly: true,
  });
}
