import { useEffect, useMemo, useState } from 'react';
import {
    CAFE_INFO,
    SEATING_OPTIONS,
    TIME_SLOT_GROUPS,
    type MenuItem,
} from '../data/cafeData';

interface ReservationDrawerProps {
    open: boolean;
    onClose: () => void;
    initialTimeSlot?: string;
    savedItems: MenuItem[];
    onRemoveSavedItem: (id: string) => void;
    onNotify: (message: string) => void;
}

interface ReservationConfirmation {
    code: string;
    name: string;
    contact: string;
    date: string;
    time: string;
    guests: number;
    seatingLabel: string;
    notes: string;
    favorites: MenuItem[];
}

function getTomorrowIso() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getTodayIso() {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatReadableDate(iso: string) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(y, (m || 1) - 1, d || 1);
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function generateBookingCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'MN-';
    for (let i = 0; i < 4; i += 1) {
        out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
}

function buildIcsContent(conf: ReservationConfirmation) {
    const [year, month, day] = conf.date.split('-');
    const [hour, minute] = conf.time.split(':');
    const start = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute),
    );
    const end = new Date(start.getTime() + 90 * 60 * 1000);
    const fmt = (d: Date) =>
        `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}T${String(d.getUTCHours()).padStart(2, '0')}${String(d.getUTCMinutes()).padStart(2, '0')}00Z`;

    const descParts = [
        `Booking code: ${conf.code}`,
        `Guests: ${conf.guests}`,
        `Seating: ${conf.seatingLabel}`,
    ];
    if (conf.favorites.length > 0) {
        descParts.push(
            `Saved favorites: ${conf.favorites.map((i) => i.name).join(', ')}`,
        );
    }
    if (conf.notes.trim()) {
        descParts.push(`Notes: ${conf.notes.trim()}`);
    }

    return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Maison Neige//Table Reservation//EN',
        'BEGIN:VEVENT',
        `UID:${conf.code}@maisonneige.cafe`,
        `DTSTAMP:${fmt(new Date())}`,
        `DTSTART:${fmt(start)}`,
        `DTEND:${fmt(end)}`,
        `SUMMARY:Table at ${CAFE_INFO.name} (${conf.guests} ${conf.guests === 1 ? 'guest' : 'guests'})`,
        `LOCATION:${CAFE_INFO.fullAddress}`,
        `DESCRIPTION:${descParts.join('\\n')}`,
        'END:VEVENT',
        'END:VCALENDAR',
    ].join('\r\n');
}

