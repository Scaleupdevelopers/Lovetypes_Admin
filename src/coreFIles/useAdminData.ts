import { useCallback, useEffect, useState } from "react";

export function useAdminData<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ data?: T; error?: Error }>({});
  const reload = useCallback(() => {
    setResult({});
    setVersion(current => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setResult({});
    load(signal).then(
      data => { if (!signal.aborted) setResult({ data }); },
      error => { if (!signal.aborted) setResult({ error }); },
    );
    return () => controller.abort();
  }, [load, version]);

  return { ...result, reload };
}
