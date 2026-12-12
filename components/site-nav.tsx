"use client";

import {
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  GraduationCap,
  House,
  Mail,
  Menu,
  Moon,
  Layers,
  Sun,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { flushSync } from "react-dom";
import { CLIENT, type Copy } from "./client";
import {
  readLang,
  readTheme,
  STORE,
  subscribePrefs,
  writePref,
  type Lang,
  type Theme,
} from "./prefs";
import VerifiedBadge from "./verified-badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import styles from "./site-nav.module.css";

/* Lima halaman, urut seperti di menu. Ikonnya dari Lucide: satu keluarga
   bentuk, bukan stiker yang saling berlomba. */
const LINKS: { id: string; href: string; label: Copy; Icon: LucideIcon }[] = [
  {
    id: "beranda",
    href: "/",
    label: { id: "Beranda", en: "Home" },
    Icon: House,
  },
  {
    id: "tentang",
    href: "/tentang",
    label: { id: "Tentang saya", en: "About me" },
    Icon: UserRound,
  },
  {
    id: "organisasi",
    href: "/organisasi",
    label: { id: "Organisasi", en: "Organization" },
    Icon: Users,
  },
  {
    id: "kompetensi",
    href: "/kompetensi",
    label: { id: "Kompetensi", en: "Competencies" },
    Icon: Layers,
  },
  {
    id: "pendidikan",
    href: "/pendidikan",
    label: { id: "Pendidikan", en: "Education" },
    Icon: GraduationCap,
  },
  {
    id: "kontak",
    href: "/kontak",
    label: { id: "Kontak", en: "Contact" },
    Icon: Mail,
  },
];

const LANGS: { code: Lang; name: string }[] = [
  { code: "id", name: "Indonesia" },
  { code: "en", name: "English" },
];

const UI = {
  id: {
    nav: "Navigasi utama",
    menu: "Menu utama",
    menuHint: "Pilih halaman atau unduh CV.",
    open: "Buka menu",
    language: "Bahasa",
    theme: "Tema",
    toLight: "Ganti ke mode terang",
    toDark: "Ganti ke mode gelap",
    cv: "Unduh CV",
    home: "Beranda",
    close: "Tutup menu",
  },
  en: {
    nav: "Main navigation",
    menu: "Main menu",
    menuHint: "Pick a page or download the CV.",
    open: "Open menu",
    language: "Language",
    theme: "Theme",
    toLight: "Switch to light mode",
    toDark: "Switch to dark mode",
    cv: "Download CV",
    home: "Home",
    close: "Close menu",
  },
} as const;

/* ------------------------------------------------------------------ util */
function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

/* ------------------------------------------------------------------ ikon */
function ChevronGlyph() {
  return <ChevronDown size={11} strokeWidth={2} aria-hidden="true" />;
}

function CheckGlyph() {
  return <Check size={13} strokeWidth={2.4} aria-hidden="true" />;
}

/* ------------------------------------------------------- bahasa (dropdown) */
function LangMenu({
  lang,
  label,
  onPick,
}: {
  lang: Lang;
  label: string;
  onPick: (next: Lang) => void;
}) {
  const [open, setOpen] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitemradio"]',
      ) ?? [],
    );
    const current = items.find(
      (item) => item.getAttribute("aria-checked") === "true",
    );
    (current ?? items[0])?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }

      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

      event.preventDefault();
      const at = items.indexOf(document.activeElement as HTMLButtonElement);
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = items[(at + step + items.length) % items.length];
      next?.focus();
    };

    const wrap = wrapRef.current;
    wrap?.addEventListener("keydown", onKeyDown);

    return () => wrap?.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className={styles.lang}
      data-open={open}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.langBtn}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.langCode}>{lang.toUpperCase()}</span>
        <span className={styles.langChevron}>
          <ChevronGlyph />
        </span>
      </button>

      {/* Selalu ada di DOM supaya aria-controls menunjuk elemen nyata; saat
          tertutup ia `hidden`, jadi tidak bisa di-Tab. */}
      <div
        ref={menuRef}
        id={menuId}
        className={styles.langMenu}
        role="menu"
        aria-label={label}
        hidden={!open}
      >
        {LANGS.map((item) => (
          <button
            key={item.code}
            type="button"
            role="menuitemradio"
            aria-checked={lang === item.code}
            className={styles.langOption}
            onClick={() => {
              onPick(item.code);
              setOpen(false);
              buttonRef.current?.focus();
            }}
          >
            <span className={styles.langName}>{item.name}</span>
            <span className={styles.langTag}>
              <span className={styles.langOptionCode}>
                {item.code.toUpperCase()}
              </span>
              <span className={styles.langCheck}>
                {lang === item.code ? <CheckGlyph /> : null}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- tema
   Perpindahan tema memakai View Transition API: tema baru dibuka sebagai
   lingkaran yang tumbuh dari tombolnya sendiri, bukan berkedip. Kalau
   peramban belum mendukung atau pengunjung meminta gerak dikurangi, tema
   berganti langsung. */
type ViewTransitionDoc = Document & {
  startViewTransition?: (callback: () => void) => { ready: Promise<void> };
};

function ThemeButton({
  theme,
  label,
  onToggle,
}: {
  theme: Theme;
  label: string;
  onToggle: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      className={styles.themeBtn}
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      <span className={styles.icon} data-theme={theme} aria-hidden="true">
        <span className={`${styles.glyph} ${styles.sun}`}>
          <Sun size={18} strokeWidth={1.7} />
        </span>
        <span className={`${styles.glyph} ${styles.moon}`}>
          <Moon size={18} strokeWidth={1.7} />
        </span>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ nav */
export default function SiteNav() {
  const lang = useSyncExternalStore<Lang>(subscribePrefs, readLang, () => "id");
  const theme = useSyncExternalStore<Theme>(
    subscribePrefs,
    readTheme,
    () => "light",
  );

  const ui = UI[lang];
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  /* Menu ponsel dibuka sebagai lingkaran dari tombolnya, bukan geser dari
     samping. Titik pusat dan jari-jari diukur saat tombol ditekan, lalu
     diteruskan ke panel lewat variabel CSS. */
  const [origin, setOrigin] = useState({ x: 0, y: 0, r: 0 });

  const changeMenu = useCallback((next: boolean) => {
    if (next) {
      const box = triggerRef.current?.getBoundingClientRect();
      const x = box ? box.left + box.width / 2 : window.innerWidth - 32;
      const y = box ? box.top + box.height / 2 : 32;
      const w = window.innerWidth;
      const h = window.innerHeight;
      setOrigin({
        x,
        y,
        r: Math.hypot(Math.max(x, w - x), Math.max(y, h - y)),
      });
    }

    setOpen(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  /* Menu ponsel adalah Sheet Radix: fokus terkunci, Escape menutup, dan
     halaman di belakangnya berhenti bergulir tanpa pengunci manual. */
  const pickLang = useCallback((next: Lang) => {
    writePref(STORE.lang, next);
  }, []);

  const toggleTheme = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";

    const apply = () => {
      document.documentElement.dataset.theme = next;
      writePref(STORE.theme, next);
    };

    const doc = document as ViewTransitionDoc;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!doc.startViewTransition || reduced) {
      apply();
      return;
    }

    const box = event.currentTarget.getBoundingClientRect();
    const x = event.detail > 0 ? event.clientX : box.left + box.width / 2;
    const y = event.detail > 0 ? event.clientY : box.top + box.height / 2;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const radius = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));

    /* flushSync menahan render sampai callback selesai, jadi tangkapan
       "sesudah" sudah memuat tema baru beserta ikonnya. */
    const transition = doc.startViewTransition(() => {
      flushSync(apply);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 520,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          } as unknown as KeyframeAnimationOptions,
        );
      })
      .catch(() => {
        /* transisi dibatalkan; tema sudah berganti */
      });
  }, []);

  const initials = initialsOf(CLIENT.name);

  /* Pegangan diambil dari alamat LinkedIn yang sudah ada di CV — bukan nama
     baru yang dikarang. */
  const handle = `@${CLIENT.contact.linkedin.split("/in/")[1] ?? ""}`;

  const pathname = usePathname() ?? "/";
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const avatar = CLIENT.photo ? (
    <Image
      className={styles.avatarImage}
      src={CLIENT.photo}
      alt=""
      width={128}
      height={128}
      loading="eager"
      fetchPriority="high"
      style={{ objectPosition: CLIENT.photoPosition }}
    />
  ) : (
    <span className={styles.avatarText}>{initials}</span>
  );

  const verified = (
    <VerifiedBadge
      className={styles.verified}
      size={14}
      label={lang === "id" ? "Terverifikasi" : "Verified"}
    />
  );

  const links = (onNavigate?: () => void) => (
    <nav className={styles.links} aria-label={ui.nav}>
      {LINKS.map((link) => (
        <a
          key={link.id}
          href={link.href}
          className={styles.link}
          data-active={isActive(link.href)}
          aria-current={isActive(link.href) ? "page" : undefined}
          onClick={onNavigate}
        >
          <link.Icon
            className={styles.linkIcon}
            size={16}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span className={styles.linkLabel}>{link.label[lang]}</span>
          <ChevronRight
            className={styles.linkChevron}
            size={14}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </a>
      ))}
    </nav>
  );

  const tools = (
    <div className={styles.tools}>
      <LangMenu lang={lang} label={ui.language} onPick={pickLang} />
      <ThemeButton
        theme={theme}
        label={theme === "dark" ? ui.toLight : ui.toDark}
        onToggle={toggleTheme}
      />
    </div>
  );

  const cv = (
    <a className={styles.cv} href={CLIENT.cv} download aria-label={ui.cv}>
      <Download size={16} strokeWidth={1.8} aria-hidden="true" />
      <span className={styles.cvLabel}>{ui.cv}</span>
    </a>
  );

  return (
    <>
      <header className={styles.bar}>
        <Link
          href="/"
          className={styles.identity}
          aria-label={`${CLIENT.name}, ${ui.home}`}
        >
          <span className={styles.avatar} aria-hidden="true">
            {avatar}
          </span>
          <span className={styles.identityText}>
            <span className={styles.name}>
              {CLIENT.name}
              {verified}
            </span>
            <span className={styles.handle}>{handle}</span>
          </span>
        </Link>

        {/* Peran berdiri sendiri, bukan di dalam tautan identitas: di kolom
            samping ia tampil di bawah nama, di ponsel ia disembunyikan. */}
        <span className={styles.role}>{CLIENT.role[lang]}</span>

        {tools}
        {links()}
        {cv}
        <p className={styles.copy}>© 2026 {CLIENT.name}</p>

        <Sheet open={open} onOpenChange={changeMenu}>
          <SheetTrigger asChild>
            <button
              ref={triggerRef}
              type="button"
              className={styles.trigger}
              aria-label={ui.open}
            >
              <Menu size={20} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </SheetTrigger>

          <SheetContent
            side="center"
            className={styles.sheet}
            style={
              {
                "--menu-x": `${origin.x}px`,
                "--menu-y": `${origin.y}px`,
                "--menu-r": `${origin.r}px`,
              } as CSSProperties
            }
          >
            <SheetTitle className="sr-only">{ui.menu}</SheetTitle>
            <SheetDescription className="sr-only">
              {ui.menuHint}
            </SheetDescription>

            <div className={styles.sheetHead}>
              <span className={styles.sheetAvatar} aria-hidden="true">
                {avatar}
              </span>
              <span className={styles.sheetIdentity}>
                <span className={styles.sheetName}>
                  {CLIENT.name}
                  {verified}
                </span>
                <span className={styles.handle}>{handle}</span>
              </span>
            </div>

            <p className={styles.sheetRole}>{CLIENT.role[lang]}</p>

            <div className={styles.sheetNav}>{links(() => setOpen(false))}</div>

            <div className={styles.sheetFoot}>
              {cv}
              <p className={styles.sheetCopy}>© 2026 {CLIENT.name}</p>
            </div>
          </SheetContent>
        </Sheet>
      </header>
    </>
  );
}
