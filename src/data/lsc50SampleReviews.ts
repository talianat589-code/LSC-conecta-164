import type { RegistroArchivoLSC50 } from "./lsc50Manifest";

export const CLAVE_REVISIONES_MUESTRAS_LSC50 =
  "lsc-conecta-revisiones-muestras-lsc50-v1";

export type EstadoRevisionTecnicaMuestraLSC50 =
  | "pendiente"
  | "aprobada"
  | "requiere-correccion";

export type EstadoRevisionLinguisticaMuestraLSC50 =
  | "pendiente"
  | "en-revision"
  | "validada"
  | "requiere-revision";

export type RegistroRevisionIndividualLSC50 = {
  idArchivo: string;
  rutaRelativa: string;
  modalidad: RegistroArchivoLSC50["modalidad"];

  estadoTecnico: EstadoRevisionTecnicaMuestraLSC50;
  responsableTecnico: string;
  fechaTecnica: string;
  evidenciaTecnica: string;
  observacionesTecnicas: string;

  estadoLinguistico: EstadoRevisionLinguisticaMuestraLSC50;
  responsableLinguistico: string;
  fechaLinguistica: string;
  evidenciaLinguistica: string;
  observacionesLinguisticas: string;

  fechaActualizacion: string;
};

export type RegistrosRevisionIndividualLSC50 = Record<
  string,
  RegistroRevisionIndividualLSC50
>;

const estadosTecnicos: EstadoRevisionTecnicaMuestraLSC50[] = [
  "pendiente",
  "aprobada",
  "requiere-correccion",
];

const estadosLinguisticos: EstadoRevisionLinguisticaMuestraLSC50[] = [
  "pendiente",
  "en-revision",
  "validada",
  "requiere-revision",
];

function esObjeto(
  valor: unknown
): valor is Record<string, unknown> {
  return (
    typeof valor === "object" &&
    valor !== null &&
    !Array.isArray(valor)
  );
}

function esTexto(valor: unknown): valor is string {
  return typeof valor === "string";
}

export function validarRegistroRevisionIndividualLSC50(
  valor: unknown
): valor is RegistroRevisionIndividualLSC50 {
  if (!esObjeto(valor)) return false;

  if (
    !esTexto(valor.idArchivo) ||
    !valor.idArchivo.trim() ||
    !esTexto(valor.rutaRelativa) ||
    !valor.rutaRelativa.trim() ||
    !esTexto(valor.modalidad) ||
    !estadosTecnicos.includes(
      valor.estadoTecnico as EstadoRevisionTecnicaMuestraLSC50
    ) ||
    !estadosLinguisticos.includes(
      valor.estadoLinguistico as EstadoRevisionLinguisticaMuestraLSC50
    )
  ) {
    return false;
  }

  const camposTexto = [
    "responsableTecnico",
    "fechaTecnica",
    "evidenciaTecnica",
    "observacionesTecnicas",
    "responsableLinguistico",
    "fechaLinguistica",
    "evidenciaLinguistica",
    "observacionesLinguisticas",
    "fechaActualizacion",
  ];

  if (!camposTexto.every((campo) => esTexto(valor[campo]))) {
    return false;
  }

  if (
    valor.estadoTecnico !== "pendiente" &&
    (
      !String(valor.responsableTecnico).trim() ||
      !String(valor.fechaTecnica).trim() ||
      !Number.isFinite(Date.parse(String(valor.fechaTecnica))) ||
      !String(valor.evidenciaTecnica).trim()
    )
  ) {
    return false;
  }

  if (
    valor.estadoLinguistico !== "pendiente" &&
    (
      !String(valor.responsableLinguistico).trim() ||
      !String(valor.fechaLinguistica).trim() ||
      !Number.isFinite(Date.parse(String(valor.fechaLinguistica))) ||
      !String(valor.evidenciaLinguistica).trim()
    )
  ) {
    return false;
  }

  return Number.isFinite(
    Date.parse(String(valor.fechaActualizacion))
  );
}

export function cargarRevisionesIndividualesLSC50():
  RegistrosRevisionIndividualLSC50 {
  try {
    if (typeof localStorage === "undefined") return {};

    const contenido = localStorage.getItem(
      CLAVE_REVISIONES_MUESTRAS_LSC50
    );

    if (!contenido) return {};

    const datos: unknown = JSON.parse(contenido);

    if (!esObjeto(datos)) return {};

    const resultado: RegistrosRevisionIndividualLSC50 = {};

    for (const [id, registro] of Object.entries(datos)) {
      if (
        validarRegistroRevisionIndividualLSC50(registro) &&
        registro.idArchivo === id
      ) {
        resultado[id] = registro;
      }
    }

    return resultado;
  } catch {
    return {};
  }
}

export function guardarRevisionesIndividualesLSC50(
  registros: RegistrosRevisionIndividualLSC50
): boolean {
  try {
    if (typeof localStorage === "undefined") return false;

    const seguros: RegistrosRevisionIndividualLSC50 = {};

    for (const [id, registro] of Object.entries(registros)) {
      if (
        validarRegistroRevisionIndividualLSC50(registro) &&
        registro.idArchivo === id
      ) {
        seguros[id] = registro;
      }
    }

    localStorage.setItem(
      CLAVE_REVISIONES_MUESTRAS_LSC50,
      JSON.stringify(seguros)
    );

    return true;
  } catch {
    return false;
  }
}

export function resumirRevisionesIndividualesLSC50(
  registros: RegistroArchivoLSC50[],
  revisiones: RegistrosRevisionIndividualLSC50
) {
  let tecnicasAprobadas = 0;
  let tecnicasPendientes = 0;
  let tecnicasConCorrecciones = 0;
  let linguisticasValidadas = 0;
  let linguisticasPendientes = 0;
  let linguisticasEnRevision = 0;
  let linguisticasRequierenRevision = 0;

  for (const archivo of registros) {
    const revision = revisiones[archivo.id];

    if (!revision) {
      tecnicasPendientes++;
      linguisticasPendientes++;
      continue;
    }

    if (revision.estadoTecnico === "aprobada") {
      tecnicasAprobadas++;
    } else if (revision.estadoTecnico === "requiere-correccion") {
      tecnicasConCorrecciones++;
    } else {
      tecnicasPendientes++;
    }

    if (revision.estadoLinguistico === "validada") {
      linguisticasValidadas++;
    } else if (revision.estadoLinguistico === "en-revision") {
      linguisticasEnRevision++;
    } else if (revision.estadoLinguistico === "requiere-revision") {
      linguisticasRequierenRevision++;
    } else {
      linguisticasPendientes++;
    }
  }

  return {
    total: registros.length,
    tecnicasAprobadas,
    tecnicasPendientes,
    tecnicasConCorrecciones,
    linguisticasValidadas,
    linguisticasPendientes,
    linguisticasEnRevision,
    linguisticasRequierenRevision,
  };
}