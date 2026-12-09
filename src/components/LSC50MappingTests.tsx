
import { useState } from "react";
import {
  ejecutarPruebasCorrespondenciaLSC50,
  type ResultadoPruebaCorrespondenciaLSC50,
} from "../data/lsc50MappingTests";

export default function LSC50MappingTests() {
  const [resultados, setResultados] = useState<
    ResultadoPruebaCorrespondenciaLSC50[]
  >([]);

  const [ejecutadas, setEjecutadas] = useState(false);

  function ejecutarPruebas() {
    const nuevosResultados =
      ejecutarPruebasCorrespondenciaLSC50();

    setResultados(nuevosResultados);
    setEjecutadas(true);
  }

  const aprobadas = resultados.filter(
    (prueba) => prueba.estado === "Aprobada"
  ).length;

  const fallidas = resultados.filter(
    (prueba) => prueba.estado === "Fallida"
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
      <h3>Pruebas de correspondencia LSC50</h3>

      <p>
        Comprueba la identificación de conceptos, la normalización
        de textos y la protección de los datos originales.
      </p>

      <button type="button" onClick={ejecutarPruebas}>
        Ejecutar pruebas de correspondencia
      </button>

      {!ejecutadas && (
        <p>
          Las pruebas todavía no se han ejecutado.
        </p>
      )}

      {ejecutadas && (
        <>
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
              <strong>{aprobadas}</strong>
              <p>Aprobadas</p>
            </article>

            <article>
              <strong>{fallidas}</strong>
              <p>Fallidas</p>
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

              <p>
                Estado: {prueba.estado}
              </p>

              <p>{prueba.detalle}</p>
            </article>
          ))}

          <p>
            <strong>Resumen:</strong>{" "}
            {aprobadas} de {resultados.length} pruebas aprobadas.
          </p>
        </>
      )}

      <p>
        Estas pruebas no modifican las señas, no validan
        movimientos y no autorizan muestras para entrenamiento.
      </p>
    </section>
  );
}
