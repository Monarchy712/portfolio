import { ContentStatus, EntityType, Prisma } from "@prisma/client";

export type { ContentStatus, EntityType };

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type PublishableEntity = {
  id: string;
  status: ContentStatus;
  version: number;
  publishedAt: Date | null;
};

export type RelationInput = {
  relationType: string;
  targetType: EntityType;
  targetId: string;
};

export type TagInput = {
  name: string;
};

export type SearchResultItem = {
  id: string;
  entityType: EntityType;
  entityId: string;
  title: string;
  subtitle: string | null;
  description: string;
  slug: string | null;
  url: string;
  score: number;
};

export type JsonValue = Prisma.JsonValue;

export type ContentListFilters = {
  status?: ContentStatus;
  search?: string;
  page?: number;
  pageSize?: number;
  includeDeleted?: boolean;
};
