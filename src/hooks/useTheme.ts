import { useEffect } from 'react';
import { useFilterStore } from '@/store/filterStore';

export function useTheme() {
  const isDarkMode = useFilterStore((s) => s.isDarkMode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  return isDarkMode;
}
