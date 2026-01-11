const save = (key: string, value: string) => {
  localStorage.setItem(key, value);
};

const load = (key: string): string | null => {
  return localStorage.getItem(key);
};

const saveJSON = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const loadJSON = <T = unknown>(key: string): T | null => {
  const item = localStorage.getItem(key);
  if (!item) return null;
  try {
    return JSON.parse(item) as T;
  } catch (e) {
    console.warn(`Error parsing JSON for key "${key}":`, e);
    return null;
  }
};

const update = (key: string, updater: (oldValue: string | null) => string) => {
  const current = localStorage.getItem(key);
  const updated = updater(current);
  localStorage.setItem(key, updated);
};

const updateJSON = <T = unknown>(
  key: string,
  updater: (oldValue: T | null) => T
) => {
  const currentStr = localStorage.getItem(key);
  let currentValue: T | null = null;
  if (currentStr) {
    try {
      currentValue = JSON.parse(currentStr);
    } catch (e) {
      console.warn(`Error parsing JSON for key "${key}":`, e);
    }
  }
  const newValue = updater(currentValue);
  localStorage.setItem(key, JSON.stringify(newValue));
};

const remove = (key: string) => {
  localStorage.removeItem(key);
};

const clear = () => {
  localStorage.clear();
};

const exists = (key: string): boolean => {
  return localStorage.getItem(key) !== null;
};

const keys = (): string[] => {
  return Object.keys(localStorage);
};

const saveWithExpiry = (key: string, value: unknown, ttl: number) => {
  const now = Date.now();
  const item = {
    value,
    expiry: now + ttl,
  };
  localStorage.setItem(key, JSON.stringify(item));
};

const loadWithExpiry = <T = unknown>(key: string): T | null => {
  const itemStr = localStorage.getItem(key);
  if (!itemStr) return null;

  try {
    const item = JSON.parse(itemStr);
    if (item.expiry && Date.now() > item.expiry) {
      localStorage.removeItem(key);
      return null;
    }
    return item.value as T;
  } catch (e) {
    console.warn(`Error parsing expirable item for key "${key}":`, e);
    return null;
  }
};

export {
  save,
  load,
  saveJSON,
  loadJSON,
  update,
  updateJSON,
  remove,
  clear,
  exists,
  keys,
  saveWithExpiry,
  loadWithExpiry,
};
