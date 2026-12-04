'use client';

import { useSettingsData } from '@/hooks/use-api';

export function useSettings() {
  const { data: settings, loading, error } = useSettingsData();
  return { settings, loading, error };
}
