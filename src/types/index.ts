export * from './entities';

export interface BreadcrumbItem {
  id: string;
  title: string;
  path: string;
  icon?: string;
}

export type ThemeMode = 'dark' | 'light' | 'system';
