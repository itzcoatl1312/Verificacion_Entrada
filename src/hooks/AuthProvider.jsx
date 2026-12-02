import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db, firebaseReady } from "../firebase";
import { perfilActivo } from "../logic/usuario";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(firebaseReady);
  const [authError, setAuthError] = useState(
    firebaseReady ? "" : "Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.",
  );

  useEffect(() => {
    if (!firebaseReady || !auth || !db) return undefined;

    let dejarDeEscucharPerfil;
    let temporizadorPerfil;
    const dejarDeEscucharAuth = onAuthStateChanged(auth, (currentUser) => {
      dejarDeEscucharPerfil?.();
      dejarDeEscucharPerfil = undefined;
      clearTimeout(temporizadorPerfil);
      temporizadorPerfil = undefined;
      setUser(currentUser);
      setProfile(null);

      if (!currentUser) {
        setLoading(false);
        return;
      }

      setAuthError("");
      setLoading(true);
      let sesionRechazada = false;
      const rechazarSesion = (mensaje) => {
        setProfile(null);
        setAuthError(mensaje);
        setLoading(false);
        if (sesionRechazada) return;
        sesionRechazada = true;
        signOut(auth).catch((error) => {
          setAuthError(`${mensaje} No se pudo cerrar la sesión: ${error.message}`);
        });
      };

      dejarDeEscucharPerfil = onSnapshot(
        doc(db, "usuarios", currentUser.uid),
        { includeMetadataChanges: true },
        (snapshot) => {
          if (auth.currentUser?.uid !== currentUser.uid) return;

          setProfile(null);
          if (!snapshot.exists()) {
            if (snapshot.metadata.fromCache) return;
            if (!temporizadorPerfil) {
              temporizadorPerfil = setTimeout(() => {
                if (auth.currentUser?.uid === currentUser.uid) {
                  rechazarSesion("No existe tu perfil en Firebase. Contacta al administrador.");
                }
              }, 3000);
            }
          } else {
            if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return;
            clearTimeout(temporizadorPerfil);
            temporizadorPerfil = undefined;
            const datosPerfil = snapshot.data();
            if (datosPerfil.estado !== true) {
              rechazarSesion("La cuenta está desactivada. Contacta al administrador.");
            } else if (!perfilActivo(datosPerfil)) {
              rechazarSesion("El perfil no tiene un rol válido. Contacta al administrador.");
            } else {
              setProfile({ ...datosPerfil, uid: currentUser.uid });
              setAuthError("");
              setLoading(false);
            }
          }
        },
        (error) => {
          if (auth.currentUser?.uid !== currentUser.uid) return;
          setProfile(null);
          setAuthError(error.message || "No fue posible consultar el perfil en Firestore.");
          setLoading(false);
        },
      );
    }, (error) => {
      setAuthError(error.message || "No fue posible comprobar la sesión.");
      setLoading(false);
    });

    return () => {
      clearTimeout(temporizadorPerfil);
      dejarDeEscucharPerfil?.();
      dejarDeEscucharAuth();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, authError }}>
      {children}
    </AuthContext.Provider>
  );
}
