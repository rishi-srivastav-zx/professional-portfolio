import {createContext, useCallback, useContext, useEffect, useState, type ReactNode} from 'react';

export type AppRoute = '/' | '/buy-me-a-coffee';

interface RouterContextValue {
  pathname: string;
  navigate: (to: string, options?: {replace?: boolean}) => void;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  navigate: () => {},
});

function normalizePath(path: string): string {
  const [clean] = path.split('#');
  const withoutTrailing = clean.replace(/\/+$/, '');
  return withoutTrailing === '' ? '/' : withoutTrailing;
}

export function RouterProvider({children}: {children: ReactNode}) {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window === 'undefined' ? '/' : normalizePath(window.location.pathname),
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, options?: {replace?: boolean}) => {
    if (typeof window === 'undefined') return;

    const [rawPath, hash] = to.split('#');
    const targetPath = rawPath ? normalizePath(rawPath) : normalizePath(window.location.pathname);
    const fullUrl = hash ? `${targetPath}#${hash}` : targetPath;
    const currentPath = normalizePath(window.location.pathname);

    if (targetPath !== currentPath || hash) {
      if (options?.replace) {
        window.history.replaceState({}, '', fullUrl);
      } else {
        window.history.pushState({}, '', fullUrl);
      }
      setPathname(targetPath);
    }

    if (hash) {
      // Wait a frame when switching routes so target element is mounted
      window.requestAnimationFrame(() => {
        const el = document.getElementById(hash);
        if (el) {
          const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          el.scrollIntoView({behavior: prefersReduced ? 'auto' : 'smooth', block: 'start'});
        }
      });
    } else {
      window.scrollTo({top: 0, behavior: 'auto'});
    }
  }, []);

  return (
    <RouterContext.Provider value={{pathname, navigate}}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}

interface SeoMetadata {
  title: string;
  description: string;
  robots?: string;
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Updates document title, meta description, canonical URL, Open Graph, Twitter cards,
 * and robots indexing policy for the active route.
 */
export function useSeo({title, description, robots = 'index, follow'}: SeoMetadata) {
  useEffect(() => {
    document.title = title;
    const canonicalUrl = `${window.location.origin}${normalizePath(window.location.pathname)}`;

    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[name="robots"]', 'name', 'robots', robots);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description, robots]);
}
