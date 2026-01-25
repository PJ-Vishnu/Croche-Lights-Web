'use client';
import { useDoc } from '@/firebase/firestore/use-doc';
import type { Setting } from '@/lib/types';

export function useSettings() {
    const { data: settings, loading, error } = useDoc<Setting>('settings/contact');
    return { settings, loading, error };
}
