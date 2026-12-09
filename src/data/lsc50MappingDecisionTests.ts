
import { bibliotecaLSC } from "./lscLibrary";
import { etiquetasLSC50 } from "./lsc50Labels";
import { compararCatalogoConLSC50 } from "./lsc50Mapping";

import {
  CLAVE_DECISIONES_CORRESPONDENCIA_LSC50,
  cargarDecisionesCorrespondenciaLSC50,
  guardarDecisionesCorrespondenciaLSC50,
  resumirDecisionesCorrespondenciaLSC50,
  validarDecisionCorrespondenciaLSC50,
  type DecisionesCorrespondenciaLSC50,
  type EstadoDecisionCorrespondenciaLSC50,
  type RegistroDecisionCorrespondenciaLSC50,
} from "./lsc50MappingDecisions";

export type ResultadoPruebaDecisionLSC50 = {
  nombre: string;
  estado: "Aprobada" | "Fallida" | "No disponible";
  detalle: string;
};

function crearResultado(
  nombre: string,
  correcto: boolean,
  detalleCorrecto: string,
  detalleError: string
): ResultadoPruebaDecisionLSC50 {
  return {
    nombre,
    estado: correcto ? "Aprobada" : "Fallida",
    detalle: correcto ? detalleCorrecto : detalleError,
  };
}

function crearRegistroPrueba(
  idCatalogo: string,
  estado: EstadoDecisionCorrespondenciaLSC50
): RegistroDecisionCorrespondenciaLSC50 {
  return {
    idCatalogo,
    conceptoCatalogo: "Concepto de prueba",
    codigoLSC50: null,
    conceptoLSC50: null,
    estado,
    responsable: "Prueba automatizada",
    fecha: "2026-01-15",
    evidencia: "Evidencia ficticia para prueba interna",
    observaciones:
      "Registro sintético; no es una validación lingüística.",
  };
}

