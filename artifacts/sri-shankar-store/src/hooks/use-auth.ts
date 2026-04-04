import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

const AUTH_TOKEN_KEY = 'sri_shankar_auth_token';

export function useAuthToken() {
  const [token, setTokenState] = useState<string | null>(() => {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  });
  const queryClient = useQueryClient();

  const setToken = useCallback((newToken: string | null) => {
    if (newToken) {
      localStorage.setItem(AUTH_TOKEN_KEY, newToken);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
    setTokenState(newToken);
    queryClient.clear(); // Clear all queries on auth change
  }, [queryClient]);

  // Sync token with local storage on mount (in case it changes in another tab)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === AUTH_TOKEN_KEY) {
        setTokenState(e.newValue);
        queryClient.clear();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [queryClient]);

  return { token, setToken };
}

// Interceptor to add auth token
export function getAuthHeaders() {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}
