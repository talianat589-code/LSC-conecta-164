
import { etiquetasLSC50 } from "./lsc50Labels";

export const CLAVE_MANIFIESTO_LSC50 =
  "lsc-conecta-manifiesto-lsc50-v1";

export type ModalidadArchivoLSC50 =
  | "color_face"
  | "color_body"
  | "gray_depth"
  | "gray_ir"
  | "face_landmarks"
  | "body_landmarks"
  | "hands_landmarks"
  | "imu_info"
  | "imu_sto"
  | "imu_raw"
  | "imu_opensim";

export type TipoArchivoLSC50 =
  | "muestra"
  | "auxiliar";

export type RegistroArchivoLSC50 = {
  id: string;
  rutaRelativa: string;
  nombreArchivo: string;
  modalidad: ModalidadArchivoLSC50;
  tipoArchivo?: TipoArchivoLSC50;
  codigoClase: string;
  concepto: string;
  codigoParticipante: string;
  codigoRepeticion: string;
  extension: string;
  estadoTecnico: "pendiente";
  estadoLingüistico: "pendiente";
  fuenteId: "lsc50";
  fechaRegistro: string;
};

export type ResultadoImportacionLSC50 = {
  valido: boolean;
  registros: RegistroArchivoLSC50[];
  errores: string[];
  advertencias: string[];
};

const modalidadesValidas: ModalidadArchivoLSC50[] = [
  "color_face",
  "color_body",
  "gray_depth",
  "gray_ir",
  "face_landmarks",
  "body_landmarks",
  "hands_landmarks",
  "imu_info",
  "imu_sto",
  "imu_raw",
  "imu_opensim",
];

const extensionesPorModalidad: Record<
  ModalidadArchivoLSC50,
  string[]
> = {
  color_face: [".avi"],
  color_body: [".avi"],
  gray_depth: [".avi"],
  gray_ir: [".avi"],
  face_landmarks: [".csv"],
  body_landmarks: [".csv"],
  hands_landmarks: [".csv"],
  imu_info: [".txt", ".osim"],
  imu_sto: [".sto"],
  imu_raw: [".xlsx"],
  imu_opensim: [".mot"],
};

