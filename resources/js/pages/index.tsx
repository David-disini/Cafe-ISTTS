import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReservationDrawer from '../components/ReservationDrawer';
import { MENU_ITEMS } from '../data/cafeData';
import CafeSections from '../sections/CafeSections';
import HeroSection from '../sections/HeroSection';
import { Footer, Navbar } from '../sections/partials';

export default function Index() {
    const [reservationOpen, setReservationOpen] = useState(false);
    const [preferredTime, setPreferredTime] = useState<string | undefined>(
        undefined,
    );
    const [savedIds, setSavedIds] = useState<string[]>([]);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const toastTimerRef = useRef<number | null>(null);

    const notify = useCallback((message: string) => {
        setToastMessage(message);
        if (toastTimerRef.current) {
            window.clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = window.setTimeout(() => {
            setToastMessage(null);
            toastTimerRef.current = null;
        }, 2800);
    }, []);

    useEffect(
        () => () => {
            if (toastTimerRef.current) {
                window.clearTimeout(toastTimerRef.current);
            }
        },
        [],
    );

    const handleOpenReservation = useCallback((timeSlot?: string) => {
        setPreferredTime(timeSlot);
        setReservationOpen(true);
    }, []);

    const handleToggleSave = useCallback(
        (id: string) => {
            const item = MENU_ITEMS.find((entry) => entry.id === id);
            setSavedIds((prev) => {
                if (prev.includes(id)) {
                    if (item) notify(`Removed ${item.name} from your tray.`);
                    return prev.filter((itemId) => itemId !== id);
                }
                if (item) notify(`Saved ${item.name} for your visit.`);
                return [...prev, id];
            });
        },
        [notify],
    );

    const handleRemoveSavedItem = useCallback((id: string) => {
        setSavedIds((prev) => prev.filter((itemId) => itemId !== id));
    }, []);

    const savedItems = useMemo(
        () => MENU_ITEMS.filter((item) => savedIds.includes(item.id)),
        [savedIds],
    );

    return (
        <>
            <Navbar
                onReserveClick={() => handleOpenReservation()}
                savedCount={savedIds.length}
            />
            <main>
                <HeroSection onReserveClick={() => handleOpenReservation()} />
                <CafeSections
                    savedIds={savedIds}
                    onToggleSave={handleToggleSave}
                    onReserveClick={handleOpenReservation}
                    onNotify={notify}
                />
            </main>
            <Footer onReserveClick={() => handleOpenReservation()} />

            <ReservationDrawer
                open={reservationOpen}
                onClose={() => setReservationOpen(false)}
                initialTimeSlot={preferredTime}
                savedItems={savedItems}
                onRemoveSavedItem={handleRemoveSavedItem}
                onNotify={notify}
            />

            {toastMessage && (
                <div className="site-toast" role="status" aria-live="polite">
                    {toastMessage}
                </div>
            )}
        </>
    );
}
