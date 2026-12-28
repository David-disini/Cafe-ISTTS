import Lenis from 'lenis';

/**
 * Inertia scroll driven by native scroll position (no transformed wrapper), so
 * the fixed CardNav, IntersectionObserver, PixelSnow and the 3D showcase keep
 * working. Touch devices keep native momentum; reduced-motion users get native
 * scrolling.
 */
export function initSmoothScroll(): () => void {
    if (typeof window === 'undefined') return () => {};

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return () => {};
    }

    const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.15,
        anchors: true,
        autoRaf: false,
    });

    let frame = 0;
    const raf = (time: number) => {
        frame = 0;
        lenis.raf(time);
        if (!document.hidden) frame = requestAnimationFrame(raf);
    };
    const start = () => {
        if (!frame && !document.hidden) frame = requestAnimationFrame(raf);
    };
    const stop = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    // Pause inertia while the reservation drawer is open; the drawer's own
    // scrollable body opts out through data-lenis-prevent.
    const syncDrawer = () => {
        if (document.body.classList.contains('drawer-open')) lenis.stop();
        else lenis.start();
    };
    const drawerObserver = new MutationObserver(syncDrawer);
    drawerObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class'],
    });
    syncDrawer();
    start();

    return () => {
        stop();
        drawerObserver.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        lenis.destroy();
    };
}
