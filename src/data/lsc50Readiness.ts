import { etiquetasLSC50 } from "./lsc50Labels";
import { bibliotecaLSC } from "./lscLibrary";
import {
  buscarEtiquetaLSC50PorConcepto,
} from "./lsc50Labels";
import type {
  RegistroArchivoLSC50,
} from "./lsc50Manifest";
import type {
  RegistrosRevisionIndividualLSC50,
} from "./lsc50SampleReviews";
import type {
  DecisionesCorrespondenciaLSC50,
} from "./lsc50MappingDecisions";

export type EstadoCorrespondenciaPreparacionLSC50 =
  | "confirmada"
  | "pendiente"
  | "rechazada"
  | "requiere-analisis"
  | "mixta"
  | "sin-candidata";

export type FilaPreparacionLSC50 = {
  codigo: string;
  concepto: string;
  archivosRegistrados: number;
  archivosTecnicosAprobados: number;
  archivosConCorreccionTecnica: number;
  archivosTecnicosPendientes: number;
  archivosLingüisticamenteValidados: number;
  archivosLingüisticamentePendientes: number;
  archivosEnRevisionLinguistica: number;
  archivosQueRequierenRevisionLinguistica: number;
  correspondencia: EstadoCorrespondenciaPreparacionLSC50;
  conceptosCatalogo: string[];
  decisionesPendientes: number;
  decisionesConfirmadas: number;
  decisionesRechazadas: number;
  decisionesQueRequierenAnalisis: number;
};

export function construirMatrizPreparacionLSC50(
  archivos: RegistroArchivoLSC50[],
  revisiones: RegistrosRevisionIndividualLSC50,
  decisiones: DecisionesCorrespondenciaLSC50
): FilaPreparacionLSC50[] {
  return etiquetasLSC50.map((etiqueta) => {
    const muestras = archivos.filter(
      (archivo) =>
        archivo.tipoArchivo !== "auxiliar" &&
        archivo.codigoClase === etiqueta.codigo
    );

    let archivosTecnicosAprobados = 0;
    let archivosConCorreccionTecnica = 0;
    let archivosTecnicosPendientes = 0;
    let archivosLingüisticamenteValidados = 0;
    let archivosLingüisticamentePendientes = 0;
    let archivosEnRevisionLinguistica = 0;
    let archivosQueRequierenRevisionLinguistica = 0;

    for (const archivo of muestras) {
      const revision = revisiones[archivo.id];

      if (!revision) {
        archivosTecnicosPendientes++;
        archivosLingüisticamentePendientes++;
        continue;
      }

      if (revision.estadoTecnico === "aprobada") {
        archivosTecnicosAprobados++;
      } else if (
        revision.estadoTecnico === "requiere-correccion"
      ) {
        archivosConCorreccionTecnica++;
      } else {
        archivosTecnicosPendientes++;
      }

      if (revision.estadoLinguistico === "validada") {
        archivosLingüisticamenteValidados++;
      } else if (
        revision.estadoLinguistico === "en-revision"
      ) {
        archivosEnRevisionLinguistica++;
      } else if (
        revision.estadoLinguistico === "requiere-revision"
      ) {
        archivosQueRequierenRevisionLinguistica++;
      } else {
        archivosLingüisticamentePendientes++;
      }
    }

    const conceptosCatalogo = bibliotecaLSC.filter(
      (sena) =>
        buscarEtiquetaLSC50PorConcepto(sena.concepto)?.codigo ===
        etiqueta.codigo
    );

    // La relación se obtiene del código LSC50 guardado
    // explícitamente en cada decisión humana.
    const decisionesRelacionadas = Object.values(decisiones).filter(
      (decision) => decision.codigoLSC50 === etiqueta.codigo
    );

    const decisionesPendientes = decisionesRelacionadas.filter(
      (decision) => decision.estado === "pendiente"
    ).length;

    const decisionesConfirmadas = decisionesRelacionadas.filter(
      (decision) => decision.estado === "confirmada"
    ).length;

    const decisionesRechazadas = decisionesRelacionadas.filter(
      (decision) => decision.estado === "rechazada"
    ).length;

    const decisionesQueRequierenAnalisis =
      decisionesRelacionadas.filter(
        (decision) => decision.estado === "requiere-analisis"
      ).length;

    const estadosPresentes = [
      decisionesPendientes,
      decisionesConfirmadas,
      decisionesRechazadas,
      decisionesQueRequierenAnalisis,
    ].filter((cantidad) => cantidad > 0).length;

    let correspondencia: EstadoCorrespondenciaPreparacionLSC50;

    if (estadosPresentes > 1) {
      correspondencia = "mixta";
    } else if (decisionesConfirmadas > 0) {
      correspondencia = "confirmada";
    } else if (decisionesQueRequierenAnalisis > 0) {
      correspondencia = "requiere-analisis";
    } else if (decisionesPendientes > 0) {
      correspondencia = "pendiente";
    } else if (decisionesRechazadas > 0) {
      correspondencia = "rechazada";
    } else if (conceptosCatalogo.length > 0) {
      correspondencia = "pendiente";
    } else {
      correspondencia = "sin-candidata";
    }

    return {
      codigo: etiqueta.codigo,
      concepto: etiqueta.concepto,
      archivosRegistrados: muestras.length,
      archivosTecnicosAprobados,
      archivosConCorreccionTecnica,
      archivosTecnicosPendientes,
      archivosLingüisticamenteValidados,
      archivosLingüisticamentePendientes,
      archivosEnRevisionLinguistica,
      archivosQueRequierenRevisionLinguistica,
      correspondencia,
      conceptosCatalogo: decisionesRelacionadas.map(
        (decision) => decision.conceptoCatalogo
      ).filter(
        (concepto, indice, lista) =>
          lista.indexOf(concepto) === indice
      ),
      decisionesPendientes,
      decisionesConfirmadas,
      decisionesRechazadas,
      decisionesQueRequierenAnalisis,
    };
  });
}