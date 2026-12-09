
import { bibliotecaLSC } from "./lscLibrary";
import { etiquetasLSC50, buscarEtiquetaLSC50PorConcepto } from "./lsc50Labels";
import {
  compararCatalogoConLSC50,
  obtenerResumenLSC50,
} from "./lsc50Mapping";

export type ResultadoPruebaCorrespondenciaLSC50 = {
  nombre: string;
  estado: "Aprobada" | "Fallida";
  detalle: string;
};

function crearResultado(
  nombre: string,
  correcto: boolean,
  detalleCorrecto: string,
  detalleError: string
): ResultadoPruebaCorrespondenciaLSC50 {
  return {
    nombre,
    estado: correcto ? "Aprobada" : "Fallida",
    detalle: correcto ? detalleCorrecto : detalleError,
  };
}

export function ejecutarPruebasCorrespondenciaLSC50():
  ResultadoPruebaCorrespondenciaLSC50[] {

  const resultados: ResultadoPruebaCorrespondenciaLSC50[] = [];

  // Prueba 1: coincidencia exacta.
  const hola = buscarEtiquetaLSC50PorConcepto("Hola");

  resultados.push(
    crearResultado(
      "Reconocimiento de coincidencia exacta",
      hola?.codigo === "0030",
      "Reconoció Hola con el código 0030.",
      "No reconoció correctamente el concepto Hola."
    )
  );

  // Prueba 2: normalización de tildes.
  const buenosDias =
    buscarEtiquetaLSC50PorConcepto("buenos dias");

  resultados.push(
    crearResultado(
      "Reconocimiento sin tilde",
      buenosDias?.codigo === "0001",
      "Reconoció buenos dias con el código 0001.",
      "No reconoció correctamente el concepto sin tilde."
    )
  );

  // Prueba 3: normalización de signos.
  const comoEstas =
    buscarEtiquetaLSC50PorConcepto("¿Cómo estás?");

  resultados.push(
    crearResultado(
      "Reconocimiento de signos de interrogación",
      comoEstas?.codigo === "0026",
      "Reconoció ¿Cómo estás? con el código 0026.",
      "No reconoció correctamente el concepto interrogativo."
    )
  );

  // Prueba 4: mayúsculas y espacios.
  const espacios =
    buscarEtiquetaLSC50PorConcepto("  BUENOS   DÍAS  ");

  resultados.push(
    crearResultado(
      "Normalización de mayúsculas y espacios",
      espacios?.codigo === "0001",
      "Reconoció el concepto pese a las diferencias de formato.",
      "No normalizó correctamente las mayúsculas o los espacios."
    )
  );

  // Prueba 5: concepto inexistente.
  const inexistente =
    buscarEtiquetaLSC50PorConcepto(
      "concepto de prueba inexistente"
    );

  resultados.push(
    crearResultado(
      "Rechazo de conceptos inexistentes",
      inexistente === undefined,
      "No asignó un código a un concepto inexistente.",
      "Asignó una correspondencia a un concepto que no existe."
    )
  );

  // Prueba 6: integridad de la biblioteca.
  const bibliotecaAntes = JSON.stringify(bibliotecaLSC);
  const etiquetasAntes = JSON.stringify(etiquetasLSC50);

  const correspondencias = compararCatalogoConLSC50();
  const resumen = obtenerResumenLSC50();

  const codigosValidos = new Set(
    etiquetasLSC50.map((etiqueta) => etiqueta.codigo)
  );

  const cantidadesCorrectas =
    correspondencias.length === bibliotecaLSC.length &&
    resumen.totalConceptos === correspondencias.length &&
    resumen.totalCoincidencias +
      resumen.totalSinCoincidencia === correspondencias.length;

  const codigosCorrectos = correspondencias.every(
    (item) =>
      item.etiquetaLSC50 === null ||
      codigosValidos.has(item.etiquetaLSC50.codigo)
  );

  const sinAlteraciones =
    bibliotecaAntes === JSON.stringify(bibliotecaLSC) &&
    etiquetasAntes === JSON.stringify(etiquetasLSC50);

  resultados.push(
    crearResultado(
      "Integridad de biblioteca y catálogo",
      cantidadesCorrectas && codigosCorrectos && sinAlteraciones,
      "Las correspondencias conservaron los datos originales y utilizaron códigos existentes.",
      "Se detectó una inconsistencia o modificación en los datos originales."
    )
  );

  return resultados;
}
