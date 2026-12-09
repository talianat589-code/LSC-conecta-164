import { useEffect, useMemo, useState } from "react";

import {
  cargarManifiestoLSC50,
  type RegistroArchivoLSC50,
} from "../data/lsc50Manifest";

import {
  cargarRevisionesIndividualesLSC50,
  guardarRevisionesIndividualesLSC50,
  resumirRevisionesIndividualesLSC50,
  type RegistrosRevisionIndividualLSC50,
  type RegistroRevisionIndividualLSC50,
  type EstadoRevisionTecnicaMuestraLSC50,
  type EstadoRevisionLinguisticaMuestraLSC50,
} from "../data/lsc50SampleReviews";

function crearRevisionVacia(
  archivo: RegistroArchivoLSC50
): RegistroRevisionIndividualLSC50 {
  return {
    idArchivo: archivo.id,
    rutaRelativa: archivo.rutaRelativa,
    modalidad: archivo.modalidad,

    estadoTecnico: "pendiente",
    responsableTecnico: "",
    fechaTecnica: "",
    evidenciaTecnica: "",
    observacionesTecnicas: "",

    estadoLinguistico: "pendiente",
    responsableLinguistico: "",
    fechaLinguistica: "",
    evidenciaLinguistica: "",
    observacionesLinguisticas: "",

    fechaActualizacion: new Date().toISOString(),
  };
}

