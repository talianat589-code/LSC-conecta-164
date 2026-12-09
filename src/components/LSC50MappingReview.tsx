
import { useMemo, useState } from "react";
import {
  compararCatalogoConLSC50,
  obtenerResumenLSC50,
} from "../data/lsc50Mapping";

export default function LSC50MappingReview() {
  const [mostrarTodas, setMostrarTodas] = useState(false);

  const resumen = useMemo(
    () => obtenerResumenLSC50(),
    []
  );

  const correspondencias = useMemo(
    () => compararCatalogoConLSC50(),
    []
  );

  const visibles = mostrarTodas
    ? correspondencias
    : correspondencias.filter(
        (item) =>
          item.estado === "coincidencia-pendiente-validacion"
      );

  return (
    <section className="lsc50-mapping-review">
      <h3>Correspondencia entre biblioteca LSC y LSC50</h3>

      <p>
        Compara los conceptos registrados en nuestra biblioteca
        con las etiquetas documentadas del conjunto LSC50.
      </p>

      <p>
        Esta comparación es automática por nombre normalizado.
        No representa una validación lingüística de las señas.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
          gap: "10px",
          margin: "16px 0",
        }}
      >
        <article>
          <strong>{resumen.totalConceptos}</strong>
          <p>Conceptos en biblioteca</p>
        </article>

        <article>
          <strong>{resumen.totalCoincidencias}</strong>
          <p>Coincidencias por nombre</p>
        </article>

        <article>
          <strong>{resumen.totalSinCoincidencia}</strong>
          <p>Sin coincidencia</p>
        </article>
      </div>

      <button
        type="button"
        onClick={() => setMostrarTodas(!mostrarTodas)}
      >
        {mostrarTodas
          ? "Mostrar solo coincidencias"
          : "Mostrar todos los conceptos"}
      </button>

      <h4>Resultados de comparación</h4>

      {visibles.length === 0 ? (
        <p>
          No hay conceptos para mostrar en esta categoría.
        </p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "8px" }}>
                  Concepto
                </th>
                <th style={{ textAlign: "left", padding: "8px" }}>
                  Código LSC50
                </th>
                <th style={{ textAlign: "left", padding: "8px" }}>
                  Estado
                </th>
              </tr>
            </thead>

            <tbody>
              {visibles.map((item) => (
                <tr key={item.idCatalogo}>
                  <td style={{ padding: "8px" }}>
                    {item.conceptoCatalogo}
                  </td>

                  <td style={{ padding: "8px" }}>
                    {item.etiquetaLSC50?.codigo ?? "Sin código"}
                  </td>

                  <td style={{ padding: "8px" }}>
                    {item.estado ===
                    "coincidencia-pendiente-validacion"
                      ? "Coincidencia pendiente de validación"
                      : "Sin coincidencia"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h4>Reglas de interpretación</h4>

      <ul>
        <li>
          Una coincidencia indica igualdad de conceptos después
          de normalizar mayúsculas, tildes y signos.
        </li>
        <li>
          Una coincidencia no demuestra que el movimiento o la
          seña sean iguales.
        </li>
        <li>
          Ningún concepto se autoriza automáticamente para
          entrenamiento de inteligencia artificial.
        </li>
        <li>
          La validación lingüística debe realizarse de manera
          independiente y documentada.
        </li>
      </ul>
    </section>
  );
}
