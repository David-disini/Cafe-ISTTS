import { useEffect, useState } from 'react';
import { CAFE_INFO } from '../../data/cafeData';

import './partials.css';

interface NavbarProps {
    onReserveClick: () => void;
    savedCount: number;
}

const NAV_LINKS = [
    { label: 'Story', href: '#about' },
    { label: 'Menu', href: '#catalog' },
    { label: 'Atmosphere', href: '#atmosphere' },
    { label: 'Visit', href: '#contact' },
];

export default function Navbar({ onReserveClick, savedCount }: NavbarProps) {
    const [scrolled, setScrolled] = useState(false);
    const [onLight, setOnLight] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('');

    useEffect(() => {
        const handleScroll = () => {
            const y = window.scrollY;
            setScrolled(y > 32);

            const navMidY = 48;
            let lightFound = false;
            let currentId = '';

            const sections = document.querySelectorAll<HTMLElement>(
                'main section[id], main section[data-surface]',
            );
            sections.forEach((sec) => {
                const rect = sec.getBoundingClientRect();
                if (rect.top <= navMidY && rect.bottom >= navMidY) {
                    if (sec.dataset.surface === 'light') {
                        lightFound = true;
                    }
                    if (sec.id) currentId = sec.id;
                }
            });

            setOnLight(lightFound && y > 32);
            setActiveSection(currentId);
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll);
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, []);

    useEffect(() => {
        if (!menuOpen) return undefined;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [menuOpen]);

    const handleReserve = () => {
        setMenuOpen(false);
        onReserveClick();
    };

    return (
        <>
            <header
                className="site-nav"
                data-scrolled={scrolled ? '' : undefined}
                data-tone={onLight ? 'light' : 'dark'}
                data-open={menuOpen ? '' : undefined}
            >
                <div className="site-nav__inner">
                    <a
                        href="#top"
                        className="site-nav__brand"
                        aria-label={`${CAFE_INFO.name} home`}
                        onClick={() => setMenuOpen(false)}
                    >
                        <span className="site-nav__mark" aria-hidden="true">
                            {CAFE_INFO.monogram}
                        </span>
                        <span className="site-nav__wordmark">
                            {CAFE_INFO.name}
                        </span>
                    </a>

                    <nav className="site-nav__links" aria-label="Primary">
                        {NAV_LINKS.map((link) => {
                            const id = link.href.slice(1);
                            return (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className={
                                        activeSection === id ? 'is-active' : ''
                                    }
                                >
                                    {link.label}
                                </a>
                            );
                        })}
                    </nav>

                    <div className="site-nav__actions">
                        <button
                            type="button"
                            className="site-nav__cta"
                            onClick={handleReserve}
                        >
                            <span>Reserve a table</span>
                            {savedCount > 0 && (
                                <span
                                    className="site-nav__badge"
                                    aria-label={`${savedCount} saved menu items`}
                                >
                                    {savedCount}
                                </span>
                            )}
                        </button>

                        <button
                            type="button"
                            className="site-nav__toggle"
                            aria-expanded={menuOpen}
                            aria-controls="mobile-nav-drawer"
                            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                            onClick={() => setMenuOpen((prev) => !prev)}
                        >
                            <span />
                            <span />
                        </button>
                    </div>
                </div>
            </header>

            {menuOpen && (
                <div
                    id="mobile-nav-drawer"
                    className="mobile-nav"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Mobile navigation"
                >
                    <nav className="mobile-nav__links">
                        {NAV_LINKS.map((link, idx) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={() => setMenuOpen(false)}
                            >
                                <small>0{idx + 1}</small>
                                <span>{link.label}</span>
                            </a>
                        ))}
                    </nav>

                    <div className="mobile-nav__meta">
                        <p>{CAFE_INFO.fullAddress}</p>
                        <p>Open daily · {CAFE_INFO.hours}</p>
                        <button
                            type="button"
                            className="btn-editorial btn-editorial--gold btn-editorial--full"
                            onClick={handleReserve}
                        >
                            Reserve a table
                            {savedCount > 0 ? ` (${savedCount} saved)` : ''}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
