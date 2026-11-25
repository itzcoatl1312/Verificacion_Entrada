import { useState } from "react";
import { cerrarSesion, iniciarSesion, registrarVisitante } from "../data/auth";
import { useAuth } from "../hooks/useAuth";
import "../Login.css";

function Login({ children }) {
    const { user, profile, loading, authError } = useAuth();
    const [modoRegistro, setModoRegistro] = useState(false)
    const [nombre, setNombre] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    async function entrar(e) {
        e.preventDefault()
        setError('')
        setEnviando(true)
        try {
            if (modoRegistro) {
                await registrarVisitante({ nombre, email, password })
            } else {
                await iniciarSesion(email, password)
            }
        } catch (err) {
            setError(err.code || err.message || "No fue posible iniciar sesión.")
        } finally {
            setEnviando(false)
        }
    }

    async function salir() {
        setError('')
        try {
            await cerrarSesion()
        } catch (err) {
            setError(err.message || "No fue posible cerrar sesión.")
        }
    }

    if (loading) {
        return (
            <main className="login-page">
                <section className="login-card" aria-live="polite">
                    <span className="catalogo-eyebrow">Patito</span>
                    <p className="login-description">Cargando...</p>
                </section>
            </main>
        )
    }

    if (user && profile) return children

    if (user) {
        return (
            <main className="login-page">
                <section className="login-card">
                    <span className="catalogo-eyebrow">Acceso a eventos</span>
                    <h1 className="login-title">Perfil sin permisos</h1>
                    <p className="login-description">
                        {error || authError || "Configura un rol válido en Firebase para continuar."}
                    </p>
                    <button type="button" onClick={salir} className="login-button">
                        Cerrar sesión
                    </button>
                </section>
            </main>
        )
    }

    if (!user) {
        return (
            <main className="login-page">
                <section className="login-card">
                    <span className="catalogo-eyebrow">Acceso a eventos</span>
                    <h1 className="login-title">{modoRegistro ? "Crear cuenta" : "Patito"}</h1>
                    <p className="login-description">
                        {modoRegistro ? "Regístrate para reservar boletos como visitante." : "Inicia sesión para continuar."}
                    </p>
                    {(error || authError) && (
                        <p role="alert" className="login-error">{error || authError}</p>
                    )}
                    <form onSubmit={entrar} className="login-form">
                        {modoRegistro && (
                            <>
                                <label className="login-label" htmlFor="nombre">Nombre</label>
                                <input
                                    type="text"
                                    name="nombre"
                                    id="nombre"
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                    autoComplete="name"
                                    required
                                    className="login-input"
                                />
                            </>
                        )}
                        <label className="login-label" htmlFor="email">Correo</label>
                        <input
                            type="email"
                            name="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Correo"
                            autoComplete="email"
                            required
                            className="login-input"
                        />
                        <label className="login-label" htmlFor="password">Contraseña</label>
                        <input
                            type="password"
                            name="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Contraseña"
                            autoComplete={modoRegistro ? "new-password" : "current-password"}
                            minLength={modoRegistro ? 6 : undefined}
                            required
                            className="login-input"
                        />
                        <div className="login-actions">
                            <button type="submit" disabled={enviando} className="login-button">
                                {enviando
                                    ? "Un momento..."
                                    : modoRegistro ? "Crear cuenta de visitante" : "Entrar"}
                            </button>
                            <button
                                type="button"
                                disabled={enviando}
                                onClick={() => {
                                    setModoRegistro((actual) => !actual);
                                    setError("");
                                }}
                                className="login-button login-button--secondary"
                            >
                                {modoRegistro ? "Ya tengo cuenta" : "Crear cuenta"}
                            </button>
                        </div>
                    </form>
                </section>
            </main>
        )
    }
}

export default Login