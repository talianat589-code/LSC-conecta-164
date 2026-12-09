import { useMemo, useState } from "react";

import {
  cargarManifiestoLSC50,
} from "../data/lsc50Manifest";

import {
  cargarRevisionesIndividualesLSC50,
} from "../data/lsc50SampleReviews";

import {
  cargarDecisionesCorrespondenciaLSC50,
} from "../data/lsc50MappingDecisions";

import {
  construirMatrizPreparacionLSC50,
} from "../data/lsc50Readiness";

function etiquetaCorrespondencia(estado: string): string {
  const etiquetas: Record<string, string> = {
    confirmada: "Confirmada",
    pendiente: "Pendiente",
    rechazada: "Rechazada",
    "requiere-analisis": "Requiere análisis",
    mixta: "Decisiones mixtas",
    "sin-candidata": "Sin candidata",
  };

  return etiquetas[estado] ?? "Sin clasificar";
}

export default function LSC50ReadinessMatrix() {
  const [archivos, setArchivos] = useState(
    () => cargarManifiestoLSC50()
  );

  const [revisiones, setRevisiones] = useState(
    () => cargarRevisionesIndividualesLSC50()
  );

  const [decisiones, setDecisiones] = useState(
    () => cargarDecisionesCorrespondenciaLSC50()
  );

  const [busqueda, setBusqueda] = useState("");
  const [mensaje, setMensaje] = useState("");

  const matriz = useMemo(
    () =>
      construirMatrizPreparacionLSC50(
        archivos,
        revisiones,
        decisiones
      ),
    [archivos, revisiones, decisiones]
  );

  const matrizFiltrada = useMemo(() => {
    const normalizar = (texto: string) =>
      texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es-CO")
        .trim();

    const consulta = normalizar(busqueda);

    if (!consulta) return matriz;

    return matriz.filter((fila) => {
      const texto = normalizar(
        `${fila.codigo} ${fila.concepto} ${fila.conceptosCatalogo.join(" ")}`
      );

      return texto.includes(consulta);
    });
  }, [matriz, busqueda]);

  const totales = useMemo(
    () =>
      matriz.reduce(
        (resumen, fila) => ({
          archivos: resumen.archivos + fila.archivosRegistrados,
          tecnicosAprobados:
            resumen.tecnicosAprobados +
            fila.archivosTecnicosAprobados,
          linguisticasValidadas:
            resumen.linguisticasValidadas +
            fila.archivosLingüisticamenteValidados,
          confirmadas:
            resumen.confirmadas + fila.decisionesConfirmadas,
          pendientes:
            resumen.pendientes + fila.decisionesPendientes,
          rechazadas:
            resumen.rechazadas + fila.decisionesRechazadas,
          requierenAnalisis:
            resumen.requierenAnalisis +
            fila.decisionesQueRequierenAnalisis,
        }),
        {
          archivos: 0,
          tecnicosAprobados: 0,
          linguisticasValidadas: 0,
          confirmadas: 0,
          pendientes: 0,
          rechazadas: 0,
          requierenAnalisis: 0,
        }
      ),
    [matriz]
  );

  function actualizarDatos() {
    setArchivos(cargarManifiestoLSC50());
    setRevisiones(cargarRevisionesIndividualesLSC50());
    setDecisiones(cargarDecisionesCorrespondenciaLSC50());
    setMensaje("Matriz actualizada con los registros guardados.");
  }

  return (
    <section
      className="lsc50-readiness-matrix"
      style={{
        border: "1px solid var(--border-color, #ccc)",
        borderRadius: "10px",
        padding: "14px",
        margin: "18px 0",
      }}
    >
      <h3>Matriz de preparación para reconocimiento LSC50</h3>

      <p>
        Vista consolidada de las 50 clases. Reúne archivos
        registrados, revisiones técnicas, validaciones
        lingüísticas y decisiones humanas de correspondencia.
      </p>

      <p>
        Esta matriz no entrena un modelo ni certifica por sí sola
        que una clase esté lista para reconocimiento automático.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
          gap: "10px",
          margin: "16px 0",
        }}
      >
        <article>
          <strong>{matriz.length}</strong>
          <p>Clases LSC50</p>
        </article>

        <article>
          <strong>{totales.archivos}</strong>
          <p>Archivos registrados</p>
        </article>

        <article>
          <strong>{totales.tecnicosAprobados}</strong>
          <p>Revisiones técnicas aprobadas</p>
        </article>

        <article>
          <strong>{totales.linguisticasValidadas}</strong>
          <p>Validaciones lingüísticas</p>
        </article>

        <article>
          <strong>{totales.confirmadas}</strong>
          <p>Decisiones confirmadas</p>
        </article>

        <article>
          <strong>{totales.pendientes}</strong>
          <p>Decisiones pendientes</p>
        </article>

        <article>
          <strong>{totales.rechazadas}</strong>
          <p>Decisiones rechazadas</p>
        </article>

        <article>
          <strong>{totales.requierenAnalisis}</strong>
          <p>Requieren análisis</p>
        </article>
      </div>

      <button type="button" onClick={actualizarDatos}>
        Actualizar matriz
      </button>

      <label
        htmlFor="lsc50-readiness-busqueda"
        style={{ display: "block", marginTop: "16px" }}
      >
        Buscar por código o concepto
      </label>

      <input
        id="lsc50-readiness-busqueda"
        type="search"
        value={busqueda}
        onChange={(evento) => setBusqueda(evento.target.value)}
        placeholder="Ejemplo: 0000 o Gracias"
        style={{
          display: "block",
          width: "100%",
          padding: "10px",
          margin: "8px 0 14px",
          boxSizing: "border-box",
        }}
      />

      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            minWidth: "1150px",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "8px" }}>
                Código
              </th>
              <th style={{ textAlign: "left", padding: "8px" }}>
                Concepto
              </th>
              <th style={{ textAlign: "right", padding: "8px" }}>
                Archivos
              </th>
              <th style={{ textAlign: "right", padding: "8px" }}>
                Técnicos aprobados
              </th>
              <th style={{ textAlign: "right", padding: "8px" }}>
                Correcciones técnicas
              </th>
              <th style={{ textAlign: "right", padding: "8px" }}>
                Lingüísticos validados
              </th>
              <th style={{ textAlign: "right", padding: "8px" }}>
                Lingüísticos pendientes
              </th>
              <th style={{ textAlign: "right", padding: "8px" }}>
                Decisiones pendientes
              </th>
              <th style={{ textAlign: "right", padding: "8px" }}>
                Confirmadas
              </th>
              <th style={{ textAlign: "right", padding: "8px" }}>
                Rechazadas
              </th>
              <th style={{ textAlign: "right", padding: "8px" }}>
                Requieren análisis
              </th>
              <th style={{ textAlign: "left", padding: "8px" }}>
                Estado
              </th>
            </tr>
          </thead>

          <tbody>
            {matrizFiltrada.map((fila) => (
              <tr key={fila.codigo}>
                <td style={{ padding: "8px" }}>{fila.codigo}</td>
                <td style={{ padding: "8px" }}>{fila.concepto}</td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {fila.archivosRegistrados}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {fila.archivosTecnicosAprobados}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {fila.archivosConCorreccionTecnica}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {fila.archivosLingüisticamenteValidados}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {fila.archivosLingüisticamentePendientes}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {fila.decisionesPendientes}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {fila.decisionesConfirmadas}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {fila.decisionesRechazadas}
                </td>
                <td style={{ textAlign: "right", padding: "8px" }}>
                  {fila.decisionesQueRequierenAnalisis}
                </td>
                <td style={{ padding: "8px" }}>
                  {etiquetaCorrespondencia(fila.correspondencia)}
                </td>
              </tr>
            ))}

            {matrizFiltrada.length === 0 && (
              <tr>
                <td colSpan={12} style={{ padding: "12px" }}>
                  No hay clases que coincidan con la búsqueda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p>
        Los archivos auxiliares IMU no se cuentan como muestras.
        Los archivos sin revisión registrada se consideran
        pendientes. Las decisiones se agrupan por el código
        LSC50 guardado en cada registro.
      </p>

      <p>
        Una correspondencia confirmada no significa que la seña
        esté validada lingüísticamente ni que sus archivos estén
        autorizados para entrenamiento.
      </p>

      {mensaje && (
        <p role="status" aria-live="polite">
          {mensaje}
        </p>
      )}
    </section>
  );
}