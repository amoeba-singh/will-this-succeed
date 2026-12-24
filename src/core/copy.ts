/**
 * Copy loader. Every user-visible string lives in src/data/copy/<scope>.json,
 * never in components. Keys are addressed as 'scope.path.to.key'.
 * A leaf is a string or an array of variants (one is picked at random by t()).
 * Use {name}-style placeholders for interpolation.
 */
export type CopyValue = string | string[] | CopyValue[] | { [key: string]: CopyValue };
export type CopyVars = Record<string, string | number>;

export interface Copy {
  /** One variant (random if several). Missing keys return a visible marker and warn once. */
  t: (path: string, vars?: CopyVars) => string;
  /** Every variant of a key. */
  all: (path: string) => string[];
  has: (path: string) => boolean;
}

interface CopyOptions {
  random?: () => number;
  onMissing?: (path: string) => void;
}

function lookup(data: Record<string, CopyValue>, path: string): string | string[] | undefined {
  let node: CopyValue | undefined = data;
  for (const part of path.split('.')) {
    if (node === undefined || typeof node === 'string') return undefined;
    if (Array.isArray(node)) {
      // A numeric part picks one entry: 'intro.rules.0' or 'events.2.when'.
      if (!/^\d+$/.test(part)) return undefined;
      node = (node as CopyValue[])[Number(part)];
      continue;
    }
    node = node[part];
  }
  if (typeof node === 'string') return node;
  if (Array.isArray(node) && node.every((v) => typeof v === 'string')) return node as string[];
  return undefined;
}

function interpolate(text: string, vars?: CopyVars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

export function createCopy(data: Record<string, CopyValue>, options: CopyOptions = {}): Copy {
  const random = options.random ?? Math.random;
  const warned = new Set<string>();
  const onMissing =
    options.onMissing ??
    ((path: string) => {
      if (import.meta.env.DEV) console.warn(`[copy] missing key "${path}"`);
    });

  const missing = (path: string): string => {
    if (!warned.has(path)) {
      warned.add(path);
      onMissing(path);
    }
    return `⟦${path}⟧`;
  };

  return {
    t(path, vars) {
      const value = lookup(data, path);
      if (value === undefined) return missing(path);
      const chosen =
        typeof value === 'string' ? value : (value[Math.floor(random() * value.length)] ?? '');
      return interpolate(chosen, vars);
    },
    all(path) {
      const value = lookup(data, path);
      if (value === undefined) {
        missing(path);
        return [];
      }
      return typeof value === 'string' ? [value] : [...value];
    },
    has(path) {
      return lookup(data, path) !== undefined;
    },
  };
}

/** Build the scope map from import.meta.glob keys like '../data/copy/journey.json'. */
export function scopesFromModules(modules: Record<string, unknown>): Record<string, CopyValue> {
  const scopes: Record<string, CopyValue> = {};
  for (const [path, value] of Object.entries(modules)) {
    const scope = path
      .split('/')
      .pop()
      ?.replace(/\.json$/, '');
    if (scope) scopes[scope] = value as CopyValue;
  }
  return scopes;
}

const modules = import.meta.glob<unknown>('../data/copy/*.json', {
  eager: true,
  import: 'default',
});

export const copy: Copy = createCopy(scopesFromModules(modules));
export const t = copy.t;
