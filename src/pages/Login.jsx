import { useState } from "react";
import { cerrarSesion, iniciarSesion, registrarVisitante } from "../services/auth";
import { useAuth } from "../hooks/useAuth";
<<<<<<< Updated upstream
import "../Login.css";

const mensajesError = {
  "auth/email-already-in-use": "Ya existe una cuenta con ese correo.",
  "auth/invalid-credential": "El correo o la contraseña no son correctos.",
  "auth/invalid-email": "El formato del correo no es válido.",
  "auth/network-request-failed": "No hay conexión. Revisa tu internet e inténtalo de nuevo.",
  "auth/operation-not-allowed": "El inicio de sesión por correo y contraseña no está habilitado en Firebase.",
  "auth/too-many-requests": "Se hicieron demasiados intentos. Espera un momento e inténtalo de nuevo.",
  "auth/user-disabled": "Esta cuenta está deshabilitada en Firebase.",
  "auth/user-not-found": "No existe una cuenta con ese correo.",
  "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
  "auth/wrong-password": "El correo o la contraseña no son correctos.",
};

function traducirError(error) {
  if (mensajesError[error.code]) return mensajesError[error.code];
  if (error.message?.startsWith("Firebase no está configurado")) return error.message;
  if (error.message === "Escribe tu nombre para crear la cuenta.") return error.message;
  if (error.code === "permission-denied" || error.code === "firestore/permission-denied") {
    return "Firebase no permitió guardar el perfil. Revisa las reglas de Firestore.";
  }
  return "No fue posible completar la solicitud. Revisa tus datos e inténtalo de nuevo.";
}
=======
import logo from "../assets/Guerreros_ Música, Boletos y Ritmo.png";
>>>>>>> Stashed changes

function Login({ children }) {
  const { user, profile, loading, authError } = useAuth();
  const [modoRegistro, setModoRegistro] = useState(false);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(event) {
    event.preventDefault();
    setError("");
    setEnviando(true);
    try {
      if (modoRegistro) {
        await registrarVisitante({ nombre, email, password });
      } else {
        await iniciarSesion(email, password);
      }
    } catch (errorAuth) {
      setError(traducirError(errorAuth));
    } finally {
      setEnviando(false);
    }
  }

  async function salir() {
    setError("");
    try {
      await cerrarSesion();
    } catch (errorAuth) {
      setError(errorAuth.message || "No fue posible cerrar sesión.");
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
    );
  }

  if (user && profile) return children;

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
    );
  }

<<<<<<< Updated upstream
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
                onChange={(event) => setNombre(event.target.value)}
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
            onChange={(event) => setEmail(event.target.value)}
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
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Contraseña"
            autoComplete={modoRegistro ? "new-password" : "current-password"}
            minLength={modoRegistro ? 6 : undefined}
            required
            className="login-input"
          />
          <div className="login-actions">
            <button type="submit" disabled={enviando} className="login-button">
              {enviando ? "Un momento..." : modoRegistro ? "Crear cuenta de visitante" : "Entrar"}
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
  );
=======
    if (user && (profileMissing || authError)) {
        return (
            <main className="login-page">
                <section className="login-card">
                    <img className="login-brand" src={logo} alt="Warriors, boletos para conciertos" />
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
                    <img className="login-brand" src={logo} alt="Warriors, boletos para conciertos" />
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
>>>>>>> Stashed changes
}

export default Login