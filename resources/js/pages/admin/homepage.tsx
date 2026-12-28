import { Head, Link, usePage } from "@inertiajs/react";
import "./homepage.css";

interface AdminHomepageProps {
    totalUser: number;
    member: number;
    totalMenu: number;
    user: Array<{
        id: number;
        name: string;
        email: string;
        role: string;
        status?: string | null;
    }>;
}

export default function AdminHomepage({
    totalUser,
    member,
    totalMenu,
    user,
}: AdminHomepageProps) {
    const { auth, flash } = usePage().props;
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
            value: member,
            hint: "Customer dengan membership",
        },
        {
            key: "total-menu",
            label: "Total Menu",
            value: totalMenu,
            hint: "Menu yang dimiliki oleh Cafe",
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
                {flash.pesan && (
                    <div className="admin-flash" role="status">
                        {flash.pesan}
                    </div>
                )}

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
                <section className="admin-users" aria-label="Daftar user">
                    <h1>Tabel User</h1>
                    <p>Tempat untuk mengedit data user atau hapus akun user</p>
                    <form className="admin-users__form" action="" method="post">
                        <button className="admin-users__add" type="submit">
                            Tambah User
                        </button>
                    </form>
                    <div className="admin-users__table-wrap">
                        <table className="admin-users__table">
                            <thead>
                                <tr>
                                    <th>Nama</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {user.map((u) => (
                                    <tr key={u.id}>
                                        <td>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td>{u.role}</td>
                                        <td>{u.status ?? "Aktif"}</td>
                                        <td>
                                            <span>Edit</span>{" "}
                                            <Link
                                                href={`/hapus/${u.id}`}
                                                className="admin-users__delete"
                                            >
                                                Hapus
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}
