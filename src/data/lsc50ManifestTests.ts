
import {
  validarManifiestoLSC50,
  validarRegistroManifiestoLSC50,
  type ModalidadArchivoLSC50,
} from "./lsc50Manifest";

export type ResultadoPruebaManifiestoLSC50 = {
  nombre: string;
  estado: "Aprobada" | "Fallida";
  detalle: string;
};

function crearManifiesto(
  archivos: {
    rutaRelativa: string;
    modalidad: ModalidadArchivoLSC50;
  }[]
) {
  return validarManifiestoLSC50({
    formato: "lsc50-manifest-v1",
    fuente: "LSC50",
    registros: archivos.map((archivo) => ({
      rutaRelativa: archivo.rutaRelativa,
      modalidad: archivo.modalidad,
    })),
  });
}

function agregarResultado(
  resultados: ResultadoPruebaManifiestoLSC50[],
  nombre: string,
  correcto: boolean,
  detalleCorrecto: string,
  detalleError: string
) {
  resultados.push({
    nombre,
    estado: correcto ? "Aprobada" : "Fallida",
    detalle: correcto ? detalleCorrecto : detalleError,
  });
}

export function ejecutarPruebasManifiestoLSC50():
  ResultadoPruebaManifiestoLSC50[] {
  const resultados: ResultadoPruebaManifiestoLSC50[] = [];

  // Prueba 1: muestra de vídeo con identificador válido.
  const video = crearManifiesto([
    {
      rutaRelativa:
        "VIDEOS/COLOR_FACE/0001_0002_0003.avi",
      modalidad: "color_face",
    },
  ]);

  agregarResultado(
    resultados,
    "Identificación de una muestra de vídeo",
    video.valido &&
      video.registros[0]?.tipoArchivo === "muestra" &&
      video.registros[0]?.codigoClase === "0001",
    "Reconoció el vídeo como muestra y extrajo su código de clase.",
    "No reconoció correctamente el archivo de vídeo."
  );

  // Prueba 2: archivo auxiliar INFO sin código de muestra.
  const info = crearManifiesto([
    {
      rutaRelativa: "IMU/INFO/modelo.osim",
      modalidad: "imu_info",
    },
  ]);

  agregarResultado(
    resultados,
    "Aceptación de archivo auxiliar INFO",
    info.valido &&
      info.registros[0]?.tipoArchivo === "auxiliar" &&
      info.registros[0]?.codigoClase === "",
    "Aceptó el archivo auxiliar sin inventar clase, participante ni repetición.",
    "No reconoció correctamente el archivo auxiliar INFO."
  );

  // Prueba 3: extensión no permitida en INFO.
  const infoInvalido = crearManifiesto([
    {
      rutaRelativa: "IMU/INFO/datos.csv",
      modalidad: "imu_info",
    },
  ]);

  agregarResultado(
    resultados,
    "Rechazo de extensión incorrecta en INFO",
    !infoInvalido.valido,
    "Rechazó el archivo CSV en la modalidad INFO.",
    "Aceptó una extensión que no está permitida para INFO."
  );

  // Prueba 4: STO mantiene el identificador de muestra.
  const sto = crearManifiesto([
    {
      rutaRelativa: "IMU/STO/0001_0002_0003.sto",
      modalidad: "imu_sto",
    },
  ]);

  agregarResultado(
    resultados,
    "Identificación de archivo STO",
    sto.valido &&
      sto.registros[0]?.tipoArchivo === "muestra" &&
      sto.registros[0]?.codigoParticipante === "0002",
    "Reconoció el archivo STO con su identificador original.",
    "No reconoció correctamente el identificador del archivo STO."
  );

  // Prueba 5: una ruta que intenta salir de la carpeta debe rechazarse.
  const rutaInsegura = crearManifiesto([
    {
      rutaRelativa:
        "../OTRA_CARPETA/0001_0002_0003.avi",
      modalidad: "color_face",
    },
  ]);

  agregarResultado(
    resultados,
    "Rechazo de rutas inseguras",
    !rutaInsegura.valido,
    "Rechazó una ruta que intenta salir de la carpeta del conjunto.",
    "Aceptó una ruta insegura."
  );

  // Prueba 6: no se permite registrar dos veces la misma ruta.
  const duplicado = crearManifiesto([
    {
      rutaRelativa:
        "VIDEOS/COLOR_FACE/0001_0002_0003.avi",
      modalidad: "color_face",
    },
    {
      rutaRelativa:
        "VIDEOS/COLOR_FACE/0001_0002_0003.avi",
      modalidad: "color_face",
    },
  ]);

  agregarResultado(
    resultados,
    "Detección de rutas duplicadas",
    !duplicado.valido &&
      duplicado.errores.some((error) =>
        error.includes("duplicada")
      ),
    "Detectó la ruta repetida y evitó duplicar el registro.",
    "No detectó correctamente la ruta duplicada."
  );

  // Prueba 7: compatibilidad con registros anteriores.
  const registroAnterior = crearManifiesto([
    {
      rutaRelativa:
        "VIDEOS/COLOR_BODY/0001_0002_0003.avi",
      modalidad: "color_body",
    },
  ]).registros[0];

  if (registroAnterior) {
    const registroAntiguo = { ...registroAnterior };
    delete registroAntiguo.tipoArchivo;

    agregarResultado(
      resultados,
      "Compatibilidad con registros anteriores",
      validarRegistroManifiestoLSC50(registroAntiguo),
      "Aceptó un registro anterior que todavía no tenía tipoArchivo.",
      "Rechazó un registro anterior compatible."
    );
  } else {
    agregarResultado(
      resultados,
      "Compatibilidad con registros anteriores",
      false,
      "",
      "No se pudo crear el registro de prueba."
    );
  }

  return resultados;
}
