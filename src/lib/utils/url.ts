/**
 * Prepends the Vite base path to the asset URL.
 * Removes double slashes if the base path ends with a slash.
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL;
  // If path starts with /, remove it so we don't get //issues/...
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  // If base is just '/', return /path, otherwise /base/path
  return base.endsWith('/') 
    ? `${base}${cleanPath}` 
    : `${base}/${cleanPath}`;
}