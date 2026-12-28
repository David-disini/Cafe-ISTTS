import { Head, Link, usePage } from "@inertiajs/react";
import "./homepage.css";

interface AdminHomepageProps {
    totalUser: number;
}

export default function AdminHomepage({ totalUser }: AdminHomepageProps) {
    const { auth } = usePage().props;
    const userName = auth.user?.name ?? "Admin";
    const STAT_CARDS = [
        {
            key: "total-users",
            label: "Total User",
            value: totalUser,
            hint: "Total akun terdaftar",
        },
        {
            key: "member",
            label: "Member",
            value: "—",
            hint: "Customer dengan membership",
        },
        {
            key: "total-karyawan",
            label: "Total Karyawan",
            value: "—",
            hint: "Staff / admin aktif",
        },
    ] as const;

    return (
        <div className="admin-page">
            <Head title="Admin" />

            <header className="admin-topbar">
                <div className="admin-topbar__brand">
                    <p className="admin-topbar__eyebrow">Maison Neige</p>
                    <h1 className="admin-topbar__title">Admin Panel</h1>
                </div>

                <div className="admin-topbar__actions">
                    <p className="admin-topbar__user">
                        Halo,{" "}
                        <span className="admin-topbar__user-name">
                            {userName}
                        </span>
                    </p>
                    <Link href="/logout" className="admin-logout">
                        Logout
                    </Link>
                </div>
            </header>

            <main className="admin-main">
                <h1>Halaman Utama</h1>
                <p>Selamat datang Admin silakan memulai aktivitas anda</p>

                <section className="admin-cards" aria-label="Ringkasan admin">
                    {STAT_CARDS.map((card) => (
                        <article
                            key={card.key}
                            className="admin-card"
                            data-stat={card.key}
                        >
                            <p className="admin-card__label">{card.label}</p>
                            <p className="admin-card__value">{card.value}</p>
                            <p className="admin-card__hint">{card.hint}</p>
                        </article>
                    ))}
                </section>
            </main>
        </div>
    );
}
