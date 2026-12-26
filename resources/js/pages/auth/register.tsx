import { Head, Link, useForm } from '@inertiajs/react';
import { CAFE_INFO } from '../../data/cafeData';
import './auth.css';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/register');
    };

    return (
        <div className="auth-page">
            <Head title="Daftar" />
            <div className="auth-page__glow" aria-hidden="true" />

            <Link href="/" className="auth-brand">
                <span className="auth-brand__mark" aria-hidden="true">
                    {CAFE_INFO.monogram}
                </span>
                <span className="auth-brand__text">
                    <span className="auth-brand__name">{CAFE_INFO.name}</span>
                    <span className="auth-brand__tagline">
                        {CAFE_INFO.tagline}
                    </span>
                </span>
            </Link>

            <main className="auth-card">
                <p className="auth-card__eyebrow">Join us</p>
                <h1 className="auth-card__title">Buat akun baru</h1>
                <p className="auth-card__subtitle">
                    Daftar untuk menikmati pemesanan lebih cepat dan mengumpulkan
                    poin setiap kunjungan.
                </p>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="auth-field">
                        <label
                            className="auth-field__label"
                            htmlFor="register-name"
                        >
                            Nama lengkap
                        </label>
                        <input
                            id="register-name"
                            className="auth-input"
                            type="text"
                            name="name"
                            autoComplete="name"
                            placeholder="Nama Anda"
                            required
                            value={data.name}
                            aria-invalid={Boolean(errors.name)}
                            onChange={(event) =>
                                setData('name', event.target.value)
                            }
                        />
                        {errors.name && (
                            <p className="auth-error" role="alert">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="auth-field">
                        <label
                            className="auth-field__label"
                            htmlFor="register-email"
                        >
                            Email
                        </label>
                        <input
                            id="register-email"
                            className="auth-input"
                            type="email"
                            name="email"
                            autoComplete="email"
                            placeholder="nama@email.com"
                            required
                            value={data.email}
                            aria-invalid={Boolean(errors.email)}
                            onChange={(event) =>
                                setData('email', event.target.value)
                            }
                        />
                        {errors.email && (
                            <p className="auth-error" role="alert">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    <div className="auth-field">
                        <label
                            className="auth-field__label"
                            htmlFor="register-phone"
                        >
                            No. telepon <span className="auth-optional">(opsional)</span>
                        </label>
                        <input
                            id="register-phone"
                            className="auth-input"
                            type="tel"
                            name="phone"
                            autoComplete="tel"
                            placeholder="08xxxxxxxxxx"
                            value={data.phone}
                            aria-invalid={Boolean(errors.phone)}
                            onChange={(event) =>
                                setData('phone', event.target.value)
                            }
                        />
                        {errors.phone && (
                            <p className="auth-error" role="alert">
                                {errors.phone}
                            </p>
                        )}
                    </div>

                    <div className="auth-field">
                        <label
                            className="auth-field__label"
                            htmlFor="register-password"
                        >
                            Password
                        </label>
                        <input
                            id="register-password"
                            className="auth-input"
                            type="password"
                            name="password"
                            autoComplete="new-password"
                            placeholder="Minimal 8 karakter"
                            required
                            value={data.password}
                            aria-invalid={Boolean(errors.password)}
                            onChange={(event) =>
                                setData('password', event.target.value)
                            }
                        />
                        {errors.password && (
                            <p className="auth-error" role="alert">
                                {errors.password}
                            </p>
                        )}
                    </div>

                    <div className="auth-field">
                        <label
                            className="auth-field__label"
                            htmlFor="register-password-confirmation"
                        >
                            Konfirmasi password
                        </label>
                        <input
                            id="register-password-confirmation"
                            className="auth-input"
                            type="password"
                            name="password_confirmation"
                            autoComplete="new-password"
                            placeholder="Ulangi password"
                            required
                            value={data.password_confirmation}
                            aria-invalid={Boolean(errors.password_confirmation)}
                            onChange={(event) =>
                                setData(
                                    'password_confirmation',
                                    event.target.value,
                                )
                            }
                        />
                    </div>

                    <button
                        className="auth-submit"
                        type="submit"
                        disabled={processing}
                    >
                        {processing ? 'Membuat akun...' : 'Daftar'}
                    </button>
                </form>

                <div className="auth-card__footer">
                    Sudah punya akun?{' '}
                    <Link href="/login" className="auth-link">
                        Login di sini
                    </Link>
                </div>
            </main>

            <p className="auth-page__note">
                © {CAFE_INFO.est} {CAFE_INFO.name} · {CAFE_INFO.tagline}
            </p>
        </div>
    );
}
