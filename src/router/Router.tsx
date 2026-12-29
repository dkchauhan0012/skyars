import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  PAGE_METADATA,
  getPageMetadataForHostname,
  type AppRoutePath,
  type PageMetaConfig,
} from '../content/site';
import { buildRouteStructuredData } from '../seo/structuredData';

export type ResolvedRouteKey = AppRoutePath | '/404';

export interface RouteState {
  pathname: string;
  search: string;
  hash: string;
  routeKey: ResolvedRouteKey;
  meta: PageMetaConfig;
}

export interface NavigateOptions {
  replace?: boolean;
  preserveScroll?: boolean;
}

export interface RouterContextValue extends RouteState {
  navigate: (to: string, options?: NavigateOptions) => void;
}

const KNOWN_ROUTES: readonly AppRoutePath[] = [
  '/',
  '/services',
  '/about',
  '/careers',
  '/contact',
  '/privacy',
  '/software-company-in-bhavnagar',
];

const LEGACY_HASH_TO_ROUTE: Record<string, { pathname: AppRoutePath; hash: string }> = {
  '#services': { pathname: '/services', hash: '' },
  '#about': { pathname: '/about', hash: '' },
  '#process': { pathname: '/about', hash: '#process' },
  '#careers': { pathname: '/careers', hash: '' },
  '#contact': { pathname: '/contact', hash: '' },
  '#privacy': { pathname: '/privacy', hash: '' },
  '#bhavnagar': { pathname: '/software-company-in-bhavnagar', hash: '' },
};

/**
 * Pure route resolver testable in Node unit tests and browser runtime.
 * Normalizes trailing slashes, handles legacy single-page hash anchors,
 * and maps unknown paths to `/404`.
 */
export function resolveRouteLocation(
  rawPathname: string,
  rawSearch = '',
  rawHash = ''
): {
  pathname: string;
  search: string;
  hash: string;
  routeKey: ResolvedRouteKey;
  redirectTo: string | null;
  meta: PageMetaConfig;
} {
  const cleanPath =
    rawPathname.length > 1 && rawPathname.endsWith('/')
      ? rawPathname.replace(/\/+$/, '')
      : rawPathname || '/';

  // Legacy `/process` route maps cleanly to `/about#process`
  if (cleanPath === '/process') {
    const meta = PAGE_METADATA['/about'];
    return {
      pathname: '/about',
      search: rawSearch,
      hash: rawHash || '#process',
      routeKey: '/about',
      redirectTo: `/about${rawSearch}${rawHash || '#process'}`,
      meta,
    };
  }

  // Legacy root hash links (`/#services`, `/#contact`, etc.) map to dedicated pages
  if (cleanPath === '/' && rawHash && rawHash in LEGACY_HASH_TO_ROUTE) {
    const mapped = LEGACY_HASH_TO_ROUTE[rawHash];
    const meta = PAGE_METADATA[mapped.pathname];
    return {
      pathname: mapped.pathname,
      search: rawSearch,
      hash: mapped.hash,
      routeKey: mapped.pathname,
      redirectTo: `${mapped.pathname}${rawSearch}${mapped.hash}`,
      meta,
    };
  }

  if ((KNOWN_ROUTES as readonly string[]).includes(cleanPath)) {
    const routeKey = cleanPath as AppRoutePath;
    return {
      pathname: routeKey,
      search: rawSearch,
      hash: rawHash,
      routeKey,
      redirectTo: cleanPath !== rawPathname ? `${routeKey}${rawSearch}${rawHash}` : null,
      meta: PAGE_METADATA[routeKey],
    };
  }

  return {
    pathname: cleanPath,
    search: rawSearch,
    hash: rawHash,
    routeKey: '/404',
    redirectTo: null,
    meta: PAGE_METADATA['/404'],
  };
}

export function applyDocumentMetadata(meta: PageMetaConfig, routeKey: ResolvedRouteKey = meta.path): void {
  if (typeof document === 'undefined') return;

  const routeMeta = getPageMetadataForHostname(
    meta,
    typeof window === 'undefined' ? undefined : window.location.hostname
  );

  document.title = routeMeta.title;

  const setMetaContent = (selector: string, attrName: 'name' | 'property', attrValue: string, content: string) => {
    let el = document.head.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, attrValue);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMetaContent('meta[name="description"]', 'name', 'description', routeMeta.description);
  setMetaContent('meta[property="og:title"]', 'property', 'og:title', routeMeta.title);
  setMetaContent('meta[property="og:description"]', 'property', 'og:description', routeMeta.description);
  setMetaContent('meta[name="twitter:title"]', 'name', 'twitter:title', routeMeta.title);
  setMetaContent('meta[name="twitter:description"]', 'name', 'twitter:description', routeMeta.description);
  setMetaContent('meta[name="robots"]', 'name', 'robots', routeMeta.robots ?? 'index, follow');

  let canonicalEl = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const ogUrlEl = document.head.querySelector<HTMLMetaElement>('meta[property="og:url"]');

  if (routeKey === '/404' || !routeMeta.canonicalUrl) {
    canonicalEl?.remove();
    ogUrlEl?.remove();
  } else {
    setMetaContent('meta[property="og:url"]', 'property', 'og:url', routeMeta.canonicalUrl);
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', routeMeta.canonicalUrl);
  }

  let jsonLdEl = document.head.querySelector<HTMLScriptElement>(
    'script#skyars-jsonld, script[type="application/ld+json"]'
  );
  if (!jsonLdEl) {
    jsonLdEl = document.createElement('script');
    jsonLdEl.id = 'skyars-jsonld';
    jsonLdEl.type = 'application/ld+json';
    document.head.appendChild(jsonLdEl);
  }
  jsonLdEl.textContent = JSON.stringify(buildRouteStructuredData(routeKey, routeMeta));
}

