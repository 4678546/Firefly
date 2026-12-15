import {
	createBocchiShowcase,
	getNextBocchiLocale,
	type BocchiLocale,
	type BocchiSceneMode,
	type BocchiShowcaseController,
	type MisayosIconItem,
	type MisayosMenuItem,
	type PoulsenMenuItem,
} from "bocchi-misayos-ui";
import { getCurrentLocale, setBlogLocale } from "@/utils/bocchi-i18n";

const SPLASH_SEEN_KEY = "bocchi_splash_seen";
const SCENE_STORAGE_KEY = "bocchi_stage_scene";
const INIT_FLAG = "__bocchiHeroInitialized";
const CLOSE_DURATION_MS = 420;

const SWITCH_TOOLTIP: Record<BocchiLocale, string> = {
	"zh-CN": "切换舞台",
	en: "Switch Stage",
	"ja-JP": "ステージ切替",
};

function getMisayosMenu(locale: BocchiLocale): MisayosMenuItem[] {
	switch (locale) {
		case "en":
			return [
				{ id: "enter", label: "Enter Blog", icon: "single" },
				{ id: "archive", label: "Archive", icon: "alt" },
				{ id: "projects", label: "Projects", icon: "multi" },
				{ id: "about", label: "About", icon: "option" },
			];
		case "ja-JP":
			return [
				{ id: "enter", label: "ブログへ", icon: "single" },
				{ id: "archive", label: "アーカイブ", icon: "alt" },
				{ id: "projects", label: "プロジェクト", icon: "multi" },
				{ id: "about", label: "プロフィール", icon: "option" },
			];
		default:
			return [
				{ id: "enter", label: "进入博客", icon: "single" },
				{ id: "archive", label: "文章归档", icon: "alt" },
				{ id: "projects", label: "项目展示", icon: "multi" },
				{ id: "about", label: "关于本站", icon: "option" },
			];
	}
}

function getPoulsenMenu(locale: BocchiLocale): PoulsenMenuItem[] {
	const base = getMisayosMenu(locale).map((item) => ({
		id: item.id,
		label: item.label,
	}));
	const switchLabel =
		locale === "en"
			? "Misayos Stage"
			: locale === "ja-JP"
				? "Misayos へ"
				: "切换 Misayos";
	return [...base, { id: "switch-scene", label: switchLabel }];
}

function getIconItems(locale: BocchiLocale): MisayosIconItem[] {
	return [
		{ id: "lang", icon: "lang", label: "Language" },
		{
			id: "switch-scene",
			icon: "quit",
			label: SWITCH_TOOLTIP[locale],
		},
	];
}

function readStorage(storage: Storage, key: string): string | null {
	try {
		return storage.getItem(key);
	} catch {
		return null;
	}
}

function writeStorage(storage: Storage, key: string, value: string): void {
	try {
		storage.setItem(key, value);
	} catch {
		// 忽略隐私模式或禁用存储时的异常
	}
}

function hasSeenSplash(): boolean {
	return readStorage(window.sessionStorage, SPLASH_SEEN_KEY) === "1";
}

function markSplashSeen(): void {
	writeStorage(window.sessionStorage, SPLASH_SEEN_KEY, "1");
}

function resolveInitialScene(): BocchiSceneMode {
	const saved = readStorage(window.localStorage, SCENE_STORAGE_KEY);
	if (saved === "misayos" || saved === "poulsen") {
		return saved;
	}
	return "misayos";
}

function isHomePath(): boolean {
	if (document.body.classList.contains("is-home")) {
		return true;
	}
	const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "") || "/";
	const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
	return pathname === "/" || pathname === base;
}

function joinBaseUrl(path: string): string {
	const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
	const normalized = path.startsWith("/") ? path : `/${path}`;
	return `${base}${normalized}`;
}

function navigateTo(path: string): void {
	const target = joinBaseUrl(path);
	const swup = (
		window as unknown as {
			swup?: { navigate?: (url: string) => void };
		}
	).swup;
	if (swup?.navigate) {
		swup.navigate(target);
		return;
	}
	window.location.href = target;
}

