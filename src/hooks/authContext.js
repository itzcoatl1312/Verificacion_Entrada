
import { createContext, useEffect, useState } from "react";
import {
  escucharSesion,
  restaurarPerfilVisitante,
} from "../services/auth";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = escucharSesion(async (usuario) => {
      setUser(usuario);

      if (usuario) {
        try {
          const perfil = await restaurarPerfilVisitante(usuario.uid);
          setProfile(perfil);
        } catch (error) {
          console.error("Error cargando perfil:", error);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
