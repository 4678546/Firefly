import type { BocchiLocale } from "bocchi-misayos-ui";
import I18nKey from "@/i18n/i18nKey";
import { en } from "@/i18n/languages/en";
import { ja } from "@/i18n/languages/ja";
import { zh_CN } from "@/i18n/languages/zh_CN";
import type { Translation } from "@/i18n/translation";

export type { BocchiLocale };

const LOCALE_STORAGE_KEY = "bocchi_stage_locale";
const I18N_INIT_FLAG = "__bocchiI18nInitialized";
const SWUP_I18N_FLAG = "__bocchiI18nSwupBound";
const SKIP_ANCESTOR_SELECTOR =
	"script, style, noscript, pre, code, kbd, samp, textarea, .markdown-content, .prose, #bocchi-splash-overlay, #bocchi-lang-panel";
const TRANSLATABLE_ATTRS = ["placeholder", "aria-label", "title"] as const;

const DICTS: Record<BocchiLocale, Translation> = {
	"zh-CN": zh_CN,
	en,
	"ja-JP": ja,
};

const CUSTOM_I18N: Record<string, Record<BocchiLocale, string>> = {
	musicCopyrightPrefix: {
		"zh-CN": "背景音乐仅供交流试听，版权归原作者所有；如有侵权请联系",
		en: "Background music is for non-commercial listening only. All rights belong to the original owners; for takedown requests contact",
		"ja-JP": "BGMは交流・試聴目的のみで使用しており、著作権は原著作者に帰属します。権利侵害のご連絡は",
	},
	musicCopyrightSuffix: {
		"zh-CN": "移除。",
		en: "for prompt removal.",
		"ja-JP": "までご連絡ください（速やかに削除いたします）。",
	},
	footerMusicNotice: {
		"zh-CN": "本站背景音乐仅供交流试听，版权归原作者所有；如有侵权请联系",
		en: "Background music is for listening only; rights belong to original owners. Takedown contact:",
		"ja-JP": "当サイトのBGMの著作権は原著作者に帰属します。削除のご連絡：",
	},
};

const ZH_TEXT_TO_KEY = (() => {
	const map = new Map<string, I18nKey>();
	for (const [rawKey, rawVal] of Object.entries(zh_CN)) {
		if (typeof rawVal !== "string") continue;
		const trimmed = rawVal.trim();
		if (!trimmed || trimmed.length <= 1 || trimmed.includes("{")) continue;
		const key = rawKey as I18nKey;
		if (!map.has(trimmed)) {
			map.set(trimmed, key);
		}
	}
	return map;
})();

const trackedTextNodes = new WeakMap<
	Text,
	{ key: I18nKey; leading: string; trailing: string }
>();
const trackedAttrElements = new WeakMap<Element, Map<string, I18nKey>>();

export function normalizeLocale(
	input: string | null | undefined,
): BocchiLocale | null {
	if (!input) return null;
	const norm = input.trim().toLowerCase().replace(/_/g, "-");
	if (norm === "zh" || norm === "zh-cn" || norm === "zh-hans") {
		return "zh-CN";
	}
	if (norm === "en" || norm.startsWith("en-")) {
		return "en";
	}
	if (norm === "ja" || norm === "jp" || norm.startsWith("ja-")) {
		return "ja-JP";
	}
	return null;
}

function readLocalStorage(key: string): string | null {
	try {
		return window.localStorage.getItem(key);
	} catch {
		return null;
	}
}

function writeLocalStorage(key: string, value: string): void {
	try {
		window.localStorage.setItem(key, value);
	} catch {
		// 忽略隐私模式或存储禁用异常
	}
}

export function getCurrentLocale(): BocchiLocale {
	if (typeof window === "undefined") return "zh-CN";

	try {
		const urlLang = new URLSearchParams(window.location.search).get("lang");
		const parsedUrl = normalizeLocale(urlLang);
		if (parsedUrl) {
			writeLocalStorage(LOCALE_STORAGE_KEY, parsedUrl);
			return parsedUrl;
		}
	} catch {
		// 忽略 URL 解析异常
	}

	const saved = normalizeLocale(readLocalStorage(LOCALE_STORAGE_KEY));
	return saved ?? "zh-CN";
}

function shouldSkipElement(el: Element | null): boolean {
	if (!el) return true;
	return Boolean(el.closest(SKIP_ANCESTOR_SELECTOR));
}

