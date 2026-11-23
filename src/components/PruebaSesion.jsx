import { useAuth } from "../hooks/useAuth";

export default function PruebaSesion() {
  const { user, profile, loading, authError } = useAuth();

  if (loading || !user) return null;

  return (
    <aside className={profile ? "catalogo-demo" : "catalogo-error"} aria-live="polite">
      {profile ? (
        <>
          <strong>Sesión verificada</strong>
          <span>Correo: {user.email}</span>
          <span>UID: {user.uid}</span>
          <span>Rol: {profile.rol}</span>
          <span>Perfil activo en usuarios/{user.uid}</span>
        </>
      ) : (
        <span>{authError || "La sesión no tiene un perfil válido en Firestore."}</span>
      )}
    </aside>
  );
}
