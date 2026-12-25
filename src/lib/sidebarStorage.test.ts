import { afterEach, describe, expect, it } from "vitest";
import {
  applySidebarPreference,
  loadSidebarPreference,
  parseSidebarPreference,
  saveSidebarPreference,
} from "./sidebarStorage";

function installMemoryStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  const memory = {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
  Object.defineProperty(globalThis, "localStorage", { value: memory, configurable: true });
  return store;
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "localStorage");
  Reflect.deleteProperty(globalThis, "document");
});

describe("sidebar preference", () => {
  it("treats missing or unknown values as expanded", () => {
    expect(parseSidebarPreference(null)).toBe("expanded");
    expect(parseSidebarPreference("")).toBe("expanded");
    expect(parseSidebarPreference("wide")).toBe("expanded");
    expect(parseSidebarPreference("collapsed")).toBe("collapsed");
  });

  it("defaults to expanded when nothing is stored", () => {
    installMemoryStorage();
    expect(loadSidebarPreference()).toBe("expanded");
  });

  it("persists collapsed and expanded choices across reloads", () => {
    const store = installMemoryStorage();
    saveSidebarPreference("collapsed");
    expect(store.get("gonkforge.sidebarCollapsed")).toBe("collapsed");
    expect(loadSidebarPreference()).toBe("collapsed");

    saveSidebarPreference("expanded");
    expect(store.get("gonkforge.sidebarCollapsed")).toBe("expanded");
    expect(loadSidebarPreference()).toBe("expanded");
  });

  it("falls back to expanded when storage throws", () => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem() {
          throw new Error("blocked");
        },
        setItem() {
          throw new Error("blocked");
        },
      },
    });
    expect(loadSidebarPreference()).toBe("expanded");
    expect(() => saveSidebarPreference("collapsed")).not.toThrow();
  });

  it("writes the collapsed dataset used by the layout", () => {
    const dataset: { sidebar?: string } = {};
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { documentElement: { dataset } },
    });

    applySidebarPreference("collapsed");
    expect(dataset.sidebar).toBe("collapsed");
    applySidebarPreference("expanded");
    expect(dataset.sidebar).toBeUndefined();

    Reflect.deleteProperty(globalThis, "document");
  });
});
