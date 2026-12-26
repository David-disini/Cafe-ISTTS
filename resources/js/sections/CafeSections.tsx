import { useEffect, useMemo, useRef, useState } from 'react';
import {
    ATMOSPHERE_MOMENTS,
    CAFE_INFO,
    HOURS_LEDGER,
    MENU_CATEGORIES,
    MENU_ITEMS,
    SEATING_OPTIONS,
    type AtmosphereMoment,
    type MenuCategory,
} from '../data/cafeData';

import './cafe.css';

interface CafeSectionsProps {
    savedIds: string[];
    onToggleSave: (id: string) => void;
    onReserveClick: (preferredTime?: string) => void;
    onNotify: (message: string) => void;
}

const CRAFT_PILLARS = [
    {
        num: 'I.',
        title: 'Slow Extraction',
        text: 'Each single-origin lot is dialed in every morning and brewed to order — never rushed, never batched in airpots.',
    },
    {
        num: 'II.',
        title: 'Cultured Butter',
        text: 'Dough rests cold for 72 hours and rolls out in small morning and afternoon trays so every croissant arrives crisp.',
    },
    {
        num: 'III.',
        title: 'Quiet Acoustics',
        text: 'Soft timber paneling, warm lamps, and vinyl at conversation volume — a room built so you can actually stay awhile.',
    },
];

function useSectionReveal() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            el.setAttribute('data-visible', '');
            return undefined;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    el.setAttribute('data-visible', '');
                    observer.disconnect();
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return ref;
}

