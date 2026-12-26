import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import PixelSnow from '../components/PixelSnow/PixelSnow';
import { CAFE_INFO } from '../data/cafeData';

import './cafe.css';

const HeroModel = lazy(() => import('../components/HeroModel'));

interface HeroSectionProps {
    onReserveClick: () => void;
}

type ModelKey = 'mug' | 'machine';

export default function HeroSection({ onReserveClick }: HeroSectionProps) {
    const sectionRef = useRef<HTMLElement>(null);
    const [modelKey, setModelKey] = useState<ModelKey>('mug');
    const [heroActive, setHeroActive] = useState(true);

    useEffect(() => {
        const section = sectionRef.current;
        if (!section) return undefined;

        let inView = true;
        let pageVisible = !document.hidden;
        const sync = () => setHeroActive(inView && pageVisible);

        const observer = new IntersectionObserver(
            (entries) => {
                inView = entries.some((entry) => entry.isIntersecting);
                sync();
            },
            { rootMargin: '80px 0px' },
        );
        observer.observe(section);

        const onVisibility = () => {
            pageVisible = !document.hidden;
            sync();
        };
        document.addEventListener('visibilitychange', onVisibility);

        return () => {
            observer.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, []);

    return (
        <section
            ref={sectionRef}
            id="top"
            className="cafe-hero"
            data-surface="dark"
            aria-label="Maison Neige introduction"
        >
            <div className="cafe-hero__ambient" aria-hidden="true" />

            <div className="cafe-hero__snow" aria-hidden="true">
                <PixelSnow
                    color="#f6e7cf"
                    variant="round"
                    density={0.28}
                    speed={0.5}
                    wind={0.12}
                    sway={0.35}
                    flakeSize={1}
                    pixelSize={4}
                    depth={0.45}
                    brightness={0.85}
                    glow={0.4}
                    twinkle={0.2}
                    accumulate={false}
                    mouseInteraction={false}
                    intro={false}
                    opacity={0.75}
                    dpr={1.25}
                    paused={!heroActive}
                />
            </div>

            <div className="cafe-hero__grain" aria-hidden="true" />

            <div className="cafe-hero__inner">
                <div className="cafe-hero__content">
                    <p className="cafe-hero__eyebrow">
                        <span>{CAFE_INFO.tagline}</span>
                        <span className="cafe-hero__dot" aria-hidden="true" />
                        <span>Bandung · Est. {CAFE_INFO.est}</span>
                    </p>

                    <h1 className="cafe-hero__title">
                        Maison <em>Neige</em>
                    </h1>

                    <p className="cafe-hero__lede">
                        Coffee poured with patience. Pastries laminated in small
                        batches. A quiet cabin room designed for long
                        conversations and slower mornings.
                    </p>

                    <div className="cafe-hero__actions">
                        <button
                            type="button"
                            className="btn-editorial btn-editorial--gold"
                            onClick={onReserveClick}
                        >
                            Reserve a table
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
                        <a
                            href="#catalog"
                            className="btn-editorial btn-editorial--outline-dark"
                        >
                            Explore the menu
                        </a>
                    </div>

                    <dl className="cafe-hero__meta">
                        <div>
                            <dt>Hours</dt>
                            <dd>{CAFE_INFO.hours} daily</dd>
                        </div>
                        <div>
                            <dt>Address</dt>
                            <dd>{CAFE_INFO.addressLine1}</dd>
                        </div>
                        <div>
                            <dt>Entry</dt>
                            <dd>Walk-ins welcome</dd>
                        </div>
                    </dl>
                </div>

                <div className="cafe-hero__visual">
                    <div className="cafe-hero__arch">
                        <div className="cafe-hero__arch-glow" aria-hidden="true" />
                        <Suspense
                            fallback={
                                <div className="hero-model-status" aria-live="polite">
                                    <span className="hero-model-spinner" />
                                    <span>Preparing view…</span>
                                </div>
                            }
                        >
                            <HeroModel modelKey={modelKey} active={heroActive} />
                        </Suspense>
                    </div>

                    <div className="cafe-hero__controls">
                        <div
                            className="cafe-hero__switcher"
                            role="tablist"
                            aria-label="Choose 3D showcase piece"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={modelKey === 'mug'}
                                className={modelKey === 'mug' ? 'is-active' : ''}
                                onClick={() => setModelKey('mug')}
                            >
                                Hot Cocoa
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={modelKey === 'machine'}
                                className={
                                    modelKey === 'machine' ? 'is-active' : ''
                                }
                                onClick={() => setModelKey('machine')}
                            >
                                Espresso Machine
                            </button>
                        </div>
                        <p className="cafe-hero__caption">
                            Drag to rotate · Handcrafted warmth
                        </p>
                    </div>
                </div>
            </div>

            <a
                href="#about"
                className="cafe-hero__scroll"
                aria-label="Scroll to Our Story"
            >
                <span>Scroll</span>
                <span className="cafe-hero__scroll-line" aria-hidden="true" />
            </a>
        </section>
    );
}
