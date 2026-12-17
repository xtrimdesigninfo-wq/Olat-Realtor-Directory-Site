import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { useProperties } from '../hooks/use-data';
import {
  MAX_COMPARE_PROPERTIES,
  resolveComparedProperties,
  toggleCompareId,
} from '../lib/compare-properties';
import type { Property } from '../types/database';

const STORAGE_KEY = 'olat_compare_property_ids_v1';

interface CompareContextValue {
  selectedIds: string[];
  comparedProperties: Property[];
  isSelected: (propertyId: string) => boolean;
  toggleProperty: (property: Property) => void;
  removeProperty: (propertyId: string) => void;
  clearAll: () => void;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

function loadStoredIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string').slice(0, MAX_COMPARE_PROPERTIES);
  } catch {
    return [];
  }
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [selectedIds, setSelectedIds] = useState<string[]>(loadStoredIds);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: allProperties } = useProperties(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(selectedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedIds]);

  const comparedProperties = useMemo(
    () => resolveComparedProperties(selectedIds, allProperties || []),
    [selectedIds, allProperties]
  );

  // Clean up modal if fewer than 1 property remains
  useEffect(() => {
    if (isModalOpen && comparedProperties.length === 0) {
      setIsModalOpen(false);
    }
  }, [isModalOpen, comparedProperties.length]);

  const isSelected = (propertyId: string) => selectedIds.includes(propertyId);

  const toggleProperty = (property: Property) => {
    const result = toggleCompareId(selectedIds, property.id, MAX_COMPARE_PROPERTIES);
    if (result.status === 'limit_reached') {
      toast.info(`You can compare up to ${MAX_COMPARE_PROPERTIES} properties at once. Remove one to add another.`);
      return;
    }
    setSelectedIds(result.ids);
    if (result.status === 'added') {
      if (result.ids.length >= 2) {
        toast.success(
          `Added ${property.reference_code} (${result.ids.length}/${MAX_COMPARE_PROPERTIES})`,
          {
            action: {
              label: 'Compare Now',
              onClick: () => setIsModalOpen(true),
            },
          }
        );
      } else {
        toast.success(`Added ${property.reference_code} to compare (select 1 more to compare side-by-side).`);
      }
    }
  };

  const removeProperty = (propertyId: string) => {
    setSelectedIds((prev) => prev.filter((id) => id !== propertyId));
  };

  const clearAll = () => {
    setSelectedIds([]);
    setIsModalOpen(false);
  };

  const openModal = () => {
    if (comparedProperties.length < 2) {
      toast.info('Select at least 2 properties to compare side-by-side.');
      return;
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  return (
    <CompareContext.Provider
      value={{
        selectedIds,
        comparedProperties,
        isSelected,
        toggleProperty,
        removeProperty,
        clearAll,
        isModalOpen,
        openModal,
        closeModal,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used inside CompareProvider');
  }
  return ctx;
}
