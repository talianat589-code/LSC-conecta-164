
import { useState } from "react";
import {
  ejecutarPruebasManifiestoLSC50,
  type ResultadoPruebaManifiestoLSC50,
} from "../data/lsc50ManifestTests";

export default function LSC50ManifestTests() {
  const [resultados, setResultados] = useState<
    ResultadoPruebaManifiestoLSC50[]
  >([]);

  const [ejecutadas, setEjecutadas] = useState(false);

  function ejecutarPruebas() {
    setResultados(ejecutarPruebasManifiestoLSC50());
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
      <h3>Pruebas del manifiesto LSC50</h3>

      <p>
        Verifica la identificación de muestras, los archivos
        auxiliares, las extensiones, las rutas y la compatibilidad
        con registros anteriores. Utiliza datos sintéticos y
        no modifica el inventario guardado.
      </p>

      <button type="button" onClick={ejecutarPruebas}>
        Ejecutar pruebas del manifiesto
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
                <strong>Estado:</strong> {prueba.estado}
              </p>
              <p>{prueba.detalle}</p>
            </article>
          ))}

          <p>
            <strong>Resultado:</strong> {aprobadas} de{" "}
            {resultados.length} pruebas aprobadas.
          </p>
        </>
      )}
    </section>
  );
}
