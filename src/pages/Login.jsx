import { useState } from "react";
import { cerrarSesion, iniciarSesion } from "../data/auth";
import {
  registrarVisitante,
  restaurarPerfilVisitante,
  mensajeErrorAuth,
} from "../services/auth";
import { useAuth } from "../hooks/useAuth";
import logo from "../assets/WhatsApp Image 2026-12-01 at 8.42.58 PM.jpeg";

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
    return (
      <main className="grid min-h-screen place-items-center bg-gradient-to-br from-purple/20 via-paper to-paper p-6">
        <section className="w-full max-w-[440px] rounded-lg border border-line bg-surface p-9 shadow-xl shadow-purple/10 max-[480px]:px-[22px] max-[480px]:py-7">
          <img
            className="mx-auto mb-4 block h-[120px] w-full max-w-[360px] object-contain mix-blend-screen"
            src={logo}
            alt="PulsePass, acceso a conciertos y eventos"
          />
          <p className="mb-6 leading-relaxed text-muted">Verificando sesión...</p>
        </section>
      </main>
    );
  }

  if (user && (profileMissing || authError)) {
    return (
      <main className="grid min-h-screen place-items-center bg-gradient-to-br from-purple/20 via-paper to-paper p-6">
        <section className="w-full max-w-[440px] rounded-lg border border-line bg-surface px-[22px] py-7 shadow-xl shadow-purple/10 sm:p-9">
          <img
            className="mx-auto mb-4 block h-[120px] w-full max-w-[360px] object-contain mix-blend-screen"
            src={logo}
            alt="PulsePass, acceso a conciertos y eventos"
          />
          <p className="mb-2 inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">
            Recuperación de cuenta
          </p>
          <h1 className="mb-2 text-[1.8rem] font-bold leading-tight text-ink">
            {profileMissing ? "Restaura tu perfil" : "No se puede acceder"}
          </h1>
          <p className="mb-6 leading-normal text-muted">
            {profileMissing
              ? "Tu cuenta de acceso existe, pero falta su perfil. Puedes crear uno nuevo como visitante."
              : authError}
          </p>
          {profileMissing && (
            <form onSubmit={recuperarPerfil} className="grid gap-4">
              <label className="grid gap-[7px] text-[0.9rem] font-semibold text-ink">
                Nombre
                <input
                  type="text"
                  name="nombre"
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  autoComplete="name"
                  required
                  className="min-h-[44px] w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-ink focus:border-accent-dark focus:outline-3 focus:outline-accent-dark/30"
                />
              </label>
              <button
                type="submit"
                disabled={guardandoPerfil}
                className="mt-1 min-h-[46px] cursor-pointer rounded border border-magenta bg-magenta px-4 py-2 font-bold tracking-wide text-white uppercase transition-colors hover:border-magenta-dark hover:bg-magenta-dark disabled:opacity-60"
              >
                {guardandoPerfil ? "Restaurando..." : "Crear perfil de visitante"}
              </button>
            </form>
          )}
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-950/50 p-3 leading-[1.4] text-red-200"
            >
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={salir}
            className="mt-5 w-full cursor-pointer border-0 bg-transparent p-2 font-semibold text-accent hover:underline"
          >
            Cerrar sesión y usar otra cuenta
          </button>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="grid min-h-screen place-items-center bg-gradient-to-br from-purple/20 via-paper to-paper p-6">
        <section className="w-full max-w-[440px] rounded-lg border border-line bg-surface px-[22px] py-7 shadow-xl shadow-purple/10 sm:p-9">
          <img
            className="mx-auto mb-4 block h-[120px] w-full max-w-[360px] object-contain mix-blend-screen"
            src={logo}
            alt="PulsePass, acceso a conciertos y eventos"
          />
          <p className="mb-2 inline-block rounded-sm bg-accent px-2 py-1 text-[11px] font-bold tracking-wider text-accent-ink uppercase">
            Acceso a eventos
          </p>
          <h1 className="mb-2 text-[1.8rem] font-bold leading-tight text-ink">
            {registrando ? "Crear cuenta" : "Iniciar sesión"}
          </h1>
          <p className="mb-6 leading-normal text-muted">
            {registrando
              ? "Regístrate como visitante para reservar tus eventos."
              : "Ingresa con tu cuenta para continuar."}
          </p>
          <form
            onSubmit={
              registrando
                ? (event) => {
                    event.preventDefault();
                    crearCuenta();
                  }
                : entrar
            }
            className="grid gap-4"
          >
            {registrando && (
              <label className="grid gap-[7px] text-[0.9rem] font-semibold text-ink">
                Nombre
                <input
                  type="text"
                  name="nombre"
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  autoComplete="name"
                  required
                  className="min-h-[44px] w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-ink focus:border-accent-dark focus:outline-3 focus:outline-accent-dark/30"
                />
              </label>
            )}
            <label className="grid gap-[7px] text-[0.9rem] font-semibold text-ink">
              Correo electrónico
              <input
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                className="min-h-[44px] w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-ink focus:border-accent-dark focus:outline-3 focus:outline-accent-dark/30"
              />
            </label>
            <label className="grid gap-[7px] text-[0.9rem] font-semibold text-ink">
              Contraseña
              <input
                type="password"
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={registrando ? "new-password" : "current-password"}
                minLength="6"
                required
                className="min-h-[44px] w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-ink focus:border-accent-dark focus:outline-3 focus:outline-accent-dark/30"
              />
            </label>
            <button
              type="submit"
              className="mt-1 min-h-[46px] cursor-pointer rounded border border-magenta bg-magenta px-4 py-2 font-bold tracking-wide text-white uppercase transition-colors hover:border-magenta-dark hover:bg-magenta-dark"
            >
              {registrando ? "Crear cuenta" : "Entrar"}
            </button>
          </form>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-950/50 p-3 leading-[1.4] text-red-200"
            >
              {error}
            </p>
          )}
          {authError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-950/50 p-3 leading-[1.4] text-red-200"
            >
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setRegistrando((actual) => !actual);
              setError("");
            }}
            className="mt-5 w-full cursor-pointer border-0 bg-transparent p-2 font-bold tracking-wide text-ink uppercase hover:text-accent"
          >
            {registrando ? "Ya tengo una cuenta" : "Crear cuenta de visitante"}
          </button>
        </section>
      </main>
    );
  }

  return children;
}

export default Login;