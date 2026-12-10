"use client";

import { useState, useEffect, useRef, useCallback, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Link, usePathname } from '@/i18n/navigation';
import { Button } from '@/src/shared/ui/Button';
import { AnchorLink } from '@/src/shared/ui/AnchorLink';
import { ThemeToggle } from '@/src/shared/ui/ThemeToggle';
import { EnglishVersionLink } from '@/src/shared/ui/LanguageSwitch';
import { Container } from '@/src/shared/ui/Container';
import { BrandMark } from '@/src/shared/ui/BrandMark';
import { classNames } from '@/src/shared/lib/classNames/classNames';
import { scrollToSection, splitHref, useActiveSection } from '@/src/shared/lib/scroll';
import { EASE_EDITORIAL } from '@/src/shared/lib/motion';
import cls from './Header.module.scss';
import { ArrowGlyph } from '@/src/shared/ui/ArrowGlyph';

type NavKey = 'products' | 'about' | 'documents' | 'faq' | 'contact';

interface NavItem {
  key: NavKey;
  href: string;
  /** Префикс пути, на котором пункт считается активным (для отдельных страниц) */
  route?: string;
  /** id секции для scroll-spy, если якорь ссылки указывает внутрь неё */
  spy?: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { key: 'products', href: '/#journey' },
  { key: 'about', href: '/#about' },
  { key: 'documents', href: '/#documents' },
  { key: 'faq', href: '/#faq' },
  { key: 'contact', href: '/#contact' },
];

const spyId = (item: NavItem) => item.spy ?? splitHref(item.href).hash;
const SPY_SECTIONS = NAV_ITEMS.map(spyId).filter(Boolean);

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Header — фиксированная шапка: навигация со scroll-spy,
 * индикатор прогресса чтения, полноэкранное мобильное меню.
 */
export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pendingHash = useRef<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const t = useTranslations('nav');
  const tMeta = useTranslations('metadata');
  const pathname = usePathname();
  const isHome = pathname === '/';

  const activeSection = useActiveSection(SPY_SECTIONS, isHome);
  const activeKey = NAV_ITEMS.find((item) =>
    isHome
      ? activeSection !== '' && spyId(item) === activeSection
      : item.route !== undefined && pathname.startsWith(item.route),
  )?.key;

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Блокировка скролла страницы и Escape, пока меню открыто
  useEffect(() => {
    if (!mobileMenuOpen) return;

    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    menuRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKey);
    };
  }, [mobileMenuOpen]);

  // Ловушка фокуса: Tab циклится между кнопкой меню и ссылками оверлея
  const handleTrap = (event: ReactKeyboardEvent) => {
    if (!mobileMenuOpen || event.key !== 'Tab') return;
    const items = [
      menuButtonRef.current,
      ...Array.from(menuRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []),
    ].filter((el): el is HTMLElement => el !== null);
    if (items.length === 0) return;

    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const closeMobileMenu = useCallback((hash?: string) => {
    pendingHash.current = hash ?? null;
    setMobileMenuOpen(false);
  }, []);

  // Скроллим к секции только после того, как оверлей полностью исчез
  const handleMenuExit = () => {
    if (pendingHash.current) {
      scrollToSection(pendingHash.current);
      pendingHash.current = null;
    }
  };

  return (
    <div onKeyDown={handleTrap}>
      <header
        ref={headerRef}
        className={classNames(cls.header, {
          [cls.scrolled]: isScrolled,
          [cls.menuOpen]: mobileMenuOpen,
        })}
      >
        <Container maxWidth="xxxl" className={cls.container}>
          <Link href="/" className={cls.logo} onClick={() => closeMobileMenu()} aria-label={t('homeAria')}>
            <BrandMark name={tMeta('siteName')} />
          </Link>

          <nav className={cls.nav} aria-label={t('mainNav')}>
            <ul className={cls.navList}>
              {NAV_ITEMS.map((item) => {
                const isActive = item.key === activeKey;
                return (
                  <li key={item.key} className={cls.navItem}>
                    <AnchorLink
                      href={item.href}
                      className={classNames(cls.navLink, { [cls.navLinkActive]: isActive })}
                      aria-current={isActive ? (isHome ? 'location' : 'page') : undefined}
                    >
                      {t(item.key)}
                      {isActive && (
                        <motion.span
                          layoutId="nav-indicator"
                          className={cls.navIndicator}
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                    </AnchorLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={cls.actions}>
            <ThemeToggle className={cls.themeToggle} size="md" />
            {/* Переключатель локали скрыт: английская версия пока — прежний лендинг /en */}
            <EnglishVersionLink className={cls.langSwitch} />
            <Button as="link" href="/#contact" variant="filled" size="m" className={cls.ctaButton}>
              {t('submitRequest')}
            </Button>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className={classNames(cls.menuButton, { [cls.active]: mobileMenuOpen })}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <span className={cls.menuIcon} aria-hidden="true">
              <span className={cls.menuLine} />
              <span className={cls.menuLine} />
              <span className={cls.menuLine} />
            </span>
          </button>
        </Container>

        <motion.span className={cls.progress} style={{ scaleX: progress }} aria-hidden="true" />
      </header>

      <AnimatePresence onExitComplete={handleMenuExit}>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            className={cls.mobileMenu}
            role="dialog"
            aria-modal="true"
            aria-label={t('mainNav')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <nav className={cls.mobileNav}>
              <ul className={cls.mobileNavList}>
                {NAV_ITEMS.map((item, index) => (
                  <li key={item.key} className={cls.mobileNavItem}>
                    <span className={cls.mobileNavClip}>
                      <motion.span
                        className={cls.mobileNavReveal}
                        initial={{ y: '110%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '110%' }}
                        transition={{ delay: 0.05 + index * 0.06, duration: 0.5, ease: EASE_EDITORIAL }}
                      >
                        <span className={cls.mobileNavIndex} aria-hidden="true">0{index + 1}</span>
                        <AnchorLink
                          href={item.href}
                          className={classNames(cls.mobileNavLink, {
                            [cls.mobileNavLinkActive]: item.key === activeKey,
                          })}
                          deferScroll
                          onNavigate={closeMobileMenu}
                        >
                          {t(item.key)}
                        </AnchorLink>
                      </motion.span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className={cls.mobileActions}>
                <div className={cls.mobileActionsRow}>
                  <ThemeToggle size="md" />
                  <EnglishVersionLink />
                </div>
                <AnchorLink
                  href="/#contact"
                  className={cls.mobileCta}
                  deferScroll
                  onNavigate={closeMobileMenu}
                >
                  {t('submitRequest')}
                  <ArrowGlyph />
                </AnchorLink>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
