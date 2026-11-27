import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { QRCodeSVG } from "qrcode.react";
import { db } from "../firebase";

export default function MisBoletos() {
  const [boletos, setBoletos] = useState([]);
  const [error, setError] = useState("");
  const [verAnteriores, setVerAnteriores] = useState(false);
  const [boletoSeleccionadoId, setBoletoSeleccionadoId] = useState(null);
  const nombre = localStorage.getItem("visitanteNombre") || "";

  useEffect(() => {
    if (!nombre) {
      setBoletos([]);
      return;
    }

    if (!db) {
      setError("Firebase no está configurado.");
      return;
    }

    setError("");
    const q = query(
      collection(db, "boletos"),
      where("usuarioId", "==", nombre)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const lista = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setBoletos(lista);
      },
      (errorCarga) => {
        setError(errorCarga.message);
      }
    );

    return () => unsubscribe();
  }, [nombre]);

  useEffect(() => {
    if (!boletoSeleccionadoId) return;

    function manejarTecla(event) {
      if (event.key === "Escape") {
        setBoletoSeleccionadoId(null);
      }
    }

    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  }, [boletoSeleccionadoId]);

  const boletosVigentes = boletos.filter((b) => b.estado === "vigente");
  const boletosAnteriores = boletos.filter((b) => b.estado !== "vigente");
  const boletoAmpliado = boletos.find((b) => b.id === boletoSeleccionadoId) || null;

  return (
    <main className="catalogo-page">
      <header className="catalogo-header">
        <div>
          <span className="catalogo-eyebrow">Visitante</span>
          <h1 className="catalogo-title">Mis boletos</h1>
        </div>
      </header>

      {error && (
        <div role="alert" className="catalogo-error">
          {error}
        </div>
      )}

      {!nombre && (
        <p className="catalogo-demo">
          Reserva un boleto desde la sección Reservar para crear tu identificación.
        </p>
      )}

      {boletosVigentes.length > 0 && (
        <section aria-label="Boletos vigentes">
          <div className="catalogo-grid">
            {boletosVigentes.map((boleto) => (
              <article
                key={boleto.id}
                className="catalogo-card"
                onClick={() => setBoletoSeleccionadoId(boleto.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setBoletoSeleccionadoId(boleto.id);
                  }
                }}
                style={{ cursor: "pointer" }}
                aria-label={`Ampliar código QR para ${boleto.eventoNombre}`}
              >
                <div className="evento-card">
                  <div className="evento-card__contenido">
                    <span className="evento-card__estado">{boleto.estado}</span>
                    <h2 className="evento-card__titulo">{boleto.eventoNombre}</h2>
                    <div className="boleto-qr">
                      <QRCodeSVG value={boleto.token} size={180} />
                    </div>
                    <p className="evento-card__descripcion">
                      Toca el boleto para ampliar el código en el punto de acceso.
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {nombre && boletosVigentes.length === 0 && boletosAnteriores.length > 0 && (
        <p className="catalogo-loading">No tienes boletos vigentes por ahora.</p>
      )}

      {nombre && boletos.length === 0 && !error && (
        <p className="catalogo-loading">No tienes boletos registrados.</p>
      )}

      {boletosAnteriores.length > 0 && (
        <section
          aria-label="Pases anteriores"
          style={{ marginTop: "2rem", borderTop: "1px solid #e5e7eb", paddingTop: "1.25rem" }}
        >
          <button
            type="button"
            onClick={() => setVerAnteriores((prev) => !prev)}
            className="formulario-evento__boton"
            aria-expanded={verAnteriores}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              maxWidth: "360px",
            }}
          >
            <span>Ver pases anteriores ({boletosAnteriores.length})</span>
            <span>{verAnteriores ? "Ocultar" : "Mostrar"}</span>
          </button>

          {verAnteriores && (
            <div className="catalogo-grid" style={{ marginTop: "1rem", opacity: 0.75 }}>
              {boletosAnteriores.map((boleto) => (
                <article key={boleto.id} className="catalogo-card">
                  <div className="evento-card">
                    <div className="evento-card__contenido">
                      <span className="evento-card__estado evento-card__estado--cancelado">
                        {boleto.estado}
                      </span>
                      <h2 className="evento-card__titulo">{boleto.eventoNombre}</h2>
                      <div className="boleto-qr">
                        <QRCodeSVG value={boleto.token} size={140} />
                      </div>
                      <p className="evento-card__descripcion">
                        Este pase ya no es válido para ingreso.
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {boletoAmpliado && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Código QR de ${boletoAmpliado.eventoNombre}`}
          onClick={() => setBoletoSeleccionadoId(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "rgba(15, 23, 42, 0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.25rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#ffffff",
              color: "#0f172a",
              borderRadius: "1rem",
              padding: "1.75rem",
              width: "100%",
              maxWidth: "380px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: "1rem",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3)",
            }}
          >
            <span
              className={`evento-card__estado${
                boletoAmpliado.estado !== "vigente"
                  ? " evento-card__estado--cancelado"
                  : ""
              }`}
            >
              {boletoAmpliado.estado}
            </span>

            <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 700 }}>
              {boletoAmpliado.eventoNombre}
            </h2>

            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "1rem",
                borderRadius: "0.75rem",
                border: "1px solid #e2e8f0",
              }}
            >
              <QRCodeSVG value={boletoAmpliado.token} size={260} />
            </div>

            <p style={{ margin: 0, fontSize: "0.9rem", color: "#475569" }}>
              {boletoAmpliado.estado === "vigente"
                ? "Muestra este código al personal de acceso."
                : "Este boleto ya fue utilizado."}
            </p>

            <button
              type="button"
              onClick={() => setBoletoSeleccionadoId(null)}
              className="formulario-evento__boton formulario-evento__boton--publicar"
              style={{ width: "100%", marginTop: "0.25rem" }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </main>
  );
}