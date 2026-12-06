import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { api, errorMessage } from './api';

export function useRecord<T>(path: string | null) {
  const [record, setRecord] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useFocusEffect(useCallback(() => {
    if (!path) return;
    const controller = new AbortController();
    setError(null);
    api<T>(path, 'GET', undefined, controller.signal)
      .then(data => { if (!controller.signal.aborted) setRecord(data); })
      .catch(err => { if (!controller.signal.aborted) setError(errorMessage(err)); });
    return () => controller.abort();
  }, [path, attempt]));
  return { record, setRecord, error, retry: () => setAttempt(value => value + 1) };
}
