import { useState } from "react";
import { cerrarSesion, iniciarSesion } from "../data/auth";
import { registrarVisitante, restaurarPerfilVisitante, mensajeErrorAuth } from "../services/auth";
import { useAuth } from "../hooks/useAuth";

function Login({ children }) {
    const { user, loading, authError, profileMissing } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [nombre, setNombre] = useState("");
    const [error, setError] = useState("");
    const [registrando, setRegistrando] = useState(false);
    const [guardandoPerfil, setGuardandoPerfil] = useState(false);

    async function entrar(e) {
        e.preventDefault();
        setError("");
        try {
            await iniciarSesion(email, password);
        } catch (err) {
            setError(mensajeErrorAuth(err));
        }
    }

    async function crearCuenta() {
        setError("");
        try {
            await registrarVisitante({ email, password, nombre });
        } catch (err) {
            setError(mensajeErrorAuth(err));
        }
    }

    async function recuperarPerfil(event) {
        event.preventDefault();
        setError("");
        setGuardandoPerfil(true);
        try {
            await restaurarPerfilVisitante(nombre);
        } catch (err) {
            setError(mensajeErrorAuth(err));
        } finally {
            setGuardandoPerfil(false);
        }
    }

    async function salir() {
        setError("");
        try {
            await cerrarSesion();
        } catch (err) {
            setError(mensajeErrorAuth(err));
        }
    }

    if (loading) {
        return <main className="login-page"><p className="login-loading">Verificando sesión...</p></main>;
    }

    if (user && (profileMissing || authError)) {
        return (
            <main className="login-page">
                <section className="login-card">
                    <span className="login-brand">Escaner QR</span>
                    <p className="login-eyebrow">Recuperación de cuenta</p>
                    <h1>{profileMissing ? "Restaura tu perfil" : "No se puede acceder"}</h1>
                    <p className="login-description">
                        {profileMissing
                            ? "Tu cuenta de acceso existe, pero falta su perfil. Puedes crear uno nuevo como visitante."
                            : authError}
                    </p>
                    {profileMissing && (
                        <form onSubmit={recuperarPerfil}>
                            <label className="login-field">
                                Nombre
                                <input
                                    type="text"
                                    name="nombre"
                                    value={nombre}
                                    onChange={(event) => setNombre(event.target.value)}
                                    autoComplete="name"
                                    required
                                />
                            </label>
                            <button type="submit" className="login-submit" disabled={guardandoPerfil}>
                                {guardandoPerfil ? "Restaurando..." : "Crear perfil de visitante"}
                            </button>
                        </form>
                    )}
                    {error && <p role="alert" className="login-error">{error}</p>}
                    <button type="button" className="login-toggle" onClick={salir}>
                        Cerrar sesión y usar otra cuenta
                    </button>
                </section>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="login-page">
                <section className="login-card">
                    <span className="login-brand">Escaner QR</span>
                    <p className="login-eyebrow">Verificación de entrada</p>
                    <h1>{registrando ? "Crear cuenta" : "Iniciar sesión"}</h1>
                    <p className="login-description">
                        {registrando
                            ? "Regístrate como visitante para reservar tus eventos."
                            : "Ingresa con tu cuenta para continuar."}
                    </p>
                    <form onSubmit={registrando ? (event) => { event.preventDefault(); crearCuenta(); } : entrar}>
                        {registrando && (
                            <label className="login-field">
                                Nombre
                                <input
                                    type="text"
                                    name="nombre"
                                    value={nombre}
                                    onChange={(event) => setNombre(event.target.value)}
                                    autoComplete="name"
                                    required
                                />
                            </label>
                        )}
                        <label className="login-field">
                            Correo electrónico
                            <input
                                type="email"
                                name="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                autoComplete="email"
                                required
                            />
                        </label>
                        <label className="login-field">
                            Contraseña
                            <input
                                type="password"
                                name="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                autoComplete={registrando ? "new-password" : "current-password"}
                                minLength="6"
                                required
                            />
                        </label>
                        <button type="submit" className="login-submit">
                            {registrando ? "Crear cuenta" : "Entrar"}
                        </button>
                    </form>
                    {error && <p role="alert" className="login-error">{error}</p>}
                    {authError && <p role="alert" className="login-error">{authError}</p>}
                    <button
                        type="button"
                        className="login-toggle"
                        onClick={() => {
                            setRegistrando((actual) => !actual);
                            setError("");
                        }}
                    >
                        {registrando ? "Ya tengo una cuenta" : "Crear cuenta de visitante"}
                    </button>
                </section>
            </main>
        );
    }

    return children;
}

export default Login