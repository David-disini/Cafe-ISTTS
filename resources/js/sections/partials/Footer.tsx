import { useEffect, useRef, useState } from 'react';
import { CAFE_INFO } from '../../data/cafeData';

import './partials.css';

interface FooterProps {
    onReserveClick: () => void;
}

const SOCIALS = [
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'Facebook', href: 'https://facebook.com' },
    { label: 'YouTube', href: 'https://youtube.com' },
];

const INFO_CONTENT = {
    privacy: {
        title: 'Privacy Note',
        body: 'Reservation requests made on this homepage preview are processed locally in your browser to generate your confirmation ticket and calendar invite. No personal information is stored on a third-party server.',
    },
    terms: {
        title: 'House Policy',
        body: 'Tables are held for 15 minutes past your reserved time. Walk-in guests are always welcome at our slow bar counter and lounge seats as space allows.',
    },
};

export default function Footer({ onReserveClick }: FooterProps) {
    const rootRef = useRef<HTMLElement>(null);
    const [infoKey, setInfoKey] = useState<keyof typeof INFO_CONTENT | null>(
        null,
    );

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return undefined;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            root.setAttribute('data-visible', '');
            return undefined;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    root.setAttribute('data-visible', '');
                    observer.disconnect();
                }
            },
            { threshold: 0.12 },
        );
        observer.observe(root);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!infoKey) return undefined;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setInfoKey(null);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [infoKey]);

    const activeInfo = infoKey ? INFO_CONTENT[infoKey] : null;

    return (
        <>
            <footer ref={rootRef} className="site-footer">
                <div className="site-footer__inner">
                    <div className="site-footer__brand" data-footer-animate>
                        <div className="site-footer__logo">
                            <span
                                className="site-footer__logo-mark"
                                aria-hidden="true"
                            >
                                {CAFE_INFO.monogram}
                            </span>
                            <span>{CAFE_INFO.name}</span>
                        </div>
                        <p>
                            A quiet corner for slow mornings, careful coffee,
                            and the kind of pastry that makes you stay a little
                            longer.
                        </p>
                        <div className="site-footer__socials">
                            {SOCIALS.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {social.label}
                                </a>
                            ))}
                        </div>
                    </div>

                    <div className="site-footer__column" data-footer-animate>
                        <h3>Explore</h3>
                        <ul>
                            <li>
                                <a href="#top">Home</a>
                            </li>
                            <li>
                                <a href="#about">Our story</a>
                            </li>
                            <li>
                                <a href="#catalog">The menu</a>
                            </li>
                            <li>
                                <a href="#atmosphere">Atmosphere</a>
                            </li>
                        </ul>
                    </div>

                    <div className="site-footer__column" data-footer-animate>
                        <h3>Visit</h3>
                        <ul>
                            <li>
                                <button
                                    type="button"
                                    className="site-footer__link-btn"
                                    onClick={onReserveClick}
                                >
                                    Reserve a table
                                </button>
                            </li>
                            <li>
                                <a href="#contact">Hours &amp; seating</a>
                            </li>
                            <li>
                                <a
                                    href={`https://maps.google.com/?q=${encodeURIComponent(CAFE_INFO.fullAddress)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Directions ↗
                                </a>
                            </li>
                            <li>
                                <a href={CAFE_INFO.emailHref}>Say hello</a>
                            </li>
                        </ul>
                    </div>

                    <div className="site-footer__contact" data-footer-animate>
                        <h3>Contact</h3>
                        <a href={CAFE_INFO.emailHref}>{CAFE_INFO.email}</a>
                        <a href={CAFE_INFO.phoneHref}>{CAFE_INFO.phone}</a>
                        <p>
                            {CAFE_INFO.addressLine1}
                            <br />
                            {CAFE_INFO.addressLine2}
                        </p>
                    </div>
                </div>

                <div className="site-footer__bottom">
                    <span>
                        © {new Date().getFullYear()} {CAFE_INFO.name} Café. All
                        rights reserved.
                    </span>
                    <div className="site-footer__bottom-links">
                        <button
                            type="button"
                            className="site-footer__link-btn"
                            onClick={() => setInfoKey('privacy')}
                        >
                            Privacy
                        </button>
                        <button
                            type="button"
                            className="site-footer__link-btn"
                            onClick={() => setInfoKey('terms')}
                        >
                            House Policy
                        </button>
                        <a href="#top" className="site-footer__top">
                            Back to top ↑
                        </a>
                    </div>
                </div>
            </footer>

            {activeInfo && (
                <div
                    className="info-modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="footer-info-title"
                    onClick={() => setInfoKey(null)}
                >
                    <div
                        className="info-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 id="footer-info-title">{activeInfo.title}</h3>
                        <p>{activeInfo.body}</p>
                        <button
                            type="button"
                            className="btn-editorial btn-editorial--dark"
                            onClick={() => setInfoKey(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
