<<<<<<< Updated upstream
import { useState, useEffect } from "react";
import { registrar, iniciarSesion, escucharSesion } from "../data/auth";
=======
import LogoQR from "../components/LogoQR";
import { useState } from "react";
import { cerrarSesion, iniciarSesion } from "../data/auth";
import {
  registrarVisitante,
  restaurarPerfilVisitante,
  mensajeErrorAuth,
} from "../services/auth";
import { useAuth } from "../hooks/useAuth";
>>>>>>> Stashed changes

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

    if (revisando) return <p>Cargando...</p>

    if (!usuario) {
        return (
            <main>
                <h1>Login</h1>
                <form onSubmit={entrar}>
                    <input
                        type="email" name="email" id="email" value={email}
                        onChange={(e) => setEmail(e.target.value)} placeholder="Correo"
                    />
                    <input
                        type="password" name="password" id="password" value={password}
                        onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña"
                    />
                    <button type="submit">Entrar</button>
                    <button type="button" onClick={crearCuenta}>Crear cuenta</button>
                </form>
                {error && <p className="error">{error}</p>}
            </main>
        )
    }

<<<<<<< Updated upstream
    return children
=======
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
      <main className="grid min-h-screen place-items-center bg-[#16121f] p-6">
        <p className="rounded-[10px] bg-[#f3eef8] px-5 py-4 text-sm font-medium text-[#68468e] shadow-sm">
          Verificando sesión...
        </p>
      </main>
    );
  }

  if (user && (profileMissing || authError)) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#16121f] bg-[radial-gradient(ellipse_at_top_left,#4a3369_0,transparent_55%)] p-6">
        <section className="w-full max-w-[440px] anim-pop rounded-[20px] border border-[#cfc4dc] bg-[#f3eef8] px-[22px] py-7 shadow-[0_24px_64px_rgb(0_0_0/45%)] sm:p-9">
          <span className="font-display mb-7 flex items-center gap-3 text-[1.3rem] font-bold text-[#30283b]">
            <LogoQR className="h-11 w-11 rounded-xl" />
            Escaner QR
          </span>
          <p className="mb-2 text-[0.78rem] font-bold tracking-[0.08em] text-[#68468e] uppercase">
            Recuperación de cuenta
          </p>
          <h1 className="mb-2 text-[1.8rem] font-bold leading-tight text-[#30283b]">
            {profileMissing ? "Restaura tu perfil" : "No se puede acceder"}
          </h1>
          <p className="mb-6 leading-normal text-[#716b78]">
            {profileMissing
              ? "Tu cuenta de acceso existe, pero falta su perfil. Puedes crear uno nuevo como visitante."
              : authError}
          </p>
          {profileMissing && (
            <form onSubmit={recuperarPerfil} className="grid gap-4">
              <label className="grid gap-[7px] text-[0.9rem] font-semibold text-[#40384a]">
                Nombre
                <input
                  type="text"
                  name="nombre"
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  autoComplete="name"
                  required
                  className="min-h-[44px] w-full rounded-lg border border-[#d9d3df] px-3 py-2.5 text-[#30283b] focus:border-[#68468e] focus:outline-3 focus:outline-[#68468e]/15"
                />
              </label>
              <button
                type="submit"
                disabled={guardandoPerfil}
                className="mt-1 min-h-[46px] cursor-pointer rounded-lg border-0 bg-[#1f1a2b] font-bold text-white transition-colors hover:bg-[#3a2d54] disabled:opacity-60"
              >
                {guardandoPerfil ? "Restaurando..." : "Crear perfil de visitante"}
              </button>
            </form>
          )}
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-[#fff0ef] p-3 leading-[1.4] text-[#a12e29]"
            >
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={salir}
            className="mt-5 w-full cursor-pointer border-0 bg-transparent p-2 font-semibold text-[#68468e] hover:underline"
          >
            Cerrar sesión y usar otra cuenta
          </button>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#16121f] bg-[radial-gradient(ellipse_at_top_left,#4a3369_0,transparent_55%)] p-6">
        <section className="w-full max-w-[440px] anim-pop rounded-[20px] border border-[#cfc4dc] bg-[#f3eef8] px-[22px] py-7 shadow-[0_24px_64px_rgb(0_0_0/45%)] sm:p-9">
          <span className="font-display mb-7 flex items-center gap-3 text-[1.3rem] font-bold text-[#30283b]">
            <LogoQR className="h-11 w-11 rounded-xl" />
            Escaner QR
          </span>
          <p className="mb-2 text-[0.78rem] font-bold tracking-[0.08em] text-[#68468e] uppercase">
            Verificación de entrada
          </p>
          <h1 className="mb-2 text-[1.8rem] font-bold leading-tight text-[#30283b]">
            {registrando ? "Crear cuenta" : "Iniciar sesión"}
          </h1>
          <p className="mb-6 leading-normal text-[#716b78]">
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
              <label className="grid gap-[7px] text-[0.9rem] font-semibold text-[#40384a]">
                Nombre
                <input
                  type="text"
                  name="nombre"
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  autoComplete="name"
                  required
                  className="min-h-[44px] w-full rounded-lg border border-[#d9d3df] px-3 py-2.5 text-[#30283b] focus:border-[#68468e] focus:outline-3 focus:outline-[#68468e]/15"
                />
              </label>
            )}
            <label className="grid gap-[7px] text-[0.9rem] font-semibold text-[#40384a]">
              Correo electrónico
              <input
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                className="min-h-[44px] w-full rounded-lg border border-[#d9d3df] px-3 py-2.5 text-[#30283b] focus:border-[#68468e] focus:outline-3 focus:outline-[#68468e]/15"
              />
            </label>
            <label className="grid gap-[7px] text-[0.9rem] font-semibold text-[#40384a]">
              Contraseña
              <input
                type="password"
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={registrando ? "new-password" : "current-password"}
                minLength="6"
                required
                className="min-h-[44px] w-full rounded-lg border border-[#d9d3df] px-3 py-2.5 text-[#30283b] focus:border-[#68468e] focus:outline-3 focus:outline-[#68468e]/15"
              />
            </label>
            <button
              type="submit"
              className="mt-1 min-h-[46px] cursor-pointer rounded-lg border-0 bg-[#1f1a2b] font-bold text-white transition-colors hover:bg-[#3a2d54]"
            >
              {registrando ? "Crear cuenta" : "Entrar"}
            </button>
          </form>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-[#fff0ef] p-3 leading-[1.4] text-[#a12e29]"
            >
              {error}
            </p>
          )}
          {authError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-[#fff0ef] p-3 leading-[1.4] text-[#a12e29]"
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
            className="mt-5 w-full cursor-pointer border-0 bg-transparent p-2 font-semibold text-[#68468e] hover:underline"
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