export default function CafeSections({
    savedIds,
    onToggleSave,
    onReserveClick,
    onNotify,
}: CafeSectionsProps) {
    const [activeCategory, setActiveCategory] = useState<MenuCategory>('all');
    const [activeMomentId, setActiveMomentId] =
        useState<AtmosphereMoment['id']>('morning');

    const aboutRef = useSectionReveal();
    const menuRef = useSectionReveal();
    const atmoRef = useSectionReveal();
    const contactRef = useSectionReveal();

    const filteredMenu = useMemo(() => {
        if (activeCategory === 'all') return MENU_ITEMS;
        return MENU_ITEMS.filter((item) => item.category === activeCategory);
    }, [activeCategory]);

    const activeMoment =
        ATMOSPHERE_MOMENTS.find((m) => m.id === activeMomentId) ??
        ATMOSPHERE_MOMENTS[0];

    const copyValue = (label: string, value: string) => {
        navigator.clipboard?.writeText(value).then(
            () => onNotify(`${label} copied.`),
            () => onNotify(`${label}: ${value}`),
        );
    };

    return (
        <>
            {/* 01 — About / Our Story (Warm Linen) */}
            <section
                id="about"
                className="ed-section ed-section--linen"
                data-surface="light"
            >
                <div ref={aboutRef} className="ed-inner ed-reveal">
                    <div className="ed-about">
                        <div className="ed-about__lead">
                            <p className="ed-eyebrow">01 — Our Story</p>
                            <h2 className="ed-title">
                                Made for slow mornings and{' '}
                                <em>unhurried</em> conversations.
                            </h2>
                            <blockquote className="ed-quote">
                                “Good coffee should feel like a pause between
                                chapters, not a race out the door.”
                            </blockquote>
                        </div>

                        <div className="ed-about__copy">
                            <p>
                                {CAFE_INFO.name} is a small cabin-inspired slow
                                bar in Bandung built around one quiet ritual:
                                taking the extra minute. Every espresso is
                                pulled with care, every pastry baked in small
                                trays, and every corner arranged to hold warmth
                                well into the evening.
                            </p>
                            <p>
                                Whether you stop in for a morning croissant by
                                the window or stay until dusk with a mug of
                                toasted marshmallow cocoa, the room keeps its
                                pace gentle and the light soft.
                            </p>

                            <div className="ed-stats">
                                <div>
                                    <span className="ed-stats__value">
                                        07:00
                                    </span>
                                    <span className="ed-stats__label">
                                        First pour daily
                                    </span>
                                </div>
                                <div>
                                    <span className="ed-stats__value">14</span>
                                    <span className="ed-stats__label">
                                        Slow bar seats
                                    </span>
                                </div>
                                <div>
                                    <span className="ed-stats__value">72h</span>
                                    <span className="ed-stats__label">
                                        Cold-fermented dough
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="ed-pillars">
                        {CRAFT_PILLARS.map((pillar) => (
                            <article key={pillar.num} className="ed-pillar">
                                <span className="ed-pillar__num">
                                    {pillar.num}
                                </span>
                                <h3>{pillar.title}</h3>
                                <p>{pillar.text}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* 02 — Interactive Menu Ledger (Soft Parchment) */}
            <section
                id="catalog"
                className="ed-section ed-section--parchment"
                data-surface="light"
            >
                <div ref={menuRef} className="ed-inner ed-reveal">
                    <div className="ed-menu-head">
                        <div>
                            <p className="ed-eyebrow">02 — The Menu</p>
                            <h2 className="ed-title">
                                Favorites from the cabin counter.
                            </h2>
                        </div>
                        <p className="ed-menu-head__note">
                            Tap <strong>Save</strong> on anything you’d like to
                            try — we’ll attach your picks straight to your table
                            reservation.
                        </p>
                    </div>

                    <div
                        className="ed-tabs"
                        role="tablist"
                        aria-label="Filter menu by category"
                    >
                        {MENU_CATEGORIES.map((category) => {
                            const count =
                                category.id === 'all'
                                    ? MENU_ITEMS.length
                                    : MENU_ITEMS.filter(
                                          (i) => i.category === category.id,
                                      ).length;
                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={
                                        activeCategory === category.id
                                    }
                                    className={
                                        activeCategory === category.id
                                            ? 'is-active'
                                            : ''
                                    }
                                    onClick={() =>
                                        setActiveCategory(category.id)
                                    }
                                >
                                    <span>{category.label}</span>
                                    <small>{count}</small>
                                </button>
                            );
                        })}
                    </div>

                    <div className="ed-ledger">
                        {filteredMenu.map((item, idx) => {
                            const isSaved = savedIds.includes(item.id);
                            return (
                                <article
                                    key={item.id}
                                    className={`ed-ledger-item ${isSaved ? 'is-saved' : ''}`}
                                >
                                    <div className="ed-ledger-item__top">
                                        <div className="ed-ledger-item__name-row">
                                            <span className="ed-ledger-item__idx">
                                                {String(idx + 1).padStart(
                                                    2,
                                                    '0',
                                                )}
                                            </span>
                                            <h3>{item.name}</h3>
                                        </div>
                                        <span className="ed-ledger-item__leader" />
                                        <span className="ed-ledger-item__price">
                                            {item.priceLabel}
                                        </span>
                                    </div>

                                    <p className="ed-ledger-item__note">
                                        {item.note}
                                    </p>

                                    <div className="ed-ledger-item__foot">
                                        <div className="ed-ledger-item__meta">
                                            <span>{item.originOrDetail}</span>
                                            {item.tags.map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="ed-tag"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <button
                                            type="button"
                                            className={`ed-save-btn ${isSaved ? 'is-saved' : ''}`}
                                            aria-pressed={isSaved}
                                            onClick={() =>
                                                onToggleSave(item.id)
                                            }
                                        >
                                            {isSaved ? 'Saved ✓' : '+ Save'}
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    {savedIds.length > 0 && (
                        <div className="ed-tray-bar">
                            <div>
                                <strong>
                                    {savedIds.length}{' '}
                                    {savedIds.length === 1
                                        ? 'favorite saved'
                                        : 'favorites saved'}
                                </strong>
                                <span>
                                    Ready to attach to your reservation note.
                                </span>
                            </div>
                            <button
                                type="button"
                                className="btn-editorial btn-editorial--dark"
                                onClick={() => onReserveClick()}
                            >
                                Reserve with these picks →
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* 03 — Atmosphere / Rhythm of the Day (Deep Espresso) */}
            <section
                id="atmosphere"
                className="ed-section ed-section--espresso"
                data-surface="dark"
                style={
                    {
                        '--atmo-accent': activeMoment.accent,
                        '--atmo-glow': activeMoment.glow,
                    } as React.CSSProperties
                }
            >
                <div className="ed-atmo-glow" aria-hidden="true" />
                <div ref={atmoRef} className="ed-inner ed-reveal">
                    <div className="ed-atmo-head">
                        <div>
                            <p className="ed-eyebrow ed-eyebrow--dark">
                                03 — Rhythm of the Day
                            </p>
                            <h2 className="ed-title ed-title--dark">
                                Every hour changes the room.
                            </h2>
                        </div>

                        <div
                            className="ed-atmo-switcher"
                            role="tablist"
                            aria-label="Choose time of day"
                        >
                            {ATMOSPHERE_MOMENTS.map((moment) => (
                                <button
                                    key={moment.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={moment.id === activeMomentId}
                                    className={
                                        moment.id === activeMomentId
                                            ? 'is-active'
                                            : ''
                                    }
                                    onClick={() =>
                                        setActiveMomentId(moment.id)
                                    }
                                >
                                    <span>{moment.period}</span>
                                    <small>{moment.timeLabel}</small>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="ed-atmo-stage" key={activeMoment.id}>
                        <div className="ed-atmo-copy">
                            <span className="ed-atmo-time">
                                {activeMoment.timeLabel} WIB
                            </span>
                            <h3>{activeMoment.headline}</h3>
                            <p>{activeMoment.description}</p>
                            <button
                                type="button"
                                className="btn-editorial btn-editorial--gold"
                                onClick={() =>
                                    onReserveClick(activeMoment.defaultSlot)
                                }
                            >
                                Reserve for {activeMoment.defaultSlot}
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M5 12h14M13 6l6 6-6 6" />
                                </svg>
                            </button>
                        </div>

                        <dl className="ed-atmo-details">
                            <div>
                                <dt>Recommended pairing</dt>
                                <dd>{activeMoment.pairing}</dd>
                            </div>
                            <div>
                                <dt>Best seat</dt>
                                <dd>{activeMoment.seatingTip}</dd>
                            </div>
                            <div>
                                <dt>On the turntable</dt>
                                <dd>{activeMoment.music}</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </section>

            {/* 04 — Visit & Reserve (Warm Linen) */}
            <section
                id="contact"
                className="ed-section ed-section--linen"
                data-surface="light"
            >
                <div ref={contactRef} className="ed-inner ed-reveal">
                    <div className="ed-visit">
                        <div className="ed-visit__left">
                            <p className="ed-eyebrow">04 — Visit & Reserve</p>
                            <h2 className="ed-title">
                                Come in, we’ll keep it <em>warm</em>.
                            </h2>
                            <p className="ed-visit__lede">
                                Reserve a window table, book the slow bar for an
                                afternoon tasting, or drop in unannounced. We’re
                                here every day of the week.
                            </p>

                            <div className="ed-visit__actions">
                                <button
                                    type="button"
                                    className="btn-editorial btn-editorial--dark"
                                    onClick={() => onReserveClick()}
                                >
                                    Book a table now
                                </button>
                                <a
                                    href={`https://maps.google.com/?q=${encodeURIComponent(CAFE_INFO.fullAddress)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn-editorial btn-editorial--outline-light"
                                >
                                    Open directions ↗
                                </a>
                            </div>

                            <div className="ed-contact-list">
                                <div className="ed-contact-row">
                                    <span className="ed-contact-row__label">
                                        Address
                                    </span>
                                    <span className="ed-contact-row__value">
                                        {CAFE_INFO.fullAddress}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            copyValue(
                                                'Address',
                                                CAFE_INFO.fullAddress,
                                            )
                                        }
                                    >
                                        Copy
                                    </button>
                                </div>
                                <div className="ed-contact-row">
                                    <span className="ed-contact-row__label">
                                        Email
                                    </span>
                                    <a
                                        className="ed-contact-row__value"
                                        href={CAFE_INFO.emailHref}
                                    >
                                        {CAFE_INFO.email}
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            copyValue('Email', CAFE_INFO.email)
                                        }
                                    >
                                        Copy
                                    </button>
                                </div>
                                <div className="ed-contact-row">
                                    <span className="ed-contact-row__label">
                                        Phone
                                    </span>
                                    <a
                                        className="ed-contact-row__value"
                                        href={CAFE_INFO.phoneHref}
                                    >
                                        {CAFE_INFO.phone}
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            copyValue('Phone', CAFE_INFO.phone)
                                        }
                                    >
                                        Copy
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="ed-visit__right">
                            <div className="ed-info-panel">
                                <h3>Opening Hours</h3>
                                <dl className="ed-hours-list">
                                    {HOURS_LEDGER.map((row) => (
                                        <div key={row.days}>
                                            <dt>{row.days}</dt>
                                            <dd>{row.hours}</dd>
                                        </div>
                                    ))}
                                </dl>
                                <p className="ed-info-panel__foot">
                                    Last espresso pour 30 minutes before close.
                                </p>
                            </div>

                            <div className="ed-info-panel">
                                <h3>Seating Guide</h3>
                                <ul className="ed-seating-list">
                                    {SEATING_OPTIONS.map((seat) => (
                                        <li key={seat.id}>
                                            <div>
                                                <strong>{seat.label}</strong>
                                                <span>{seat.note}</span>
                                            </div>
                                            <small>{seat.capacity}</small>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
