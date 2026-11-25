import { useCallback, useEffect, useState } from "react";
import { cargarEvento } from "../services/eventos";

export function useEventos({ incluirPrivados = false, refreshToken = 0 } = {}) {
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const recargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      setEventos(await cargarEvento({ incluirPrivados }));
    } catch (errorCarga) {
      setError(errorCarga.message || "No fue posible cargar los eventos.");
    } finally {
      setCargando(false);
    }
  }, [incluirPrivados]);

  useEffect(() => {
    let vigente = true;
    cargarEvento({ incluirPrivados })
      .then((lista) => {
        if (!vigente) return;
        setEventos(lista);
        setError("");
      })
      .catch((errorCarga) => {
        if (vigente) setError(errorCarga.message || "No fue posible cargar los eventos.");
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [incluirPrivados, refreshToken]);

  return { eventos, cargando, error, recargar };
}