export function initBocchiHomeHero(): void {
	if (typeof window === "undefined" || typeof document === "undefined") return;
	const win = window as unknown as Record<string, unknown>;
	if (win[INIT_FLAG]) return;
	win[INIT_FLAG] = true;

	let activeLocale: BocchiLocale = getCurrentLocale();
	let activeScene: BocchiSceneMode = resolveInitialScene();
	let showcase: BocchiShowcaseController | null = null;
	let isOpen = false;
	let isSplashPhase = false;
	let isClosing = false;
	let closeTimer: number | null = null;
	let splashObserver: MutationObserver | null = null;

	const assetsBaseUrl = joinBaseUrl("/bocchi");

	function clearSplashPhaseTracking(): void {
		splashObserver?.disconnect();
		splashObserver = null;
		isSplashPhase = false;
	}

	function hasSplashCanvas(host: HTMLElement): boolean {
		return Array.from(host.children).some(
			(el) => el instanceof HTMLCanvasElement && el.style.zIndex === "40",
		);
	}

	function beginSplashPhaseTracking(host: HTMLElement): void {
		clearSplashPhaseTracking();
		isSplashPhase = true;

		if (typeof MutationObserver === "undefined") {
			isSplashPhase = false;
			return;
		}

		splashObserver = new MutationObserver(() => {
			if (!hasSplashCanvas(host)) {
				clearSplashPhaseTracking();
			}
		});
		splashObserver.observe(host, { childList: true });
	}

	function closeOverlay(targetPath?: string): void {
		if (!isOpen || isClosing) return;
		isClosing = true;
		clearSplashPhaseTracking();
		setBlogLocale(activeLocale);

		const overlayEl = document.getElementById("bocchi-splash-overlay");
		overlayEl?.classList.add("is-closing");

		if (targetPath) {
			navigateTo(targetPath);
		}

		if (closeTimer !== null) {
			window.clearTimeout(closeTimer);
		}
		closeTimer = window.setTimeout(() => {
			closeTimer = null;
			showcase?.unmount();
			showcase = null;
			document.documentElement.classList.remove("bocchi-splash-open");
			overlayEl?.classList.remove("is-closing");
			isOpen = false;
			isClosing = false;
		}, CLOSE_DURATION_MS);
	}

	function handleStageAction(id: string): void {
		switch (id) {
			case "enter":
				closeOverlay();
				break;
			case "archive":
				closeOverlay("/archive/");
				break;
			case "projects":
				closeOverlay("/projects/");
				break;
			case "about":
				closeOverlay("/about/");
				break;
			case "lang":
				activeLocale = getNextBocchiLocale(activeLocale);
				setBlogLocale(activeLocale);
				openOverlay(false);
				break;
			case "switch-scene":
				activeScene = activeScene === "misayos" ? "poulsen" : "misayos";
				writeStorage(window.localStorage, SCENE_STORAGE_KEY, activeScene);
				showcase?.setScene(activeScene);
				break;
		}
	}

	function openOverlay(withSplash: boolean): void {
		const overlayEl = document.getElementById("bocchi-splash-overlay");
		const canvasHost = document.getElementById("bocchi-hero-canvas-host");
		if (!overlayEl || !canvasHost) return;

		activeLocale = getCurrentLocale();

		if (closeTimer !== null) {
			window.clearTimeout(closeTimer);
			closeTimer = null;
		}
		isClosing = false;
		isOpen = true;
		overlayEl.classList.remove("is-closing");
		document.documentElement.classList.add("bocchi-splash-open");

		showcase?.unmount();
		showcase = createBocchiShowcase({
			container: canvasHost,
			initialScene: activeScene,
			locale: activeLocale,
			showSplash: withSplash,
			assets: { baseUrl: assetsBaseUrl },
			autoCycleLocaleOnLangAction: false,
			misayosOptions: {
				drawerTrigger: "both",
				pinOnHover: true,
				menuItems: getMisayosMenu(activeLocale),
				iconItems: getIconItems(activeLocale),
			},
			poulsenOptions: {
				menuItems: getPoulsenMenu(activeLocale),
			},
			onSceneChange: (scene) => {
				activeScene = scene;
				writeStorage(window.localStorage, SCENE_STORAGE_KEY, scene);
			},
			onAction: (id) => {
				handleStageAction(id);
			},
		});

		showcase.mount();

		if (withSplash) {
			markSplashSeen();
			beginSplashPhaseTracking(canvasHost);
		} else {
			clearSplashPhaseTracking();
		}
	}

	function bindEvents(): void {
		window.addEventListener("bocchi-open-splash", () => {
			openOverlay(true);
		});

		window.addEventListener("bocchi-locale-change", (e: Event) => {
			const detail = (e as CustomEvent<{ locale?: BocchiLocale }>).detail;
			if (detail?.locale) {
				activeLocale = detail.locale;
			}
		});

		window.addEventListener("keydown", (e: KeyboardEvent) => {
			if (isOpen && !isSplashPhase && e.key === "Escape") {
				closeOverlay();
			}
		});
	}

	function bootstrap(): void {
		bindEvents();

		const shouldOpen =
			isHomePath() &&
			(!hasSeenSplash() ||
				document.documentElement.classList.contains("bocchi-splash-open"));

		if (shouldOpen) {
			openOverlay(true);
		} else {
			document.documentElement.classList.remove("bocchi-splash-open");
		}
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
	} else {
		bootstrap();
	}
}
