/** Browser-backed demo adapter. Replace this module with Supabase queries for a connected deployment. */
export const demoRepository = {
  read<T>(key: string, fallback: T): T {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
    } catch {
      return fallback;
    }
  },
  write(key: string, value: unknown) {
    localStorage.setItem(`lcc-${key}`, JSON.stringify(value));
  },
  clear(key: string) {
    localStorage.removeItem(key);
  },
};