export function applyBlogLocaleToDom(
	locale: BocchiLocale,
	root: ParentNode = document.body,
): void {
	if (typeof document === "undefined" || !root) return;
	const dict = DICTS[locale] ?? zh_CN;

	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	let currentNode = walker.nextNode();
	while (currentNode) {
		const textNode = currentNode as Text;
		currentNode = walker.nextNode();

		if (shouldSkipElement(textNode.parentElement)) continue;

		const tracked = trackedTextNodes.get(textNode);
		if (tracked) {
			const nextStr = dict[tracked.key];
			if (nextStr) {
				const target = `${tracked.leading}${nextStr}${tracked.trailing}`;
				if (textNode.nodeValue !== target) {
					textNode.nodeValue = target;
				}
			}
			continue;
		}

		const raw = textNode.nodeValue;
		if (!raw) continue;
		const trimmed = raw.trim();
		if (!trimmed) continue;

		const key = ZH_TEXT_TO_KEY.get(trimmed);
		if (key === undefined) continue;

		const startIdx = raw.indexOf(trimmed);
		const leading = raw.slice(0, startIdx);
		const trailing = raw.slice(startIdx + trimmed.length);
		trackedTextNodes.set(textNode, { key, leading, trailing });

		const nextStr = dict[key];
		if (nextStr && locale !== "zh-CN") {
			textNode.nodeValue = `${leading}${nextStr}${trailing}`;
		}
	}

	if (root instanceof Element || root instanceof Document) {
		const attrSelector = TRANSLATABLE_ATTRS.map((a) => `[${a}]`).join(",");
		root.querySelectorAll(attrSelector).forEach((el) => {
			if (shouldSkipElement(el)) return;

			let attrMap = trackedAttrElements.get(el);
			for (const attr of TRANSLATABLE_ATTRS) {
				const knownKey = attrMap?.get(attr);
				if (knownKey !== undefined) {
					const nextStr = dict[knownKey];
					if (nextStr && el.getAttribute(attr) !== nextStr) {
						el.setAttribute(attr, nextStr);
					}
					continue;
				}

				const rawAttr = el.getAttribute(attr);
				if (!rawAttr) continue;
				const key = ZH_TEXT_TO_KEY.get(rawAttr.trim());
				if (key === undefined) continue;

				if (!attrMap) {
					attrMap = new Map<string, I18nKey>();
					trackedAttrElements.set(el, attrMap);
				}
				attrMap.set(attr, key);

				const nextStr = dict[key];
				if (nextStr && locale !== "zh-CN") {
					el.setAttribute(attr, nextStr);
				}
			}
		});

		root.querySelectorAll<HTMLElement>("[data-bocchi-i18n]").forEach((el) => {
			if (shouldSkipElement(el)) return;
			const customKey = el.dataset.bocchiI18n;
			if (!customKey) return;
			const text = CUSTOM_I18N[customKey]?.[locale];
			if (text && el.textContent !== text) {
				el.textContent = text;
			}
		});
	}
}

function syncLangPanelUI(locale: BocchiLocale): void {
	const panel = document.getElementById("bocchi-lang-panel");
	if (!panel) return;
	panel
		.querySelectorAll<HTMLButtonElement>("[data-bocchi-lang-option]")
		.forEach((btn) => {
			const isActive = btn.dataset.bocchiLangOption === locale;
			btn.setAttribute("aria-checked", String(isActive));
			btn.classList.toggle("text-(--primary)", isActive);
			btn.classList.toggle("bg-(--btn-plain-bg-hover)", isActive);
			const checkIcon = btn.querySelector<HTMLElement>("[data-lang-check]");
			if (checkIcon) {
				checkIcon.classList.toggle("opacity-0", !isActive);
			}
		});
}

export function setBlogLocale(locale: BocchiLocale): void {
	if (typeof window === "undefined" || typeof document === "undefined") return;
	writeLocalStorage(LOCALE_STORAGE_KEY, locale);
	document.documentElement.lang = locale;
	document.documentElement.setAttribute("data-bocchi-locale", locale);

	applyBlogLocaleToDom(locale);
	syncLangPanelUI(locale);

	window.dispatchEvent(
		new CustomEvent("bocchi-locale-change", { detail: { locale } }),
	);
}

export function initBlogI18n(): void {
	if (typeof window === "undefined" || typeof document === "undefined") return;
	const win = window as unknown as Record<string, unknown>;
	if (win[I18N_INIT_FLAG]) return;
	win[I18N_INIT_FLAG] = true;

	document.addEventListener("click", (e) => {
		const target = e.target as HTMLElement | null;
		const optionBtn = target?.closest<HTMLButtonElement>(
			"[data-bocchi-lang-option]",
		);
		if (!optionBtn) return;

		const nextLocale = normalizeLocale(optionBtn.dataset.bocchiLangOption);
		if (!nextLocale) return;

		setBlogLocale(nextLocale);
		document
			.getElementById("bocchi-lang-panel")
			?.classList.add("float-panel-closed");
	});

	function bindSwup(): void {
		if (win[SWUP_I18N_FLAG]) return;
		const swup = (
			window as unknown as {
				swup?: {
					hooks?: {
						on: (hook: string, cb: (...args: unknown[]) => void) => void;
					};
				};
			}
		).swup;
		if (!swup?.hooks) return;
		win[SWUP_I18N_FLAG] = true;

		const reapply = () => {
			requestAnimationFrame(() => {
				const locale = getCurrentLocale();
				applyBlogLocaleToDom(locale);
				syncLangPanelUI(locale);
			});
		};
		swup.hooks.on("content:replace", reapply);
		swup.hooks.on("page:view", reapply);
	}

	const applyInitial = () => {
		setBlogLocale(getCurrentLocale());
		bindSwup();
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", applyInitial, { once: true });
	} else {
		applyInitial();
	}

	document.addEventListener("swup:enable", bindSwup);
}
