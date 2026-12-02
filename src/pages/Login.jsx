import { useState } from "react";
import { cerrarSesion, iniciarSesion, registrarVisitante } from "../services/auth";
import { useAuth } from "../hooks/useAuth";
import logo from "../assets/WhatsApp Image 2026-12-01 at 8.42.58 PM.jpeg";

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
      <main className="grid min-h-screen place-items-center bg-gradient-to-br from-purple/20 via-paper to-paper p-6 max-[720px]:items-start">
        <section className="w-full max-w-[440px] rounded-lg border border-line bg-surface p-9 shadow-xl shadow-purple/10 max-[480px]:px-[22px] max-[480px]:py-7" aria-live="polite">
          <img className="mx-auto mb-4 block h-[140px] w-full max-w-[360px] object-cover object-[center_38%] mix-blend-screen" src={logo} alt="PulsePass, acceso a conciertos y eventos" />
          <p className="mb-6 leading-relaxed text-muted">Cargando...</p>
        </section>
      </main>
    );
  }

  if (user && profile) return children;

  if (user) {
    return (
      <main className="grid min-h-screen place-items-center bg-gradient-to-br from-purple/20 via-paper to-paper p-6 max-[720px]:items-start">
        <section className="w-full max-w-[440px] rounded-lg border border-line bg-surface p-9 shadow-xl shadow-purple/10 max-[480px]:px-[22px] max-[480px]:py-7">
          <img className="mx-auto mb-4 block h-[140px] w-full max-w-[360px] object-cover object-[center_38%] mix-blend-screen" src={logo} alt="PulsePass, acceso a conciertos y eventos" />
          <span className="mb-2 inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">Acceso a eventos</span>
          <h1 className="my-2 text-3xl">Perfil sin permisos</h1>
          <p className="mb-6 leading-relaxed text-muted">
            {error || authError || "Configura un rol válido en Firebase para continuar."}
          </p>
          <button type="button" onClick={salir} className="min-h-[42px] rounded border border-magenta bg-magenta px-4 py-2 font-bold tracking-wide text-white uppercase transition-colors hover:border-magenta-dark hover:bg-magenta-dark">
            Cerrar sesión
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-purple/20 via-paper to-paper p-6 max-[720px]:items-start">
      <section className="w-full max-w-[440px] rounded-lg border border-line bg-surface p-9 shadow-xl shadow-purple/10 max-[480px]:px-[22px] max-[480px]:py-7">
        <img className="mx-auto mb-4 block h-[140px] w-full max-w-[360px] object-cover object-[center_38%] mix-blend-screen" src={logo} alt="PulsePass, acceso a conciertos y eventos" />
        <span className="mb-2 inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">Acceso a eventos</span>
        <h1 className="my-2 text-3xl">{modoRegistro ? "Crear cuenta" : "Iniciar sesión"}</h1>
        <p className="mb-6 leading-relaxed text-muted">
          {modoRegistro ? "Regístrate para reservar boletos como visitante." : "Inicia sesión para continuar."}
        </p>
        {(error || authError) && (
          <p role="alert" className="mt-4 rounded-lg bg-red-950/50 px-3.5 py-3 text-sm text-red-200">{error || authError}</p>
        )}
        <form onSubmit={entrar} className="grid gap-2.5">
          {modoRegistro && (
            <>
              <label className="mt-1.5 text-sm font-semibold text-ink" htmlFor="nombre">Nombre</label>
              <input
                type="text"
                name="nombre"
                id="nombre"
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                autoComplete="name"
                required
                className="min-h-11 w-full rounded border border-line bg-surface px-3 py-2.5 text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
              />
            </>
          )}
          <label className="mt-1.5 text-sm font-semibold text-ink" htmlFor="email">Correo</label>
          <input
            type="email"
            name="email"
            id="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Correo"
            autoComplete="email"
            required
            className="min-h-11 w-full rounded border border-line bg-surface px-3 py-2.5 text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
          <label className="mt-1.5 text-sm font-semibold text-ink" htmlFor="password">Contraseña</label>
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
            className="min-h-11 w-full rounded border border-line bg-surface px-3 py-2.5 text-ink focus:border-accent-dark focus:outline-2 focus:outline-accent-dark"
          />
          <div className="mt-3 flex flex-wrap gap-2.5 max-[480px]:flex-col">
            <button type="submit" disabled={enviando} className="min-h-[42px] rounded border border-magenta bg-magenta px-4 py-2 font-bold tracking-wide text-white uppercase transition-colors hover:border-magenta-dark hover:bg-magenta-dark disabled:cursor-not-allowed disabled:opacity-60">
              {enviando ? "Un momento..." : modoRegistro ? "Crear cuenta de visitante" : "Entrar"}
            </button>
            <button
              type="button"
              disabled={enviando}
              onClick={() => {
                setModoRegistro((actual) => !actual);
                setError("");
              }}
              className="min-h-[42px] rounded border border-line bg-surface px-4 py-2 font-bold tracking-wide text-ink uppercase transition-colors hover:border-accent hover:bg-paper disabled:cursor-not-allowed disabled:opacity-60"
            >
              {modoRegistro ? "Ya tengo cuenta" : "Crear cuenta"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default Login