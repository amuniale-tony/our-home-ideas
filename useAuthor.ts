import { useState, useEffect } from 'react';

export function useAuthor() {
  const [author, setAuthorState] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('ohi_author');
    if (stored) {
      setAuthorState(stored);
    }
    setIsLoaded(true);
  }, []);

  const setAuthor = (name: string) => {
    localStorage.setItem('ohi_author', name.trim());
    setAuthorState(name.trim());
  };

  return { author, setAuthor, isLoaded };
}
