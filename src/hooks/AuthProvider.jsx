import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db, firebaseReady } from "../firebase";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileMissing, setProfileMissing] = useState(false);
  const [loading, setLoading] = useState(firebaseReady);
  const [authError, setAuthError] = useState(firebaseReady ? "" : "Firebase no está configurado. Revisa las variables VITE_FIREBASE_*.");

  useEffect(() => {
    if (!firebaseReady || !auth || !db) return undefined;
    let dejarDeEscucharPerfil;
    const dejarDeEscucharAuth = onAuthStateChanged(auth, (currentUser) => {
      dejarDeEscucharPerfil?.();
      dejarDeEscucharPerfil = undefined;
      setUser(currentUser);
      setProfile(null);
      setProfileMissing(false);
      setAuthError("");

      if (!currentUser) {
        setLoading(false);
        return;
      }

      setLoading(true);
      dejarDeEscucharPerfil = onSnapshot(doc(db, "usuarios", currentUser.uid), (snapshot) => {
        if (auth.currentUser?.uid !== currentUser.uid) return;
        if (!snapshot.exists()) {
          setProfileMissing(true);
          setAuthError("La cuenta no tiene un perfil asignado. Contacta al administrador.");
        } else {
          setProfileMissing(false);
          const currentProfile = snapshot.data();
          if (currentProfile.estado !== true) {
            setAuthError("La cuenta está desactivada. Contacta al administrador.");
          } else if (!["administrador", "validador", "visitante"].includes(currentProfile.rol)) {
            setAuthError("La cuenta no tiene un rol válido. Contacta al administrador.");
          } else {
            setProfile({ ...currentProfile, uid: currentUser.uid });
            setAuthError("");
          }
        }
        setLoading(false);
      }, (error) => {
        if (auth.currentUser?.uid !== currentUser.uid) return;
        setProfileMissing(false);
        setAuthError(error.message || "No fue posible consultar el perfil de la cuenta.");
        setLoading(false);
      });
    });

    return () => {
      dejarDeEscucharPerfil?.();
      dejarDeEscucharAuth();
    };
  }, []);

  const value = useMemo(() => ({ user, profile, role: profile?.rol ?? null, loading, authError, profileMissing }), [user, profile, loading, authError, profileMissing]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
