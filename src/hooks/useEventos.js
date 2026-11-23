import { useEffect, useState } from "react";
import { cargarEvento } from "../services/eventos";

export function useEventos({ administrador = false, refreshToken = 0 } = {}) {
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let vigente = true;
    cargarEvento({ administrador })
      .then((lista) => {
        if (vigente) {
          setEventos(lista.sort((a, b) => (a.fecha || "").localeCompare(b.fecha || "")));
          setError("");
        }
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
  }, [administrador, refreshToken, revision]);

  function refrescar() {
    setError("");
    setCargando(true);
    setRevision((value) => value + 1);
  }

  return { eventos, cargando, error, refrescar };
}
