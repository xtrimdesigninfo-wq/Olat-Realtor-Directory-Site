import type { Property } from '../types/database';

export const MAX_COMPARE_PROPERTIES = 3;

export type ToggleCompareStatus = 'added' | 'removed' | 'limit_reached';

export function toggleCompareId(
  currentIds: string[],
  propertyId: string,
  max = MAX_COMPARE_PROPERTIES
): { ids: string[]; status: ToggleCompareStatus } {
  if (currentIds.includes(propertyId)) {
    return {
      ids: currentIds.filter((id) => id !== propertyId),
      status: 'removed',
    };
  }

  if (currentIds.length >= max) {
    return {
      ids: currentIds,
      status: 'limit_reached',
    };
  }

  return {
    ids: [...currentIds, propertyId],
    status: 'added',
  };
}

export function resolveComparedProperties(
  selectedIds: string[],
  properties: Property[]
): Property[] {
  const byId = new Map(properties.map((p) => [p.id, p]));
  return selectedIds
    .map((id) => byId.get(id))
    .filter((p): p is Property => Boolean(p));
}