export default function LSC50SampleReview() {
  const [archivos, setArchivos] = useState<
    RegistroArchivoLSC50[]
  >(() => cargarManifiestoLSC50());

  const [revisiones, setRevisiones] =
    useState<RegistrosRevisionIndividualLSC50>(
      () => cargarRevisionesIndividualesLSC50()
    );

  const [idSeleccionado, setIdSeleccionado] = useState(
    () => cargarManifiestoLSC50()[0]?.id ?? ""
  );

  const [formulario, setFormulario] =
    useState<RegistroRevisionIndividualLSC50 | null>(null);

  const [mensaje, setMensaje] = useState("");

  const archivoSeleccionado = useMemo(
    () => archivos.find((archivo) => archivo.id === idSeleccionado),
    [archivos, idSeleccionado]
  );

  const resumen = useMemo(
    () => resumirRevisionesIndividualesLSC50(
      archivos,
      revisiones
    ),
    [archivos, revisiones]
  );

  useEffect(() => {
    if (!archivoSeleccionado) {
      setFormulario(null);
      return;
    }

    setFormulario(
      revisiones[archivoSeleccionado.id] ??
      crearRevisionVacia(archivoSeleccionado)
    );

    setMensaje("");
  }, [archivoSeleccionado, revisiones]);

  function actualizarCampo<
    K extends keyof RegistroRevisionIndividualLSC50
  >(
    campo: K,
    valor: RegistroRevisionIndividualLSC50[K]
  ) {
    setFormulario((anterior) =>
      anterior
        ? {
            ...anterior,
            [campo]: valor,
          }
        : anterior
    );
  }

  function actualizarArchivos() {
    const nuevos = cargarManifiestoLSC50();
    setArchivos(nuevos);

    if (!nuevos.some((archivo) => archivo.id === idSeleccionado)) {
      setIdSeleccionado(nuevos[0]?.id ?? "");
    }

    setRevisiones(cargarRevisionesIndividualesLSC50());
    setMensaje("Inventario y revisiones actualizados.");
  }

  function guardarRevision() {
    if (!archivoSeleccionado || !formulario) {
      setMensaje("Selecciona un archivo del inventario.");
      return;
    }

    if (
      formulario.estadoTecnico !== "pendiente" &&
      (
        !formulario.responsableTecnico.trim() ||
        !formulario.fechaTecnica ||
        !formulario.evidenciaTecnica.trim()
      )
    ) {
      setMensaje(
        "La revisión técnica requiere responsable, fecha y evidencia."
      );
      return;
    }

    if (
      formulario.estadoLinguistico !== "pendiente" &&
      (
        !formulario.responsableLinguistico.trim() ||
        !formulario.fechaLinguistica ||
        !formulario.evidenciaLinguistica.trim()
      )
    ) {
      setMensaje(
        "La revisión lingüística requiere responsable, fecha y evidencia."
      );
      return;
    }

    const registro: RegistroRevisionIndividualLSC50 = {
      ...formulario,
      idArchivo: archivoSeleccionado.id,
      rutaRelativa: archivoSeleccionado.rutaRelativa,
      modalidad: archivoSeleccionado.modalidad,
      fechaActualizacion: new Date().toISOString(),
    };

    const nuevasRevisiones = {
      ...revisiones,
      [archivoSeleccionado.id]: registro,
    };

    const guardado =
      guardarRevisionesIndividualesLSC50(nuevasRevisiones);

    if (!guardado) {
      setMensaje(
        "No se pudo guardar la revisión en este dispositivo."
      );
      return;
    }

    setRevisiones(nuevasRevisiones);
    setMensaje("Revisión individual guardada correctamente.");
  }

  return (
    <section
      className="lsc50-sample-review"
      style={{
        border: "1px solid var(--border-color, #ccc)",
        borderRadius: "10px",
        padding: "14px",
        margin: "18px 0",
      }}
    >
      <h3>Revisión individual de muestras LSC50</h3>

      <p>
        Cada archivo tiene una revisión técnica y otra
        lingüística independientes. Los estados no se
        modifican automáticamente por importar un manifiesto.
      </p>

      <button type="button" onClick={actualizarArchivos}>
        Actualizar archivos del inventario
      </button>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
          gap: "10px",
          margin: "16px 0",
        }}
      >
        <article>
          <strong>{resumen.total}</strong>
          <p>Archivos registrados</p>
        </article>
        <article>
          <strong>{resumen.tecnicasAprobadas}</strong>
          <p>Revisiones técnicas aprobadas</p>
        </article>
        <article>
          <strong>{resumen.tecnicasPendientes}</strong>
          <p>Revisiones técnicas pendientes</p>
        </article>
        <article>
          <strong>{resumen.tecnicasConCorrecciones}</strong>
          <p>Requieren corrección técnica</p>
        </article>
        <article>
          <strong>{resumen.linguisticasValidadas}</strong>
          <p>Revisiones lingüísticas validadas</p>
        </article>
        <article>
          <strong>{resumen.linguisticasPendientes}</strong>
          <p>Revisiones lingüísticas pendientes</p>
        </article>
      </div>

      {archivos.length === 0 ? (
        <p>
          Todavía no hay archivos registrados. Primero importa
          un manifiesto LSC50 desde el importador del inventario.
        </p>
      ) : (
        <>
          <label htmlFor="lsc50-revision-archivo">
            Seleccionar archivo para revisar
          </label>

          <select
            id="lsc50-revision-archivo"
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
            {archivos.map((archivo) => (
              <option key={archivo.id} value={archivo.id}>
                {archivo.nombreArchivo} — {archivo.modalidad}
              </option>
            ))}
          </select>

          {archivoSeleccionado && formulario && (
            <>
              <article
                style={{
                  border: "1px solid var(--border-color, #ccc)",
                  borderRadius: "8px",
                  padding: "12px",
                  marginBottom: "16px",
                }}
              >
                <h4>Identificación del archivo</h4>
                <p>
                  <strong>Nombre:</strong>{" "}
                  {archivoSeleccionado.nombreArchivo}
                </p>
                <p>
                  <strong>Ruta:</strong>{" "}
                  {archivoSeleccionado.rutaRelativa}
                </p>
                <p>
                  <strong>Modalidad:</strong>{" "}
                  {archivoSeleccionado.modalidad}
                </p>
                <p>
                  <strong>Concepto asociado:</strong>{" "}
                  {archivoSeleccionado.concepto}
                </p>
              </article>

              <h4>1. Revisión técnica</h4>

              <p>
                Evalúa la integridad y legibilidad del archivo,
                su formato, estructura y correspondencia con
                los metadatos declarados.
              </p>

              <label htmlFor="lsc50-estado-tecnico">
                Estado técnico
              </label>
              <select
                id="lsc50-estado-tecnico"
                value={formulario.estadoTecnico}
                onChange={(evento) =>
                  actualizarCampo(
                    "estadoTecnico",
                    evento.target.value as EstadoRevisionTecnicaMuestraLSC50
                  )
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 12px",
                }}
              >
                <option value="pendiente">Pendiente</option>
                <option value="aprobada">Aprobada técnicamente</option>
                <option value="requiere-correccion">
                  Requiere corrección
                </option>
              </select>

              <label htmlFor="lsc50-responsable-tecnico">
                Responsable técnico
              </label>
              <input
                id="lsc50-responsable-tecnico"
                value={formulario.responsableTecnico}
                onChange={(evento) =>
                  actualizarCampo("responsableTecnico", evento.target.value)
                }
                placeholder="Persona que realizó la revisión"
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 12px",
                  boxSizing: "border-box",
                }}
              />

              <label htmlFor="lsc50-fecha-tecnica">
                Fecha de revisión técnica
              </label>
              <input
                id="lsc50-fecha-tecnica"
                type="date"
                value={formulario.fechaTecnica}
                onChange={(evento) =>
                  actualizarCampo("fechaTecnica", evento.target.value)
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 12px",
                  boxSizing: "border-box",
                }}
              />

              <label htmlFor="lsc50-evidencia-tecnica">
                Evidencia técnica
              </label>
              <textarea
                id="lsc50-evidencia-tecnica"
                rows={3}
                value={formulario.evidenciaTecnica}
                onChange={(evento) =>
                  actualizarCampo("evidenciaTecnica", evento.target.value)
                }
                placeholder="Describe qué se comprobó y con qué evidencia."
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 12px",
                  boxSizing: "border-box",
                }}
              />

              <label htmlFor="lsc50-observaciones-tecnicas">
                Observaciones técnicas
              </label>
              <textarea
                id="lsc50-observaciones-tecnicas"
                rows={3}
                value={formulario.observacionesTecnicas}
                onChange={(evento) =>
                  actualizarCampo("observacionesTecnicas", evento.target.value)
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 18px",
                  boxSizing: "border-box",
                }}
              />

              <h4>2. Revisión lingüística</h4>

              <p>
                Esta revisión requiere una persona competente
                en LSC y evidencia lingüística. No se deduce
                de la calidad técnica del archivo ni de su
                coincidencia con una etiqueta.
              </p>

              <label htmlFor="lsc50-estado-linguistico">
                Estado lingüístico
              </label>
              <select
                id="lsc50-estado-linguistico"
                value={formulario.estadoLinguistico}
                onChange={(evento) =>
                  actualizarCampo(
                    "estadoLinguistico",
                    evento.target.value as EstadoRevisionLinguisticaMuestraLSC50
                  )
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 12px",
                }}
              >
                <option value="pendiente">Pendiente</option>
                <option value="en-revision">En revisión</option>
                <option value="validada">Validada lingüísticamente</option>
                <option value="requiere-revision">
                  Requiere revisión adicional
                </option>
              </select>

              <label htmlFor="lsc50-responsable-linguistico">
                Responsable lingüístico
              </label>
              <input
                id="lsc50-responsable-linguistico"
                value={formulario.responsableLinguistico}
                onChange={(evento) =>
                  actualizarCampo(
                    "responsableLinguistico",
                    evento.target.value
                  )
                }
                placeholder="Persona competente que revisa la seña"
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 12px",
                  boxSizing: "border-box",
                }}
              />

              <label htmlFor="lsc50-fecha-linguistica">
                Fecha de revisión lingüística
              </label>
              <input
                id="lsc50-fecha-linguistica"
                type="date"
                value={formulario.fechaLinguistica}
                onChange={(evento) =>
                  actualizarCampo("fechaLinguistica", evento.target.value)
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 12px",
                  boxSizing: "border-box",
                }}
              />

              <label htmlFor="lsc50-evidencia-linguistica">
                Evidencia lingüística
              </label>
              <textarea
                id="lsc50-evidencia-linguistica"
                rows={3}
                value={formulario.evidenciaLinguistica}
                onChange={(evento) =>
                  actualizarCampo("evidenciaLinguistica", evento.target.value)
                }
                placeholder="Referencia, análisis, contexto o evidencia revisada."
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 12px",
                  boxSizing: "border-box",
                }}
              />

              <label htmlFor="lsc50-observaciones-linguisticas">
                Observaciones lingüísticas
              </label>
              <textarea
                id="lsc50-observaciones-linguisticas"
                rows={3}
                value={formulario.observacionesLinguisticas}
                onChange={(evento) =>
                  actualizarCampo(
                    "observacionesLinguisticas",
                    evento.target.value
                  )
                }
                placeholder="Variante, contexto, configuración o aspectos por estudiar."
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  margin: "8px 0 16px",
                  boxSizing: "border-box",
                }}
              />

              <button type="button" onClick={guardarRevision}>
                Guardar revisión individual
              </button>
            </>
          )}
        </>
      )}

      {mensaje && (
        <p role="status" aria-live="polite">
          {mensaje}
        </p>
      )}

      <p>
        Las revisiones se guardan localmente en este dispositivo.
        La aprobación técnica no valida lingüísticamente una seña.
        La validación lingüística tampoco concede permisos para
        entrenamiento de inteligencia artificial.
      </p>
    </section>
  );
}