const PDFDocument = require("pdfkit");

const COLOR_PRIMARY = "#1a5276";
const COLOR_SECONDARY = "#2e86c1";
const COLOR_LIGHT = "#d6eaf8";
const COLOR_GRAY = "#7f8c8d";
const COLOR_DARK = "#1c2833";

// PDF de listado general
const generateListPDF = (referrals) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "LETTER" });
    const chunks = [];

    doc.on("data", chunk => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header
    doc.rect(0, 0, doc.page.width, 90).fill(COLOR_PRIMARY);
    doc.fillColor("white").fontSize(20).font("Helvetica-Bold")
      .text("Complejo Educativo Jorge Lardé", 50, 25, { align: "center" });
    doc.fontSize(12).font("Helvetica")
      .text("Listado General — Remisiones Psicológicas", 50, 52, { align: "center" });

    const fecha = new Date().toLocaleDateString("es-SV", { year: "numeric", month: "long", day: "numeric" });
    doc.fontSize(9).fillColor("white").opacity(0.8)
      .text(`Generado el ${fecha}`, 50, 72, { align: "center" });

    doc.opacity(1);

    // Tabla
    const startY = 115;
    const colWidths = [200, 80, 60, 120];
    const colX = [50, 250, 330, 390];
    const headers = ["Nombre del Estudiante", "Grado", "Sección", "Teléf. Responsable"];
    const rowH = 28;

    // Header de tabla
    doc.rect(50, startY, 512, rowH).fill(COLOR_SECONDARY);
    headers.forEach((h, i) => {
      doc.fillColor("white").fontSize(9).font("Helvetica-Bold")
        .text(h, colX[i] + 4, startY + 9, { width: colWidths[i] - 8 });
    });

    // Filas
    referrals.forEach((r, idx) => {
      const y = startY + rowH + (idx * rowH);
      if (y > doc.page.height - 80) {
        doc.addPage();
      }

      const bg = idx % 2 === 0 ? "#f4f6f7" : "white";
      doc.rect(50, y, 512, rowH).fill(bg);

      // Borde sutil
      doc.rect(50, y, 512, rowH).stroke("#dce7f0").lineWidth(0.3);

      const row = [
        r.nombreEstudiante,
        r.grado,
        r.seccion,
        r.responsable?.telefono || "—"
      ];
      row.forEach((val, i) => {
        doc.fillColor(COLOR_DARK).fontSize(9).font("Helvetica")
          .text(val, colX[i] + 4, y + 9, { width: colWidths[i] - 8, ellipsis: true });
      });
    });

    const totalY = startY + rowH + (referrals.length * rowH) + 15;
    doc.fillColor(COLOR_GRAY).fontSize(9).font("Helvetica-Oblique")
      .text(`Total de registros: ${referrals.length}`, 50, totalY + 10);

    // Footer
    doc.rect(0, doc.page.height - 35, doc.page.width, 35).fill(COLOR_PRIMARY);
    doc.fillColor("white").fontSize(8).opacity(0.8)
      .text("Sistema de Remisión Psicológica — Uso interno", 50, doc.page.height - 22, { align: "center" });

    doc.end();
  });
};

// PDF de caso individual
const generateCasePDF = (r) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "LETTER" });
    const chunks = [];

    doc.on("data", chunk => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header
    doc.rect(0, 0, doc.page.width, 100).fill(COLOR_PRIMARY);
    doc.fillColor("white").fontSize(18).font("Helvetica-Bold")
      .text("Complejo Educativo Jorge Lardé", 50, 20, { align: "center" });
    doc.fontSize(12).font("Helvetica")
      .text("Ficha de Remisión Psicológica", 50, 48, { align: "center" });

    const fecha = new Date(r.fechaRegistro || r.createdAt).toLocaleDateString("es-SV", {
      year: "numeric", month: "long", day: "numeric"
    });
    doc.fontSize(9).opacity(0.8)
      .text(`Fecha de registro: ${fecha}`, 50, 72, { align: "center" });
    doc.opacity(1);

    let y = 120;

    const drawSection = (title, fields) => {
      // Encabezado de sección
      doc.rect(50, y, 512, 26).fill(COLOR_SECONDARY);
      doc.fillColor("white").fontSize(11).font("Helvetica-Bold")
        .text(title, 60, y + 7);
      y += 32;

      // Campos
      fields.forEach(([label, value]) => {
        doc.rect(50, y, 512, 26).fill(y % 52 === 0 ? "#f4f6f7" : "white");
        doc.rect(50, y, 512, 26).stroke("#dce7f0").lineWidth(0.3);

        doc.fillColor(COLOR_GRAY).fontSize(9).font("Helvetica-Bold")
          .text(label, 60, y + 8, { width: 160 });
        doc.fillColor(COLOR_DARK).fontSize(9).font("Helvetica")
          .text(value || "—", 230, y + 8, { width: 320 });
        y += 26;
      });
      y += 10;
    };

    drawSection("Datos del Estudiante", [
      ["Nombre completo:", r.nombreEstudiante],
      ["Edad:", `${r.edad} años`],
      ["Grado:", r.grado],
      ["Sección:", r.seccion],
      ["Docente que remite:", r.nombreDocente],
    ]);

    // Motivo de consulta (caja especial)
    doc.rect(50, y, 512, 26).fill(COLOR_SECONDARY);
    doc.fillColor("white").fontSize(11).font("Helvetica-Bold")
      .text("Motivo de Consulta", 60, y + 7);
    y += 32;

    const motivoH = Math.max(60, Math.ceil(r.motivoConsulta.length / 90) * 18 + 20);
    doc.rect(50, y, 512, motivoH).fill("#f4f6f7").stroke("#dce7f0").lineWidth(0.5);
    doc.fillColor(COLOR_DARK).fontSize(10).font("Helvetica")
      .text(r.motivoConsulta, 60, y + 12, { width: 492, lineGap: 4 });
    y += motivoH + 15;

    drawSection("Datos del Responsable", [
      ["Nombre:", r.responsable?.nombre],
      ["Parentesco:", r.responsable?.parentesco],
      ["Número de teléfono:", r.responsable?.telefono],
    ]);

    // Estado
    const estadoColor = r.estado === "atendido" ? "#1e8449" : r.estado === "en_proceso" ? "#b7950b" : "#922b21";
    doc.rect(50, y, 512, 34).fill(estadoColor).opacity(0.1);
    doc.opacity(1);
    doc.rect(50, y, 512, 34).stroke(estadoColor).lineWidth(0.5);
    doc.fillColor(estadoColor).fontSize(10).font("Helvetica-Bold")
      .text(`Estado del caso: ${r.estado?.replace("_", " ").toUpperCase() || "PENDIENTE"}`, 60, y + 12);

    // Footer
    doc.rect(0, doc.page.height - 35, doc.page.width, 35).fill(COLOR_PRIMARY);
    doc.fillColor("white").fontSize(8).opacity(0.8)
      .text("Sistema de Remisión Psicológica — Uso interno y confidencial", 50, doc.page.height - 22, { align: "center" });

    doc.end();
  });
};

module.exports = { generateListPDF, generateCasePDF };
