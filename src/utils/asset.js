// Files in /public are served from Vite's base URL, which is './' for this site
// so the build also works from a sub-folder.
export function asset(path) {
  return import.meta.env.BASE_URL + path;
}
