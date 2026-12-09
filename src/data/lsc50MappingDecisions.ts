
import { compararCatalogoConLSC50 } from "./lsc50Mapping";

export const CLAVE_DECISIONES_CORRESPONDENCIA_LSC50 =
  "lsc-conecta-decisiones-correspondencia-lsc50-v1";

export type EstadoDecisionCorrespondenciaLSC50 =
  | "pendiente"
  | "confirmada"
  | "rechazada"
  | "requiere-analisis";

export type RegistroDecisionCorrespondenciaLSC50 = {
  idCatalogo: string;
  conceptoCatalogo: string;
  codigoLSC50: string | null;
  conceptoLSC50: string | null;
  estado: EstadoDecisionCorrespondenciaLSC50;
  responsable: string;
  fecha: string;
  evidencia: string;
  observaciones: string;
};

export type DecisionesCorrespondenciaLSC50 = Record<
  string,
  RegistroDecisionCorrespondenciaLSC50
>;

function esObjeto(
  valor: unknown
): valor is Record<string, unknown> {
  return (
    typeof valor === "object" &&
    valor !== null &&
    !Array.isArray(valor)
  );
}

export function validarDecisionCorrespondenciaLSC50(
  valor: unknown
): valor is RegistroDecisionCorrespondenciaLSC50 {
  if (!esObjeto(valor)) return false;

  const estados: EstadoDecisionCorrespondenciaLSC50[] = [
    "pendiente",
    "confirmada",
    "rechazada",
    "requiere-analisis",
  ];

  return (
    typeof valor.idCatalogo === "string" &&
    valor.idCatalogo.trim().length > 0 &&
    typeof valor.conceptoCatalogo === "string" &&
    valor.conceptoCatalogo.trim().length > 0 &&
    (typeof valor.codigoLSC50 === "string" ||
      valor.codigoLSC50 === null) &&
    (typeof valor.conceptoLSC50 === "string" ||
      valor.conceptoLSC50 === null) &&
    estados.includes(
      valor.estado as EstadoDecisionCorrespondenciaLSC50
    ) &&
    typeof valor.responsable === "string" &&
    typeof valor.fecha === "string" &&
    typeof valor.evidencia === "string" &&
    typeof valor.observaciones === "string"
  );
}

export function cargarDecisionesCorrespondenciaLSC50():
  DecisionesCorrespondenciaLSC50 {
  try {
    const contenido = localStorage.getItem(
      CLAVE_DECISIONES_CORRESPONDENCIA_LSC50
    );

    if (!contenido) return {};

    const datos: unknown = JSON.parse(contenido);

    if (!esObjeto(datos)) return {};

    const decisiones: DecisionesCorrespondenciaLSC50 = {};

    for (const [clave, valor] of Object.entries(datos)) {
      if (
        validarDecisionCorrespondenciaLSC50(valor) &&
        valor.idCatalogo === clave
      ) {
        decisiones[clave] = valor;
      }
    }

    return decisiones;
  } catch {
    return {};
  }
}

export function guardarDecisionesCorrespondenciaLSC50(
  decisiones: DecisionesCorrespondenciaLSC50
): boolean {
  try {
    localStorage.setItem(
      CLAVE_DECISIONES_CORRESPONDENCIA_LSC50,
      JSON.stringify(decisiones)
    );

    return true;
  } catch {
    return false;
  }
}

export function resumirDecisionesCorrespondenciaLSC50(
  decisiones: DecisionesCorrespondenciaLSC50
) {
  const correspondencias = compararCatalogoConLSC50();

  const resumen = {
    totalConceptos: correspondencias.length,
    pendientes: 0,
    confirmadas: 0,
    rechazadas: 0,
    requierenAnalisis: 0,
  };

  for (const item of correspondencias) {
    const estado =
      decisiones[item.idCatalogo]?.estado ?? "pendiente";

    if (estado === "pendiente") resumen.pendientes++;
    if (estado === "confirmada") resumen.confirmadas++;
    if (estado === "rechazada") resumen.rechazadas++;

    if (estado === "requiere-analisis") {
      resumen.requierenAnalisis++;
    }
  }

  return resumen;
}
