import { useCallback, useEffect, useState } from 'react';

export type Theme = 'dark' | 'light';

/** Reads system preference on first load if no stored preference exists. */
function getInitialTheme(): Theme {
    if (typeof window === 'undefined') return 'dark';
    try {
        const stored = window.localStorage.getItem('theme');
        if (stored === 'dark' || stored === 'light') return stored;
    } catch {
        // The site still works when the browser blocks storage.
    }
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/**
 * Manages dark / light theme.
 * - Persists choice to localStorage
 * - Writes `data-theme` attribute on <html>
 * - Exposes `theme` string and `toggle()` callback
 */
export function useTheme() {
    const [theme, setTheme] = useState<Theme>(getInitialTheme);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        try {
            window.localStorage.setItem('theme', theme);
        } catch {
            // Keep the active theme for this page even if it cannot be persisted.
        }
    }, [theme]);

    const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

    return { theme, toggle } as const;
}
