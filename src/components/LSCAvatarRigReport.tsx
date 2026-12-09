
import { useState } from "react";

export type RegistroHuesoEMA = {
  nombre: string;
  padre: string;
  hijos: string[];
  posicionLocal: {
    x: number;
    y: number;
    z: number;
  };
  rotacionLocalRad: {
    x: number;
    y: number;
    z: number;
  };
};

type Props = {
  huesos: RegistroHuesoEMA[];
};

export default function LSCAvatarRigReport({
  huesos,
}: Props) {
  const [mensaje, setMensaje] = useState("");

  function exportarInventario() {
    if (huesos.length === 0) {
      setMensaje(
        "Todavía no hay huesos disponibles para exportar."
      );
      return;
    }

    const informe = {
      proyecto: "LSC Conecta",
      modelo: "EMA.glb",
      tipoDocumento: "inventario_tecnico_del_esqueleto",
      versionFormato: "1.0.0",
      fechaExportacion: new Date().toISOString(),
      cantidadHuesos: huesos.length,
      incluyeJerarquia: true,
      incluyeTransformacionesLocales: true,
      estadoValidacion:
        "inventario_tecnico_no_validado_para_movimientos_LSC",
      observacion:
        "Este documento registra la estructura técnica del modelo. No contiene señas, equivalencias lingüísticas ni movimientos autorizados.",
      huesos,
    };

    const contenido = JSON.stringify(informe, null, 2);
    const archivo = new Blob(
      [contenido],
      { type: "application/json;charset=utf-8" }
    );

    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = "ema-rig-inventario.json";

    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

    setMensaje(
      "Inventario técnico de EMA exportado correctamente."
    );
  }

  return (
    <section className="lsc-avatar-rig-report">
      <h4>Inventario técnico del esqueleto EMA</h4>

      <p>
        Registro de la estructura real del modelo 3D:
        articulaciones, jerarquía y transformaciones locales
        originales.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(130px, 1fr))",
          gap: "10px",
          margin: "14px 0",
        }}
      >
        <article>
          <strong>{huesos.length}</strong>
          <p>Huesos detectados</p>
        </article>

        <article>
          <strong>
            {
              huesos.filter(
                (hueso) => hueso.hijos.length > 0
              ).length
            }
          </strong>
          <p>Huesos con descendientes</p>
        </article>

        <article>
          <strong>
            {
              huesos.filter(
                (hueso) =>
                  hueso.padre === "Raíz / sin padre"
              ).length
            }
          </strong>
          <p>Elementos raíz</p>
        </article>
      </div>

      <button
        type="button"
        onClick={exportarInventario}
        disabled={huesos.length === 0}
      >
        Descargar inventario EMA JSON
      </button>

      {mensaje && (
        <p role="status" aria-live="polite">
          {mensaje}
        </p>
      )}

      <details>
        <summary>Consultar jerarquía de huesos</summary>

        {huesos.length === 0 ? (
          <p>Esperando la carga del modelo EMA.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                minWidth: "540px",
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr>
                  <th style={{ textAlign: "left", padding: "8px" }}>
                    Hueso
                  </th>
                  <th style={{ textAlign: "left", padding: "8px" }}>
                    Padre
                  </th>
                  <th style={{ textAlign: "left", padding: "8px" }}>
                    Huesos hijos
                  </th>
                </tr>
              </thead>

              <tbody>
                {huesos.map((hueso, indice) => (
                  <tr key={`${hueso.nombre}-${indice}`}>
                    <td style={{ padding: "8px" }}>
                      {hueso.nombre}
                    </td>
                    <td style={{ padding: "8px" }}>
                      {hueso.padre}
                    </td>
                    <td style={{ padding: "8px" }}>
                      {hueso.hijos.length > 0
                        ? hueso.hijos.join(", ")
                        : "Sin hijos directos"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </details>

      <p>
        Este inventario es una descripción técnica del modelo.
        No determina qué articulaciones corresponden a una seña
        ni certifica compatibilidad lingüística.
      </p>
    </section>
  );
}
