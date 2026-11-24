import { create } from 'zustand';
import type { EntityType } from '@/types/entities';

export interface CanvasTab {
  id: string;
  title: string;
}

export type ModalType = 'search' | 'quick-create' | 'settings' | null;

interface QuickCreateOptions {
  type?: 'canvas' | 'project' | 'task' | 'idea';
  canvasId?: string | null;
}

interface UIState {
  sidebarCollapsed: boolean;
  activeModal: ModalType;
  quickCreateOptions: QuickCreateOptions;
  searchQuery: string;
  selectedEntity: { type: EntityType; id: string } | null;
  inspectorOpen: boolean;

  // Multi-tab canvas management
  openTabs: CanvasTab[];
  activeTabId: string | null;
  openTab: (tab: { id: string; title: string }) => void;
  closeTab: (canvasId: string) => string | null;
  setActiveTab: (canvasId: string) => void;

  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  openModal: (modal: ModalType, options?: QuickCreateOptions) => void;
  closeModal: () => void;
  setSearchQuery: (query: string) => void;
  selectEntity: (entity: { type: EntityType; id: string } | null) => void;
  toggleInspector: () => void;
  setInspectorOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  sidebarCollapsed: false,
  activeModal: null,
  quickCreateOptions: {},
  searchQuery: '',
  selectedEntity: null,
  inspectorOpen: false,

  openTabs: [],
  activeTabId: null,

  openTab: (tab) => {
    const { openTabs } = get();
    const exists = openTabs.find((t) => t.id === tab.id);
    if (!exists) {
      set({
        openTabs: [...openTabs, tab],
        activeTabId: tab.id,
      });
    } else {
      // Update title if needed and set active
      set({
        openTabs: openTabs.map((t) => (t.id === tab.id ? { ...t, title: tab.title || t.title } : t)),
        activeTabId: tab.id,
      });
    }
  },

  closeTab: (canvasId) => {
    const { openTabs, activeTabId } = get();
    const tabIndex = openTabs.findIndex((t) => t.id === canvasId);
    if (tabIndex === -1) return activeTabId;

    const remaining = openTabs.filter((t) => t.id !== canvasId);
    let nextActiveId = activeTabId;

    if (activeTabId === canvasId) {
      if (remaining.length > 0) {
        const nextIndex = Math.min(tabIndex, remaining.length - 1);
        nextActiveId = remaining[nextIndex].id;
      } else {
        nextActiveId = null;
      }
    }

    set({
      openTabs: remaining,
      activeTabId: nextActiveId,
    });

    return nextActiveId;
  },

  setActiveTab: (canvasId) => set({ activeTabId: canvasId }),

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  openModal: (modal, options = {}) => set({ activeModal: modal, quickCreateOptions: options }),
  closeModal: () => set({ activeModal: null, quickCreateOptions: {} }),

  setSearchQuery: (query) => set({ searchQuery: query }),
  selectEntity: (entity) => set({ selectedEntity: entity, inspectorOpen: !!entity }),

  toggleInspector: () => set((state) => ({ inspectorOpen: !state.inspectorOpen })),
  setInspectorOpen: (open: boolean) => set({ inspectorOpen: open }),
}));