const RouterContext = createContext<RouterContextValue | null>(null);

export interface InitialRouterUrl {
  pathname: string;
  search?: string;
  hash?: string;
}

function readInitialLocation(initialUrl?: InitialRouterUrl): RouteState {
  if (initialUrl) {
    const resolved = resolveRouteLocation(
      initialUrl.pathname,
      initialUrl.search ?? '',
      initialUrl.hash ?? ''
    );
    return {
      pathname: resolved.pathname,
      search: resolved.search,
      hash: resolved.hash,
      routeKey: resolved.routeKey,
      meta: resolved.meta,
    };
  }

  if (typeof window === 'undefined') {
    return {
      pathname: '/',
      search: '',
      hash: '',
      routeKey: '/',
      meta: PAGE_METADATA['/'],
    };
  }

  const resolved = resolveRouteLocation(
    window.location.pathname,
    window.location.search,
    window.location.hash
  );

  if (resolved.redirectTo && typeof window.history?.replaceState === 'function') {
    window.history.replaceState(null, '', resolved.redirectTo);
  }

  return {
    pathname: resolved.pathname,
    search: resolved.search,
    hash: resolved.hash,
    routeKey: resolved.routeKey,
    meta: resolved.meta,
  };
}

export const RouterProvider: React.FC<{
  children: React.ReactNode;
  initialUrl?: InitialRouterUrl;
}> = ({ children, initialUrl }) => {
  const [state, setState] = useState<RouteState>(() => readInitialLocation(initialUrl));

  const scrollToHashOrTop = useCallback((hash: string, preserveScroll?: boolean) => {
    if (typeof window === 'undefined' || preserveScroll) return;

    if (hash && hash.length > 1) {
      const targetId = decodeURIComponent(hash.slice(1));
      const scrollTarget = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
          return true;
        }
        return false;
      };
      if (!scrollTarget()) {
        window.requestAnimationFrame(() => {
          scrollTarget();
        });
      }
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  // Sync metadata and JSON-LD on initial load and every route change
  useEffect(() => {
    applyDocumentMetadata(state.meta, state.routeKey);
  }, [state.meta, state.routeKey]);

  // Handle initial hash scroll if loaded with #process etc.
  useEffect(() => {
    if (state.hash) {
      scrollToHashOrTop(state.hash);
    }
  }, [scrollToHashOrTop, state.hash]);

  useEffect(() => {
    const handlePopState = () => {
      const next = readInitialLocation();
      setState(next);
      if (next.hash) {
        scrollToHashOrTop(next.hash);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [scrollToHashOrTop]);

  const navigate = useCallback(
    (to: string, options?: NavigateOptions) => {
      if (typeof window === 'undefined') return;

      // Same-page in-document anchor (e.g. `#main-content` or `#process`)
      if (to.startsWith('#') && !(to in LEGACY_HASH_TO_ROUTE)) {
        if (window.location.hash !== to) {
          window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${to}`);
        }
        setState((prev) => ({ ...prev, hash: to }));
        scrollToHashOrTop(to, options?.preserveScroll);
        return;
      }

      const parsed = new URL(to, window.location.origin);
      const resolved = resolveRouteLocation(parsed.pathname, parsed.search, parsed.hash);
      const finalUrl = `${resolved.pathname}${resolved.search}${resolved.hash}`;
      const currentFullUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

      if (finalUrl !== currentFullUrl) {
        if (options?.replace) {
          window.history.replaceState(null, '', finalUrl);
        } else {
          window.history.pushState(null, '', finalUrl);
        }
      }

      setState({
        pathname: resolved.pathname,
        search: resolved.search,
        hash: resolved.hash,
        routeKey: resolved.routeKey,
        meta: resolved.meta,
      });

      scrollToHashOrTop(resolved.hash, options?.preserveScroll);
    },
    [scrollToHashOrTop]
  );

  const contextValue = useMemo<RouterContextValue>(
    () => ({
      ...state,
      navigate,
    }),
    [state, navigate]
  );

  return <RouterContext.Provider value={contextValue}>{children}</RouterContext.Provider>;
};

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    return {
      pathname: '/',
      search: '',
      hash: '',
      routeKey: '/',
      meta: PAGE_METADATA['/'],
      navigate: (to: string) => {
        if (typeof window !== 'undefined') {
          window.location.assign(to);
        }
      },
    };
  }
  return ctx;
}

export function isInternalRouteHref(href: string): boolean {
  if (!href) return false;
  if (
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('http://') ||
    href.startsWith('https://')
  ) {
    return false;
  }
  return href.startsWith('/') || href.startsWith('#');
}

export interface RouteLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

export const RouteLink: React.FC<RouteLinkProps> = ({ href, onClick, children, ...rest }) => {
  const { navigate } = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;

    // Allow modified clicks (new tab / window) and external links to behave natively
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      rest.target === '_blank' ||
      !isInternalRouteHref(href)
    ) {
      return;
    }

    event.preventDefault();
    navigate(href);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};
