import { useEffect, useState } from 'react';
import { useAppStore } from '../store/appStore';

let isDataLoaded = false;

export const useDatabaseInit = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const loadAll = useAppStore((state) => state.loadAll);

  useEffect(() => {
    const initData = async () => {
      try {
        console.log('[DB Init] Starting initialization...');
        
        await loadAll();
        
        isDataLoaded = true;
        console.log('[DB Init] Initialization complete');
        setIsInitialized(true);
      } catch (err) {
        console.error('[DB Init] Failed:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsInitialized(true);
      }
    };
    
    initData();
  }, [loadAll]);

  return { isInitialized, error };
};