export function ejecutarPruebasDecisionesLSC50():
  ResultadoPruebaDecisionLSC50[] {
  const resultados: ResultadoPruebaDecisionLSC50[] = [];

  const estados: EstadoDecisionCorrespondenciaLSC50[] = [
    "pendiente",
    "confirmada",
    "rechazada",
    "requiere-analisis",
  ];

  // Prueba 1: los cuatro estados permitidos.
  const estadosValidos = estados.every((estado, indice) =>
    validarDecisionCorrespondenciaLSC50(
      crearRegistroPrueba(`prueba-${indice}`, estado)
    )
  );

  resultados.push(
    crearResultado(
      "Aceptación de los cuatro estados permitidos",
      estadosValidos,
      "Los cuatro estados permitidos son reconocidos.",
      "Uno o más estados permitidos fueron rechazados."
    )
  );

  // Prueba 2: rechazo de datos incorrectos.
  const registroInvalido = {
    ...crearRegistroPrueba("prueba-invalida", "pendiente"),
    estado: "aprobada-automaticamente",
  };

  const estructuraInvalida = {
    ...crearRegistroPrueba("prueba-invalida", "pendiente"),
    idCatalogo: "   ",
  };

  const rechazaDatosInvalidos =
    !validarDecisionCorrespondenciaLSC50(registroInvalido) &&
    !validarDecisionCorrespondenciaLSC50(estructuraInvalida) &&
    !validarDecisionCorrespondenciaLSC50(null);

  resultados.push(
    crearResultado(
      "Rechazo de estados y registros incorrectos",
      rechazaDatosInvalidos,
      "Se rechazaron estados desconocidos e identificadores vacíos.",
      "La validación aceptó un registro incorrecto."
    )
  );

  // Prueba 3: exactitud de los contadores.
  const correspondencias = compararCatalogoConLSC50();
  const decisionesSinteticas: DecisionesCorrespondenciaLSC50 = {};

  correspondencias.forEach((item, indice) => {
    const estado = estados[indice % estados.length];

    decisionesSinteticas[item.idCatalogo] =
      crearRegistroPrueba(item.idCatalogo, estado);
  });

  const resumen = resumirDecisionesCorrespondenciaLSC50(
    decisionesSinteticas
  );

  const conteosEsperados = {
    pendiente: 0,
    confirmada: 0,
    rechazada: 0,
    "requiere-analisis": 0,
  };

  correspondencias.forEach((_, indice) => {
    conteosEsperados[estados[indice % estados.length]]++;
  });

  const contadoresCorrectos =
    resumen.totalConceptos === correspondencias.length &&
    resumen.pendientes === conteosEsperados.pendiente &&
    resumen.confirmadas === conteosEsperados.confirmada &&
    resumen.rechazadas === conteosEsperados.rechazada &&
    resumen.requierenAnalisis ===
      conteosEsperados["requiere-analisis"] &&
    resumen.pendientes +
      resumen.confirmadas +
      resumen.rechazadas +
      resumen.requierenAnalisis === resumen.totalConceptos;

  resultados.push(
    crearResultado(
      "Exactitud de contadores y total de conceptos",
      contadoresCorrectos,
      "Los cuatro contadores coinciden y suman el total del catálogo.",
      "Los contadores no coinciden con los estados asignados."
    )
  );

  // Prueba 4: los conceptos sin decisión siguen pendientes.
  const resumenVacio = resumirDecisionesCorrespondenciaLSC50({});

  const pendientesPorDefecto =
    resumenVacio.pendientes === resumenVacio.totalConceptos &&
    resumenVacio.confirmadas === 0 &&
    resumenVacio.rechazadas === 0 &&
    resumenVacio.requierenAnalisis === 0;

  resultados.push(
    crearResultado(
      "Estado pendiente por defecto",
      pendientesPorDefecto,
      "Los conceptos sin decisión se contabilizan como pendientes.",
      "Un concepto sin decisión no se contabilizó como pendiente."
    )
  );

  // Prueba 5: persistencia sin dejar cambios en datos del usuario.
  let persistenciaDisponible = false;
  let persistenciaCorrecta = false;

  try {
    const valorAnterior = localStorage.getItem(
      CLAVE_DECISIONES_CORRESPONDENCIA_LSC50
    );

    try {
      const registro = crearRegistroPrueba(
        "lsc50-prueba-persistencia",
        "requiere-analisis"
      );

      const conjunto = {
        [registro.idCatalogo]: registro,
      };

      const guardado =
        guardarDecisionesCorrespondenciaLSC50(conjunto);

      const cargado = cargarDecisionesCorrespondenciaLSC50();

      persistenciaCorrecta =
        guardado &&
        JSON.stringify(cargado[registro.idCatalogo]) ===
          JSON.stringify(registro);

      persistenciaDisponible = true;
    } finally {
      if (valorAnterior === null) {
        localStorage.removeItem(
          CLAVE_DECISIONES_CORRESPONDENCIA_LSC50
        );
      } else {
        localStorage.setItem(
          CLAVE_DECISIONES_CORRESPONDENCIA_LSC50,
          valorAnterior
        );
      }
    }
  } catch {
    persistenciaDisponible = false;
  }

  resultados.push({
    nombre: "Guardado y lectura sin alterar datos existentes",
    estado: !persistenciaDisponible
      ? "No disponible"
      : persistenciaCorrecta
        ? "Aprobada"
        : "Fallida",
    detalle: !persistenciaDisponible
      ? "El almacenamiento local no está disponible."
      : persistenciaCorrecta
        ? "El registro se guardó y leyó correctamente; se restauró el contenido anterior."
        : "Falló el ciclo de guardado y lectura; se restauró el contenido anterior.",
  });

  // Prueba 6: las claves inconsistentes se descartan.
  let claveInconsistenteIgnorada = false;
  let lecturaDisponible = false;

  try {
    const valorAnterior = localStorage.getItem(
      CLAVE_DECISIONES_CORRESPONDENCIA_LSC50
    );

    try {
      const registro = crearRegistroPrueba(
        "identificador-interno",
        "confirmada"
      );

      localStorage.setItem(
        CLAVE_DECISIONES_CORRESPONDENCIA_LSC50,
        JSON.stringify({ "otra-clave": registro })
      );

      const cargadas = cargarDecisionesCorrespondenciaLSC50();

      claveInconsistenteIgnorada =
        Object.keys(cargadas).length === 0;

      lecturaDisponible = true;
    } finally {
      if (valorAnterior === null) {
        localStorage.removeItem(
          CLAVE_DECISIONES_CORRESPONDENCIA_LSC50
        );
      } else {
        localStorage.setItem(
          CLAVE_DECISIONES_CORRESPONDENCIA_LSC50,
          valorAnterior
        );
      }
    }
  } catch {
    lecturaDisponible = false;
  }

  resultados.push({
    nombre: "Protección frente a claves inconsistentes",
    estado: !lecturaDisponible
      ? "No disponible"
      : claveInconsistenteIgnorada
        ? "Aprobada"
        : "Fallida",
    detalle: !lecturaDisponible
      ? "El almacenamiento local no está disponible."
      : claveInconsistenteIgnorada
        ? "Se descartó un registro con identificador diferente a su clave."
        : "Se conservó indebidamente un registro inconsistente.",
  });

  // Prueba 7: integridad de la biblioteca y las etiquetas.
  const bibliotecaAntes = JSON.stringify(bibliotecaLSC);
  const etiquetasAntes = JSON.stringify(etiquetasLSC50);

  compararCatalogoConLSC50();
  resumirDecisionesCorrespondenciaLSC50(decisionesSinteticas);

  const catalogosIntactos =
    bibliotecaAntes === JSON.stringify(bibliotecaLSC) &&
    etiquetasAntes === JSON.stringify(etiquetasLSC50);

  resultados.push(
    crearResultado(
      "Integridad de biblioteca y etiquetas LSC50",
      catalogosIntactos,
      "Las pruebas no modificaron los catálogos originales.",
      "Se detectó una modificación inesperada en los catálogos."
    )
  );

  return resultados;
}
