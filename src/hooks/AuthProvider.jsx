import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db, firebaseReady } from "../firebase";
import { AuthContext } from "./authContext";
const rolesValidos = ["administrador", "validador", "visitante"];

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
    const dejarDeEscucharAuth = onAuthStateChanged(auth, (currentUser) => {
      dejarDeEscucharPerfil?.();
      dejarDeEscucharPerfil = undefined;
      setUser(currentUser);
      setProfile(null);
      setAuthError("");

      if (!currentUser) {
        setLoading(false);
        return;
      }

      setLoading(true);
      dejarDeEscucharPerfil = onSnapshot(
        doc(db, "usuarios", currentUser.uid),
        (snapshot) => {
          if (auth.currentUser?.uid !== currentUser.uid) return;

          setProfile(null);
          if (!snapshot.exists()) {
            setAuthError(`No existe el perfil usuarios/${currentUser.uid}. Configúralo en Firebase.`);
          } else {
            const datosPerfil = snapshot.data();
            if (datosPerfil.estado !== true) {
              setAuthError("La cuenta está desactivada. Contacta al administrador.");
            } else if (!rolesValidos.includes(datosPerfil.rol)) {
              setAuthError("El perfil no tiene un rol válido. Configúralo en Firebase.");
            } else {
              setProfile({ ...datosPerfil, uid: currentUser.uid });
            }
          }
          setLoading(false);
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
