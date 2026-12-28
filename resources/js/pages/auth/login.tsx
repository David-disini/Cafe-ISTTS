import { Head, Link, useForm } from '@inertiajs/react';
import { CAFE_INFO } from '../../data/cafeData';
import './auth.css';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/login');
    };

    return (
        <div className="auth-page">
            <Head title="Login" />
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
                <p className="auth-card__eyebrow">Welcome back</p>
                <h1 className="auth-card__title">Sign in to your account</h1>
                <p className="auth-card__subtitle">
                    Masuk untuk melanjutkan pemesanan dan melihat koleksi
                    favorit Anda.
                </p>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    {errors.email && (
                        <p className="auth-error" role="alert">
                            {errors.email}
                        </p>
                    )}
                    {errors.password && (
                        <p className="auth-error" role="alert">
                            {errors.password}
                        </p>
                    )}

                    <div className="auth-field">
                        <label
                            className="auth-field__label"
                            htmlFor="login-email"
                        >
                            Email
                        </label>
                        <input
                            id="login-email"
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
                    </div>

                    <div className="auth-field">
                        <label
                            className="auth-field__label"
                            htmlFor="login-password"
                        >
                            Password
                        </label>
                        <input
                            id="login-password"
                            className="auth-input"
                            type="password"
                            name="password"
                            autoComplete="current-password"
                            placeholder="Masukkan password"
                            required
                            value={data.password}
                            aria-invalid={Boolean(errors.password)}
                            onChange={(event) =>
                                setData('password', event.target.value)
                            }
                        />
                    </div>

                    <button
                        className="auth-submit"
                        type="submit"
                        disabled={processing}
                    >
                        {processing ? 'Memproses...' : 'Login'}
                    </button>
                </form>

                <div className="auth-card__footer">
                    Belum punya akun?{' '}
                    <Link href="/register" className="auth-link">
                        Daftar sekarang
                    </Link>
                </div>
            </main>

            <p className="auth-page__note">
                © {CAFE_INFO.est} {CAFE_INFO.name} · {CAFE_INFO.tagline}
            </p>
        </div>
    );
}
