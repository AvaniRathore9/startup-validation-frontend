import { api } from "../api/client.js";
import { SEEDED_TRANSLATIONS, getLanguageMeta, normalizeLanguageCode } from "./languages.js";

const STORAGE_PREFIX = "fc_i18n_v2_";
const MAX_LOCAL_CACHE_ENTRIES = 1500;
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG", "MATH"]);
const EXACT_NO_TRANSLATE = new Set([
  "FirstCheck",
  "FirstCheck.",
  "FirstCheck Admin",
  "TiDB Cloud",
  "OSM",
  "OpenStreetMap",
  "HTTP",
  "PDF",
  "JSON",
  "CSV",
  "GPS",
  "PIN",
]);

function splitWhitespace(text) {
  const match = String(text).match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!match) return { lead: "", core: String(text), trail: "" };
  return { lead: match[1], core: match[2], trail: match[3] };
}

export function isTranslatableCore(core) {
  if (!core || core.length < 2 || core.length > 1400) return false;
  if (EXACT_NO_TRANSLATE.has(core)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(core)) return false;
  if (/^(https?:\/\/|\/api\/|data:)/i.test(core)) return false;
  if (/^[\d\s₹$€£%.,:/+\-()[\]{}•·✦←→↑↓#&|"'!?*]+$/.test(core)) return false;
  if (/^\d+(?:\.\d+)?\s*(?:ms|s|km|m|mb|kb|gb|hr|hrs|px)$/i.test(core)) return false;
  if (!/[a-zA-Z]/.test(core)) return false;
  return true;
}

function shouldSkipElement(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.closest?.('[data-no-translate="true"]')) return true;
  return false;
}

class DomTranslatorEngine {
  constructor() {
    this.lang = "en";
    this.cacheByLang = new Map();
    this.textMeta = new WeakMap();
    this.attrMeta = new WeakMap();
    this.pendingStrings = new Set();
    this.inFlightStrings = new Set();
    this.failedAtByLang = new Map();
    this.flushTimer = null;
    this.observer = null;
    this.isWritingDom = false;
    this.listeners = new Set();
    this.titleSource = typeof document !== "undefined" ? document.title : "";
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyStatus(translating) {
    this.listeners.forEach((fn) => {
      try {
        fn({ lang: this.lang, isTranslating: translating });
      } catch {
        // ignore listener failure
      }
    });
  }

  getLangCache(lang) {
    let map = this.cacheByLang.get(lang);
    if (map) return map;

    map = new Map();
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + lang);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          Object.entries(parsed).forEach(([k, v]) => {
            if (typeof v === "string" && v.trim()) {
              map.set(k, v);
            }
          });
        }
      }
    } catch {
      // ignore corrupted storage
    }
    const seeded = SEEDED_TRANSLATIONS[lang];
    if (seeded) {
      Object.entries(seeded).forEach(([k, v]) => map.set(k, v));
    }
    this.cacheByLang.set(lang, map);
    return map;
  }

  persistLangCache(lang) {
    const map = this.cacheByLang.get(lang);
    if (!map) return;
    try {
      const obj = {};
      let count = 0;
      for (const [k, v] of map.entries()) {
        obj[k] = v;
        count++;
        if (count >= MAX_LOCAL_CACHE_ENTRIES) break;
      }
      localStorage.setItem(STORAGE_PREFIX + lang, JSON.stringify(obj));
    } catch {
      // ignore quota errors
    }
  }

  translateSync(text) {
    const { lead, core, trail } = splitWhitespace(text);
    if (this.lang === "en" || !isTranslatableCore(core)) {
      return String(text);
    }
    const cache = this.getLangCache(this.lang);
    const hit = cache.get(core);
    return hit ? lead + hit + trail : String(text);
  }

  setLanguage(nextLang) {
    const normalized = normalizeLanguageCode(nextLang);
    const changed = this.lang !== normalized;
    this.lang = normalized;

    if (typeof document !== "undefined") {
      const meta = getLanguageMeta(normalized);
      document.documentElement.lang = normalized;
      document.documentElement.dir = meta.dir;
    }

    if (changed) {
      this.pendingStrings.clear();
      if (this.flushTimer) {
        clearTimeout(this.flushTimer);
        this.flushTimer = null;
      }
    }

    this.applySubtree(typeof document !== "undefined" ? document.body : null);
    this.applyDocumentTitle();
    this.scheduleFlush();
  }

  start() {
    if (typeof document === "undefined" || this.observer) return;

    this.observer = new MutationObserver((mutations) => {
      if (this.isWritingDom) return;
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          this.processTextNode(mutation.target);
        } else if (mutation.type === "attributes") {
          this.processElementAttributes(mutation.target);
        } else if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              this.processTextNode(node);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
              this.applySubtree(node);
            }
          });
        }
      }
      this.scheduleFlush();
    });

    this.observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label"],
    });

    this.applySubtree(document.body);
    this.applyDocumentTitle();
    this.scheduleFlush();
  }

  stop() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
  }

  runWithoutObserving(fn) {
    this.isWritingDom = true;
    try {
      fn();
    } finally {
      this.isWritingDom = false;
    }
  }

  applyDocumentTitle() {
    if (typeof document === "undefined") return;
    if (!this.titleSource) {
      this.titleSource = document.title || "Firstcheck | Startup Validation Platform";
    }
    if (this.lang === "en") {
      document.title = this.titleSource;
      return;
    }
    const cache = this.getLangCache(this.lang);
    const hit = cache.get(this.titleSource);
    if (hit) {
      document.title = hit;
    } else {
      this.queueText(this.titleSource);
    }
  }

  applySubtree(root) {
    if (!root || typeof document === "undefined") return;
    if (root.nodeType === Node.ELEMENT_NODE) {
      if (shouldSkipElement(root)) return;
      this.processElementAttributes(root);
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            return shouldSkipElement(node)
              ? NodeFilter.FILTER_REJECT
              : NodeFilter.FILTER_ACCEPT;
          }
          const parent = node.parentElement;
          return shouldSkipElement(parent)
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    let current = walker.nextNode();
    while (current) {
      if (current.nodeType === Node.TEXT_NODE) {
        this.processTextNode(current);
      } else if (current.nodeType === Node.ELEMENT_NODE) {
        this.processElementAttributes(current);
      }
      current = walker.nextNode();
    }
  }

  processTextNode(node) {
    if (!node || node.nodeType !== Node.TEXT_NODE) return;
    const parent = node.parentElement;
    if (!parent || shouldSkipElement(parent)) return;

    const raw = node.nodeValue ?? "";
    const meta = this.textMeta.get(node);

    if (this.lang === "en") {
      if (meta && meta.appliedFull !== null && raw === meta.appliedFull) {
        this.runWithoutObserving(() => {
          node.nodeValue = meta.sourceRaw;
        });
        meta.appliedFull = null;
      }
      return;
    }

    // Determine authoritative English source text
    let entry = meta;
    if (!entry || raw !== entry.appliedFull) {
      const { lead, core, trail } = splitWhitespace(raw);
      if (!isTranslatableCore(core)) {
        if (entry) {
          this.textMeta.delete(node);
        }
        return;
      }
      entry = {
        sourceRaw: raw,
        lead,
        core,
        trail,
        appliedFull: null,
      };
      this.textMeta.set(node, entry);
    }

    const cache = this.getLangCache(this.lang);
    const translated = cache.get(entry.core);

    if (translated) {
      const nextFull = entry.lead + translated + entry.trail;
      if (raw !== nextFull) {
        this.runWithoutObserving(() => {
          node.nodeValue = nextFull;
        });
      }
      entry.appliedFull = nextFull;
    } else {
      // If switching from another non-English language while waiting for new target lang, restore English cleanly first
      if (entry.appliedFull !== null && raw === entry.appliedFull) {
        this.runWithoutObserving(() => {
          node.nodeValue = entry.sourceRaw;
        });
        entry.appliedFull = null;
      }
      this.queueText(entry.core);
    }
  }

  processElementAttributes(el) {
    if (!el || shouldSkipElement(el)) return;

    let attrEntry = this.attrMeta.get(el);
    if (!attrEntry) {
      attrEntry = {};
      this.attrMeta.set(el, attrEntry);
    }

    const attrs = ["placeholder", "title", "aria-label"];
    for (const attr of attrs) {
      if (!el.hasAttribute(attr)) continue;
      const currentVal = el.getAttribute(attr) || "";
      const record = attrEntry[attr];

      if (this.lang === "en") {
        if (record && record.applied !== null && currentVal === record.applied) {
          this.runWithoutObserving(() => {
            el.setAttribute(attr, record.sourceRaw);
          });
          record.applied = null;
        }
        continue;
      }

      let activeRecord = record;
      if (!activeRecord || currentVal !== activeRecord.applied) {
        const { lead, core, trail } = splitWhitespace(currentVal);
        if (!isTranslatableCore(core)) {
          delete attrEntry[attr];
          continue;
        }
        activeRecord = {
          sourceRaw: currentVal,
          lead,
          core,
          trail,
          applied: null,
        };
        attrEntry[attr] = activeRecord;
      }

      const cache = this.getLangCache(this.lang);
      const translated = cache.get(activeRecord.core);
      if (translated) {
        const nextVal = activeRecord.lead + translated + activeRecord.trail;
        if (currentVal !== nextVal) {
          this.runWithoutObserving(() => {
            el.setAttribute(attr, nextVal);
          });
        }
        activeRecord.applied = nextVal;
      } else {
        if (activeRecord.applied !== null && currentVal === activeRecord.applied) {
          this.runWithoutObserving(() => {
            el.setAttribute(attr, activeRecord.sourceRaw);
          });
          activeRecord.applied = null;
        }
        this.queueText(activeRecord.core);
      }
    }
  }

  queueText(core) {
    if (this.lang === "en" || !core) return;
    const cache = this.getLangCache(this.lang);
    if (cache.has(core)) return;
    if (this.inFlightStrings.has(`${this.lang}:${core}`)) return;

    const failedMap = this.failedAtByLang.get(this.lang);
    if (failedMap) {
      const failedAt = failedMap.get(core);
      if (failedAt && Date.now() - failedAt < 3_000) {
        return;
      }
    }
    this.pendingStrings.add(core);
  }

  scheduleFlush() {
    if (this.lang === "en" || this.pendingStrings.size === 0) return;
    if (this.flushTimer) return;

    this.flushTimer = setTimeout(() => {
      this.flushTimer = null;
      this.flushPendingQueue();
    }, 30);
  }

  async flushPendingQueue() {
    if (this.lang === "en" || this.pendingStrings.size === 0) return;
    const targetLang = this.lang;
    const allTexts = Array.from(this.pendingStrings);
    this.pendingStrings.clear();

    const chunks = [];
    for (let i = 0; i < allTexts.length; i += 95) {
      chunks.push(allTexts.slice(i, i + 95));
    }

    allTexts.forEach((txt) => this.inFlightStrings.add(`${targetLang}:${txt}`));
    this.notifyStatus(true);

    try {
      const cache = this.getLangCache(targetLang);
      await Promise.all(
        chunks.map(async (chunk) => {
          try {
            const resp = await api.translateTexts(targetLang, chunk);
            const translations = resp?.translations || {};
            chunk.forEach((src) => {
              const tr = translations[src];
              if (typeof tr === "string" && tr.trim()) {
                cache.set(src, tr);
              } else {
                let failedMap = this.failedAtByLang.get(targetLang);
                if (!failedMap) {
                  failedMap = new Map();
                  this.failedAtByLang.set(targetLang, failedMap);
                }
                failedMap.set(src, Date.now());
              }
            });
          } catch {
            let failedMap = this.failedAtByLang.get(targetLang);
            if (!failedMap) {
              failedMap = new Map();
              this.failedAtByLang.set(targetLang, failedMap);
            }
            const now = Date.now();
            chunk.forEach((src) => failedMap.set(src, now));
          }
        })
      );
      this.persistLangCache(targetLang);
    } finally {
      allTexts.forEach((txt) => this.inFlightStrings.delete(`${targetLang}:${txt}`));
      this.notifyStatus(false);
    }

    if (this.lang === targetLang && typeof document !== "undefined") {
      this.applySubtree(document.body);
      this.applyDocumentTitle();
      this.scheduleFlush();
    }
  }
}

export const domTranslator = new DomTranslatorEngine();
