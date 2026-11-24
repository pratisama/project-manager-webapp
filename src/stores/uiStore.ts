import { create } from 'zustand';
import type { EntityType } from '@/types/entities';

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

  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  openModal: (modal: ModalType, options?: QuickCreateOptions) => void;
  closeModal: () => void;
  setSearchQuery: (query: string) => void;
  selectEntity: (entity: { type: EntityType; id: string } | null) => void;
  toggleInspector: () => void;
  setInspectorOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  activeModal: null,
  quickCreateOptions: {},
  searchQuery: '',
  selectedEntity: null,
  inspectorOpen: false,

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  openModal: (modal, options = {}) => set({ activeModal: modal, quickCreateOptions: options }),
  closeModal: () => set({ activeModal: null, quickCreateOptions: {} }),

  setSearchQuery: (query) => set({ searchQuery: query }),
  selectEntity: (entity) => set({ selectedEntity: entity, inspectorOpen: !!entity }),

  toggleInspector: () => set((state) => ({ inspectorOpen: !state.inspectorOpen })),
  setInspectorOpen: (open) => set({ inspectorOpen: open }),
}));