export default function ReservationDrawer({
    open,
    onClose,
    initialTimeSlot,
    savedItems,
    onRemoveSavedItem,
    onNotify,
}: ReservationDrawerProps) {
    const todayIso = useMemo(() => getTodayIso(), []);
    const [date, setDate] = useState(() => getTomorrowIso());
    const [time, setTime] = useState(initialTimeSlot || '14:30');
    const [guests, setGuests] = useState(2);
    const [seating, setSeating] = useState(SEATING_OPTIONS[0].id);
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [notes, setNotes] = useState('');
    const [error, setError] = useState('');
    const [confirmation, setConfirmation] =
        useState<ReservationConfirmation | null>(null);

    useEffect(() => {
        if (open && initialTimeSlot) {
            setTime(initialTimeSlot);
            setConfirmation(null);
        }
    }, [open, initialTimeSlot]);

    useEffect(() => {
        if (!open) return undefined;
        document.body.classList.add('drawer-open');
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.classList.remove('drawer-open');
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open, onClose]);

    const selectedSeating =
        SEATING_OPTIONS.find((item) => item.id === seating) ??
        SEATING_OPTIONS[0];

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!name.trim()) {
            setError('Please enter your name so we can hold the table.');
            return;
        }
        if (!contact.trim()) {
            setError('Please add a phone number or email for confirmation.');
            return;
        }
        if (!date) {
            setError('Please choose a date for your visit.');
            return;
        }
        setError('');
        const ticket: ReservationConfirmation = {
            code: generateBookingCode(),
            name: name.trim(),
            contact: contact.trim(),
            date,
            time,
            guests,
            seatingLabel: selectedSeating.label,
            notes: notes.trim(),
            favorites: [...savedItems],
        };
        setConfirmation(ticket);
        onNotify(`Table held for ${ticket.name} · ${ticket.code}`);
    };

    const handleCopyTicket = () => {
        if (!confirmation) return;
        const lines = [
            `Maison Neige Reservation · ${confirmation.code}`,
            `Guest: ${confirmation.name} (${confirmation.contact})`,
            `When: ${formatReadableDate(confirmation.date)} at ${confirmation.time}`,
            `Table: ${confirmation.guests} ${confirmation.guests === 1 ? 'guest' : 'guests'} · ${confirmation.seatingLabel}`,
            `Where: ${CAFE_INFO.fullAddress}`,
        ];
        if (confirmation.favorites.length > 0) {
            lines.push(
                `Favorites noted: ${confirmation.favorites.map((i) => i.name).join(', ')}`,
            );
        }
        navigator.clipboard?.writeText(lines.join('\n')).then(
            () => onNotify('Reservation summary copied.'),
            () => onNotify('Could not copy automatically.'),
        );
    };

    const handleDownloadIcs = () => {
        if (!confirmation) return;
        const ics = buildIcsContent(confirmation);
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `maison-neige-${confirmation.code.toLowerCase()}.ics`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        onNotify('Calendar invite downloaded.');
    };

    const resetForNewBooking = () => {
        setConfirmation(null);
        setError('');
    };

    if (!open) return null;

    return (
        <div
            className="res-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reservation-drawer-title"
        >
            <div className="res-backdrop" onClick={onClose} aria-hidden="true" />
            <aside className="res-drawer">
                <header className="res-drawer__head">
                    <div>
                        <p className="res-drawer__eyebrow">
                            Table Reservation · {CAFE_INFO.name}
                        </p>
                        <h2 id="reservation-drawer-title">
                            {confirmation
                                ? 'We’ll keep your seat warm.'
                                : 'Save a quiet table.'}
                        </h2>
                    </div>
                    <button
                        type="button"
                        className="res-drawer__close"
                        onClick={onClose}
                        aria-label="Close reservation panel"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                    </button>
                </header>

                <div className="res-drawer__body" data-lenis-prevent>
                    {confirmation ? (
                        <div className="res-ticket-wrap">
                            <div className="res-ticket">
                                <div className="res-ticket__header">
                                    <span className="res-ticket__brand">
                                        {CAFE_INFO.name}
                                    </span>
                                    <span className="res-ticket__code">
                                        {confirmation.code}
                                    </span>
                                </div>
                                <p className="res-ticket__address">
                                    {CAFE_INFO.fullAddress}
                                </p>

                                <div className="res-ticket__divider" />

                                <dl className="res-ticket__rows">
                                    <div>
                                        <dt>Guest</dt>
                                        <dd>{confirmation.name}</dd>
                                    </div>
                                    <div>
                                        <dt>Date</dt>
                                        <dd>
                                            {formatReadableDate(
                                                confirmation.date,
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt>Time</dt>
                                        <dd>{confirmation.time} WIB</dd>
                                    </div>
                                    <div>
                                        <dt>Party</dt>
                                        <dd>
                                            {confirmation.guests}{' '}
                                            {confirmation.guests === 1
                                                ? 'Guest'
                                                : 'Guests'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt>Seating</dt>
                                        <dd>{confirmation.seatingLabel}</dd>
                                    </div>
                                    <div>
                                        <dt>Contact</dt>
                                        <dd>{confirmation.contact}</dd>
                                    </div>
                                </dl>

                                {confirmation.favorites.length > 0 && (
                                    <>
                                        <div className="res-ticket__divider" />
                                        <div className="res-ticket__favorites">
                                            <span className="res-ticket__sublabel">
                                                Tasting notes saved
                                            </span>
                                            <ul>
                                                {confirmation.favorites.map(
                                                    (item) => (
                                                        <li key={item.id}>
                                                            <span>
                                                                {item.name}
                                                            </span>
                                                            <span>
                                                                {item.priceLabel}
                                                            </span>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    </>
                                )}

                                {confirmation.notes && (
                                    <>
                                        <div className="res-ticket__divider" />
                                        <div className="res-ticket__note">
                                            <span className="res-ticket__sublabel">
                                                Note for the bar
                                            </span>
                                            <p>{confirmation.notes}</p>
                                        </div>
                                    </>
                                )}

                                <div className="res-ticket__divider" />
                                <p className="res-ticket__footer">
                                    Preview confirmation · Please arrive 10
                                    minutes prior. Walk-ins remain welcome.
                                </p>
                            </div>

                            <div className="res-ticket__actions">
                                <button
                                    type="button"
                                    className="btn-editorial btn-editorial--dark"
                                    onClick={handleDownloadIcs}
                                >
                                    Add to calendar (.ics)
                                </button>
                                <button
                                    type="button"
                                    className="btn-editorial btn-editorial--outline-light"
                                    onClick={handleCopyTicket}
                                >
                                    Copy summary
                                </button>
                            </div>
                            <button
                                type="button"
                                className="res-ticket__reset"
                                onClick={resetForNewBooking}
                            >
                                Edit or make another reservation
                            </button>
                        </div>
                    ) : (
                        <form className="res-form" onSubmit={handleSubmit}>
                            <div className="res-form__row">
                                <label className="res-field">
                                    <span>Date</span>
                                    <input
                                        type="date"
                                        min={todayIso}
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        required
                                    />
                                </label>

                                <div className="res-field">
                                    <span>Guests</span>
                                    <div className="res-stepper">
                                        <button
                                            type="button"
                                            aria-label="Decrease guests"
                                            onClick={() =>
                                                setGuests((g) =>
                                                    Math.max(1, g - 1),
                                                )
                                            }
                                            disabled={guests <= 1}
                                        >
                                            −
                                        </button>
                                        <span>
                                            {guests}{' '}
                                            {guests === 1 ? 'guest' : 'guests'}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label="Increase guests"
                                            onClick={() =>
                                                setGuests((g) =>
                                                    Math.min(8, g + 1),
                                                )
                                            }
                                            disabled={guests >= 8}
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="res-field">
                                <span>Preferred time</span>
                                <div className="res-slot-groups">
                                    {TIME_SLOT_GROUPS.map((group) => (
                                        <div
                                            key={group.label}
                                            className="res-slot-group"
                                        >
                                            <small>{group.label}</small>
                                            <div className="res-slots">
                                                {group.slots.map((slot) => (
                                                    <button
                                                        key={slot}
                                                        type="button"
                                                        className={
                                                            time === slot
                                                                ? 'is-active'
                                                                : ''
                                                        }
                                                        onClick={() =>
                                                            setTime(slot)
                                                        }
                                                    >
                                                        {slot}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="res-field">
                                <span>Seating preference</span>
                                <div className="res-seating-grid">
                                    {SEATING_OPTIONS.map((option) => (
                                        <button
                                            key={option.id}
                                            type="button"
                                            className={`res-seating-card ${seating === option.id ? 'is-active' : ''}`}
                                            onClick={() =>
                                                setSeating(option.id)
                                            }
                                        >
                                            <strong>{option.label}</strong>
                                            <span>{option.capacity}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {savedItems.length > 0 && (
                                <div className="res-field">
                                    <span>
                                        Saved from menu ({savedItems.length})
                                    </span>
                                    <div className="res-saved-chips">
                                        {savedItems.map((item) => (
                                            <span
                                                key={item.id}
                                                className="res-chip"
                                            >
                                                {item.name} · {item.priceLabel}
                                                <button
                                                    type="button"
                                                    aria-label={`Remove ${item.name}`}
                                                    onClick={() =>
                                                        onRemoveSavedItem(
                                                            item.id,
                                                        )
                                                    }
                                                >
                                                    ×
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="res-form__row">
                                <label className="res-field">
                                    <span>Your name</span>
                                    <input
                                        type="text"
                                        placeholder="Clara Bennett"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                </label>
                                <label className="res-field">
                                    <span>Phone or email</span>
                                    <input
                                        type="text"
                                        placeholder="+62 812…"
                                        value={contact}
                                        onChange={(e) =>
                                            setContact(e.target.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>

                            <label className="res-field">
                                <span>Optional note</span>
                                <textarea
                                    rows={2}
                                    placeholder="Celebration, oat milk preference, quiet outlet seat…"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                            </label>

                            {error && (
                                <p className="res-form__error" role="alert">
                                    {error}
                                </p>
                            )}

                            <div className="res-form__submit">
                                <button
                                    type="submit"
                                    className="btn-editorial btn-editorial--dark btn-editorial--full"
                                >
                                    Confirm reservation preview
                                </button>
                                <p className="res-form__hint">
                                    Instant local preview — generates a digital
                                    receipt & calendar invite.
                                </p>
                            </div>
                        </form>
                    )}
                </div>
            </aside>
        </div>
    );
}
