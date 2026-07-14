import { useState, useEffect, useCallback } from 'react';

export function useFetch(fetchFn, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { immediate = true, params = {} } = options;

  const execute = useCallback(async (overrideParams = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchFn({ ...params, ...overrideParams });
      if (response.success) {
        setData(response.data);
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError({ message: err.message || 'An unexpected error occurred' });
    } finally {
      setLoading(false);
    }
  }, [fetchFn, params]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { data, loading, error, refetch: execute };
}
