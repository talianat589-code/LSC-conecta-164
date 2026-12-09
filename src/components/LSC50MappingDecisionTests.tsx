
import { useState } from "react";

import {
  ejecutarPruebasDecisionesLSC50,
  type ResultadoPruebaDecisionLSC50,
} from "../data/lsc50MappingDecisionTests";

export default function LSC50MappingDecisionTests() {
  const [resultados, setResultados] = useState<
    ResultadoPruebaDecisionLSC50[]
  >([]);

  const [ejecutadas, setEjecutadas] = useState(false);

  function ejecutarPruebas() {
    setResultados(ejecutarPruebasDecisionesLSC50());
    setEjecutadas(true);
  }

  const aprobadas = resultados.filter(
    (prueba) => prueba.estado === "Aprobada"
  ).length;

  const fallidas = resultados.filter(
    (prueba) => prueba.estado === "Fallida"
  ).length;

  const noDisponibles = resultados.filter(
    (prueba) => prueba.estado === "No disponible"
  ).length;

  return (
    <section
      style={{
        border: "1px solid var(--border-color, #ccc)",
        borderRadius: "10px",
        padding: "14px",
        margin: "18px 0",
      }}
    >
      <h3>Pruebas de protección de decisiones LSC50</h3>

      <p>
        Comprueba los estados de revisión, los contadores,
        la persistencia local, la coherencia de identificadores
        y la integridad de los catálogos.
      </p>

      <button type="button" onClick={ejecutarPruebas}>
        Ejecutar pruebas de protección
      </button>

      {!ejecutadas && (
        <p>Las pruebas todavía no se han ejecutado.</p>
      )}

      {ejecutadas && (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(100px, 1fr))",
              gap: "10px",
              margin: "16px 0",
            }}
          >
            <article>
              <strong>{aprobadas}</strong>
              <p>Aprobadas</p>
            </article>

            <article>
              <strong>{fallidas}</strong>
              <p>Fallidas</p>
            </article>

            <article>
              <strong>{noDisponibles}</strong>
              <p>No disponibles</p>
            </article>
          </div>

          <h4>Resultados individuales</h4>

          {resultados.map((prueba) => (
            <article
              key={prueba.nombre}
              style={{
                border: "1px solid var(--border-color, #ccc)",
                borderRadius: "8px",
                padding: "12px",
                marginBottom: "10px",
              }}
            >
              <strong>{prueba.nombre}</strong>

              <p>Estado: {prueba.estado}</p>

              <p>{prueba.detalle}</p>
            </article>
          ))}

          <p>
            <strong>Resumen:</strong> {aprobadas} aprobadas,
            {" "}{fallidas} fallidas y {noDisponibles} no disponibles
            de {resultados.length} pruebas.
          </p>
        </>
      )}

      <p>
        Los registros utilizados son sintéticos. Las pruebas
        que necesitan escribir restauran el contenido anterior
        del almacenamiento local. No validan señas ni autorizan
        datos para entrenamiento.
      </p>
    </section>
  );
}
