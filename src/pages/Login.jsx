import { useState, useEffect } from "react";
import { registrar, iniciarSesion, escucharSesion } from "../data/auth";
import "../Login.css";

function Login({ children }) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [usuario, setUsuario] = useState(null)
    const [revisando, setRevisando] = useState(true)

    useEffect(() => {
        const dejarDeEscuchar = escucharSesion((user) => {
            setUsuario(user)
            setRevisando(false)
        })
        return dejarDeEscuchar
    }, [])

    async function entrar(e) {
        e.preventDefault()
        setError('')
        try {
            await iniciarSesion(email, password)
        } catch (err) {
            setError(err.code)
        }
    }

    async function crearCuenta() {
        setError('')
        try {
            await registrar(email, password)
        } catch (err) {
            setError(err.code)
        }
    }

    if (revisando) {
        return (
            <main className="login-page">
                <section className="login-card" aria-live="polite">
                    <span className="catalogo-eyebrow">Patito</span>
                    <p className="login-description">Cargando...</p>
                </section>
            </main>
        )
    }

    if (!usuario) {
        return (
            <main className="login-page">
                <section className="login-card">
                    <span className="catalogo-eyebrow">Acceso a eventos</span>
                    <h1 className="login-title">Patito</h1>
                    <p className="login-description">Inicia sesión para continuar.</p>
                    <form onSubmit={entrar} className="login-form">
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
                            autoComplete="current-password"
                            required
                            className="login-input"
                        />
                        <div className="login-actions">
                            <button type="submit" className="login-button">Entrar</button>
                            <button type="button" onClick={crearCuenta} className="login-button login-button--secondary">
                                Crear cuenta
                            </button>
                        </div>
                    </form>
                    {error && <p role="alert" className="login-error">{error}</p>}
                </section>
            </main>
        )
    }

    return children
}

export default Login