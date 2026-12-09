
import { useEffect, useMemo, useState } from "react";

import {
  compararCatalogoConLSC50,
} from "../data/lsc50Mapping";

import {
  cargarDecisionesCorrespondenciaLSC50,
  guardarDecisionesCorrespondenciaLSC50,
  resumirDecisionesCorrespondenciaLSC50,
  type EstadoDecisionCorrespondenciaLSC50,
  type RegistroDecisionCorrespondenciaLSC50,
} from "../data/lsc50MappingDecisions";

function obtenerFechaActual(): string {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
}

export default function LSC50MappingDecisionReview() {
  const correspondencias = useMemo(
    () => compararCatalogoConLSC50(),
    []
  );

  const [decisiones, setDecisiones] = useState(
    () => cargarDecisionesCorrespondenciaLSC50()
  );

  const [idSeleccionado, setIdSeleccionado] = useState(
    () => correspondencias[0]?.idCatalogo ?? ""
  );

  const seleccionado = correspondencias.find(
    (item) => item.idCatalogo === idSeleccionado
  );

  const registroGuardado = seleccionado
    ? decisiones[seleccionado.idCatalogo]
    : undefined;

  const [estado, setEstado] =
    useState<EstadoDecisionCorrespondenciaLSC50>(
      "pendiente"
    );

  const [responsable, setResponsable] = useState("");
  const [fecha, setFecha] = useState(obtenerFechaActual());
  const [evidencia, setEvidencia] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    setEstado(registroGuardado?.estado ?? "pendiente");
    setResponsable(registroGuardado?.responsable ?? "");
    setFecha(registroGuardado?.fecha ?? obtenerFechaActual());
    setEvidencia(registroGuardado?.evidencia ?? "");
    setObservaciones(registroGuardado?.observaciones ?? "");
    setMensaje("");
  }, [idSeleccionado, registroGuardado]);

  const resumen = resumirDecisionesCorrespondenciaLSC50(
    decisiones
  );

  function guardarDecision() {
    if (!seleccionado) return;

    if (!responsable.trim()) {
      setMensaje("Indica quién realizó la revisión.");
      return;
    }

    if (!fecha || !Number.isFinite(Date.parse(fecha))) {
      setMensaje("Indica una fecha válida para la revisión.");
      return;
    }

    if (estado === "confirmada" && !evidencia.trim()) {
      setMensaje(
        "Para confirmar una correspondencia debes registrar la evidencia que respalda la decisión."
      );
      return;
    }

    if (estado === "rechazada" && !observaciones.trim()) {
      setMensaje(
        "Para rechazar una correspondencia debes explicar el motivo."
      );
      return;
    }

    const nuevoRegistro: RegistroDecisionCorrespondenciaLSC50 = {
      idCatalogo: seleccionado.idCatalogo,
      conceptoCatalogo: seleccionado.conceptoCatalogo,
      codigoLSC50:
        seleccionado.etiquetaLSC50?.codigo ?? null,
      conceptoLSC50:
        seleccionado.etiquetaLSC50?.concepto ?? null,
      estado,
      responsable: responsable.trim(),
      fecha,
      evidencia: evidencia.trim(),
      observaciones: observaciones.trim(),
    };

    const nuevasDecisiones = {
      ...decisiones,
      [seleccionado.idCatalogo]: nuevoRegistro,
    };

    const guardado =
      guardarDecisionesCorrespondenciaLSC50(
        nuevasDecisiones
      );

    if (!guardado) {
      setMensaje(
        "No se pudo guardar la decisión. Comprueba el almacenamiento disponible."
      );
      return;
    }

    setDecisiones(nuevasDecisiones);
    setMensaje("La decisión de revisión se guardó correctamente.");
  }

  return (
    <section
      className="lsc50-mapping-decision-review"
      style={{
        border: "1px solid var(--border-color, #ccc)",
        borderRadius: "10px",
        padding: "14px",
        margin: "18px 0",
      }}
    >
      <h3>Revisión humana de correspondencias LSC50</h3>

      <p>
        Este módulo permite documentar la decisión de una
        persona revisora sobre la correspondencia entre un
        concepto de nuestra biblioteca y una etiqueta LSC50.
      </p>

      <p>
        La decisión humana no sustituye la validación
        lingüística de la seña ni demuestra que dos
        movimientos sean equivalentes.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(110px, 1fr))",
          gap: "10px",
          margin: "16px 0",
        }}
      >
        <article>
          <strong>{resumen.totalConceptos}</strong>
          <p>Conceptos totales</p>
        </article>

        <article>
          <strong>{resumen.pendientes}</strong>
          <p>Pendientes</p>
        </article>

        <article>
          <strong>{resumen.confirmadas}</strong>
          <p>Confirmadas</p>
        </article>

        <article>
          <strong>{resumen.rechazadas}</strong>
          <p>Rechazadas</p>
        </article>

        <article>
          <strong>{resumen.requierenAnalisis}</strong>
          <p>Requieren análisis</p>
        </article>
      </div>

      <label htmlFor="lsc50-decision-concepto">
        Seleccionar concepto para revisar
      </label>

      <select
        id="lsc50-decision-concepto"
        value={idSeleccionado}
        onChange={(evento) =>
          setIdSeleccionado(evento.target.value)
        }
        style={{
          display: "block",
          width: "100%",
          padding: "10px",
          margin: "8px 0 16px",
          boxSizing: "border-box",
        }}
      >
        {correspondencias.map((item) => {
          const estadoActual =
            decisiones[item.idCatalogo]?.estado ?? "pendiente";

          const codigo =
            item.etiquetaLSC50?.codigo ?? "Sin código";

          return (
            <option
              key={item.idCatalogo}
              value={item.idCatalogo}
            >
              {item.conceptoCatalogo} — {codigo} — {estadoActual}
            </option>
          );
        })}
      </select>

      {seleccionado && (
        <>
          <div
            style={{
              border: "1px solid var(--border-color, #ccc)",
              borderRadius: "8px",
              padding: "12px",
              marginBottom: "16px",
            }}
          >
            <h4>Correspondencia examinada</h4>

            <p>
              <strong>Concepto de biblioteca:</strong>{" "}
              {seleccionado.conceptoCatalogo}
            </p>

            <p>
              <strong>Código LSC50:</strong>{" "}
              {seleccionado.etiquetaLSC50?.codigo ?? "Sin coincidencia"}
            </p>

            <p>
              <strong>Etiqueta LSC50:</strong>{" "}
              {seleccionado.etiquetaLSC50?.concepto ?? "No disponible"}
            </p>

            {!seleccionado.etiquetaLSC50 && (
              <p>
                Este concepto no tiene una coincidencia automática.
                Puedes dejarlo pendiente o marcarlo para análisis.
              </p>
            )}
          </div>

          <label htmlFor="lsc50-decision-estado">
            Decisión de la persona revisora
          </label>

          <select
            id="lsc50-decision-estado"
            value={estado}
            onChange={(evento) =>
              setEstado(
                evento.target.value as EstadoDecisionCorrespondenciaLSC50
              )
            }
            style={{
              display: "block",
              width: "100%",
              padding: "10px",
              margin: "8px 0 14px",
              boxSizing: "border-box",
            }}
          >
            <option value="pendiente">Pendiente</option>
            <option value="confirmada">Confirmada</option>
            <option value="rechazada">Rechazada</option>
            <option value="requiere-analisis">
              Requiere análisis
            </option>
          </select>

          <label htmlFor="lsc50-decision-responsable">
            Responsable de la revisión
          </label>

          <input
            id="lsc50-decision-responsable"
            type="text"
            value={responsable}
            onChange={(evento) =>
              setResponsable(evento.target.value)
            }
            placeholder="Nombre de la persona revisora"
            style={{
              display: "block",
              width: "100%",
              padding: "10px",
              margin: "8px 0 14px",
              boxSizing: "border-box",
            }}
          />

          <label htmlFor="lsc50-decision-fecha">
            Fecha de revisión
          </label>

          <input
            id="lsc50-decision-fecha"
            type="date"
            value={fecha}
            onChange={(evento) => setFecha(evento.target.value)}
            style={{
              display: "block",
              width: "100%",
              padding: "10px",
              margin: "8px 0 14px",
              boxSizing: "border-box",
            }}
          />

          <label htmlFor="lsc50-decision-evidencia">
            Evidencia o fuente consultada
          </label>

          <textarea
            id="lsc50-decision-evidencia"
            value={evidencia}
            onChange={(evento) => setEvidencia(evento.target.value)}
            rows={3}
            placeholder="Describe la fuente, documento, muestra o evidencia utilizada."
            style={{
              display: "block",
              width: "100%",
              padding: "10px",
              margin: "8px 0 14px",
              boxSizing: "border-box",
            }}
          />

          <label htmlFor="lsc50-decision-observaciones">
            Observaciones y justificación
          </label>

          <textarea
            id="lsc50-decision-observaciones"
            value={observaciones}
            onChange={(evento) =>
              setObservaciones(evento.target.value)
            }
            rows={3}
            placeholder="Explica las razones de la decisión o los aspectos que requieren análisis."
            style={{
              display: "block",
              width: "100%",
              padding: "10px",
              margin: "8px 0 14px",
              boxSizing: "border-box",
            }}
          />

          <button type="button" onClick={guardarDecision}>
            Guardar decisión de revisión
          </button>

          {mensaje && (
            <p role="status" aria-live="polite">
              {mensaje}
            </p>
          )}
        </>
      )}

      <p>
        <strong>Protección de datos:</strong> las decisiones se
        guardan localmente en este navegador. Se incorporan al
        respaldo JSON de LSC Conecta, pero todavía no se
        sincronizan entre dispositivos.
      </p>

      <p>
        Confirmar una correspondencia no autoriza el uso de
        muestras para entrenamiento de inteligencia artificial.
      </p>
    </section>
  );
}