const modalidadesDeMuestra: ModalidadArchivoLSC50[] = [
  "color_face",
  "color_body",
  "gray_depth",
  "gray_ir",
  "face_landmarks",
  "body_landmarks",
  "hands_landmarks",
  "imu_sto",
  "imu_raw",
  "imu_opensim",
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

function obtenerTexto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

function extensionArchivo(nombre: string): string {
  const punto = nombre.lastIndexOf(".");
  return punto >= 0
    ? nombre.slice(punto).toLowerCase()
    : "";
}

function rutaSegura(ruta: string): boolean {
  const normalizada = ruta.replace(/\\/g, "/");
  const partes = normalizada.split("/");

  return (
    normalizada.length > 0 &&
    !normalizada.startsWith("/") &&
    !partes.includes("..") &&
    !partes.includes("") &&
    !/^[a-z]:/i.test(normalizada)
  );
}

function crearId(ruta: string): string {
  return ruta
    .replace(/\\/g, "/")
    .toLowerCase();
}

function analizarRegistro(
  valor: unknown,
  indice: number
):
  | { valido: true; registro: RegistroArchivoLSC50 }
  | { valido: false; error: string } {
  if (!esObjeto(valor)) {
    return {
      valido: false,
      error: `Registro ${indice + 1}: se esperaba un objeto.`,
    };
  }

  const rutaRelativa = obtenerTexto(valor.rutaRelativa);
  const modalidad = obtenerTexto(valor.modalidad);

  const nombreArchivo = rutaRelativa
    .replace(/\\/g, "/")
    .split("/")
    .pop() ?? "";

  if (!rutaSegura(rutaRelativa)) {
    return {
      valido: false,
      error: `Registro ${indice + 1}: la ruta está vacía o no es segura.`,
    };
  }

  if (
    !modalidadesValidas.includes(
      modalidad as ModalidadArchivoLSC50
    )
  ) {
    return {
      valido: false,
      error: `Registro ${indice + 1}: modalidad desconocida.`,
    };
  }

  const modalidadValidada =
    modalidad as ModalidadArchivoLSC50;

  const extension = extensionArchivo(nombreArchivo);

  if (
    !extensionesPorModalidad[modalidadValidada].includes(
      extension
    )
  ) {
    return {
      valido: false,
      error: `Registro ${indice + 1}: extensión no permitida para ${modalidad}.`,
    };
  }

  const esAuxiliar = modalidadValidada === "imu_info";

  let codigoClase = "";
  let concepto = "Archivo auxiliar IMU";
  let codigoParticipante = "";
  let codigoRepeticion = "";

  if (!esAuxiliar) {
    const nombreSinExtension =
      nombreArchivo.slice(0, -extension.length);

    const coincidencia = nombreSinExtension.match(
      /^(\d{4})_(\d{4})_(\d{4})$/
    );

    if (!coincidencia) {
      return {
        valido: false,
        error: `Registro ${indice + 1}: el nombre debe cumplir el patrón CCCC_PPPP_RRRR.`,
      };
    }

    codigoClase = coincidencia[1];

    const etiqueta = etiquetasLSC50.find(
      (item) => item.codigo === codigoClase
    );

    if (!etiqueta) {
      return {
        valido: false,
        error: `Registro ${indice + 1}: el código de clase ${codigoClase} no existe en LSC50.`,
      };
    }

    concepto = etiqueta.concepto;
    codigoParticipante = coincidencia[2];
    codigoRepeticion = coincidencia[3];
  }

  return {
    valido: true,
    registro: {
      id: crearId(rutaRelativa),
      rutaRelativa,
      nombreArchivo,
      modalidad: modalidadValidada,
      tipoArchivo: esAuxiliar ? "auxiliar" : "muestra",
      codigoClase,
      concepto,
      codigoParticipante,
      codigoRepeticion,
      extension,
      estadoTecnico: "pendiente",
      estadoLingüistico: "pendiente",
      fuenteId: "lsc50",
      fechaRegistro: new Date().toISOString(),
    },
  };
}

export function validarRegistroManifiestoLSC50(
  valor: unknown
): valor is RegistroArchivoLSC50 {
  if (!esObjeto(valor)) return false;

  const resultado = analizarRegistro(valor, 0);

  if (!resultado.valido) return false;

  const esperado = resultado.registro;

  return (
    valor.id === esperado.id &&
    valor.rutaRelativa === esperado.rutaRelativa &&
    valor.nombreArchivo === esperado.nombreArchivo &&
    valor.modalidad === esperado.modalidad &&
    (valor.tipoArchivo === undefined ||
      valor.tipoArchivo === esperado.tipoArchivo) &&
    valor.codigoClase === esperado.codigoClase &&
    valor.concepto === esperado.concepto &&
    valor.codigoParticipante === esperado.codigoParticipante &&
    valor.codigoRepeticion === esperado.codigoRepeticion &&
    valor.extension === esperado.extension &&
    valor.estadoTecnico === "pendiente" &&
    valor.estadoLingüistico === "pendiente" &&
    valor.fuenteId === "lsc50" &&
    typeof valor.fechaRegistro === "string" &&
    Number.isFinite(Date.parse(valor.fechaRegistro))
  );
}

export function validarManifiestoLSC50(
  contenido: unknown
): ResultadoImportacionLSC50 {
  const errores: string[] = [];
  const advertencias: string[] = [];
  const registros: RegistroArchivoLSC50[] = [];

  if (!esObjeto(contenido)) {
    return {
      valido: false,
      registros,
      errores: ["El manifiesto debe ser un objeto JSON."],
      advertencias,
    };
  }

  if (
    contenido.formato !== "lsc50-manifest-v1" ||
    contenido.fuente !== "LSC50"
  ) {
    return {
      valido: false,
      registros,
      errores: [
        "El archivo no corresponde al formato de manifiesto LSC50.",
      ],
      advertencias,
    };
  }

  if (!Array.isArray(contenido.registros)) {
    return {
      valido: false,
      registros,
      errores: [
        "El manifiesto debe contener una lista llamada registros.",
      ],
      advertencias,
    };
  }

  const rutasRegistradas = new Set<string>();

  contenido.registros.forEach((item, indice) => {
    const resultado = analizarRegistro(item, indice);

    if (!resultado.valido) {
      errores.push(resultado.error);
      return;
    }

    const id = resultado.registro.id;

    if (rutasRegistradas.has(id)) {
      errores.push(
        `Registro ${indice + 1}: ruta duplicada (${resultado.registro.rutaRelativa}).`
      );
      return;
    }

    rutasRegistradas.add(id);
    registros.push(resultado.registro);
  });

  if (registros.length === 0 && errores.length === 0) {
    advertencias.push(
      "El manifiesto no contiene archivos para registrar."
    );
  }

  return {
    valido: errores.length === 0,
    registros,
    errores,
    advertencias,
  };
}

export function cargarManifiestoLSC50():
  RegistroArchivoLSC50[] {
  try {
    const contenido = localStorage.getItem(
      CLAVE_MANIFIESTO_LSC50
    );

    if (!contenido) return [];

    const datos: unknown = JSON.parse(contenido);

    if (!Array.isArray(datos)) return [];

    return datos
      .filter(validarRegistroManifiestoLSC50)
      .map((registro) => ({
        ...registro,
        tipoArchivo:
          registro.tipoArchivo ??
          (registro.modalidad === "imu_info"
            ? "auxiliar"
            : "muestra"),
      }));
  } catch {
    return [];
  }
}

export function guardarManifiestoLSC50(
  registros: RegistroArchivoLSC50[]
): boolean {
  try {
    localStorage.setItem(
      CLAVE_MANIFIESTO_LSC50,
      JSON.stringify(registros)
    );

    return true;
  } catch {
    return false;
  }
}

export function agregarRegistrosManifiestoLSC50(
  nuevos: RegistroArchivoLSC50[]
): {
  guardado: boolean;
  agregados: number;
  duplicados: number;
} {
  const existentes = cargarManifiestoLSC50();

  const ids = new Set(
    existentes.map((registro) => registro.id)
  );

  let agregados = 0;
  let duplicados = 0;

  for (const registro of nuevos) {
    if (ids.has(registro.id)) {
      duplicados++;
      continue;
    }

    existentes.push(registro);
    ids.add(registro.id);
    agregados++;
  }

  return {
    guardado: guardarManifiestoLSC50(existentes),
    agregados,
    duplicados,
  };
}

export function contarArchivosPorModalidadLSC50(
  registros: RegistroArchivoLSC50[]
): Record<ModalidadArchivoLSC50, number> {
  const conteos: Record<ModalidadArchivoLSC50, number> = {
    color_face: 0,
    color_body: 0,
    gray_depth: 0,
    gray_ir: 0,
    face_landmarks: 0,
    body_landmarks: 0,
    hands_landmarks: 0,
    imu_info: 0,
    imu_sto: 0,
    imu_raw: 0,
    imu_opensim: 0,
  };

  for (const registro of registros) {
    conteos[registro.modalidad]++;
  }

  return conteos;
}

export function contarMuestrasLSC50(
  registros: RegistroArchivoLSC50[]
): number {
  return registros.filter((registro) =>
    modalidadesDeMuestra.includes(registro.modalidad)
  ).length;
}
