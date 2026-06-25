const express = require("express");
const router = express.Router();
const Referral = require("../models/Referral");
const authMiddleware = require("../middleware/auth");
const { sendNewReferralEmail } = require("../controllers/emailService");
const { generateListPDF, generateCasePDF } = require("../controllers/pdfService");

// POST /api/referrals — crear nueva remisión (público para maestras)
router.post("/", async (req, res) => {
  try {
    const {
      nombreEstudiante, edad, grado, seccion, motivoConsulta,
      nombreDocente, responsable
    } = req.body;

    // Validaciones básicas
    if (!nombreEstudiante || !edad || !grado || !seccion || !motivoConsulta || !nombreDocente) {
      return res.status(400).json({ error: "Todos los campos del estudiante son requeridos" });
    }
    if (!responsable?.nombre || !responsable?.parentesco || !responsable?.telefono) {
      return res.status(400).json({ error: "Todos los datos del responsable son requeridos" });
    }

    const referral = new Referral({
      nombreEstudiante, edad, grado, seccion, motivoConsulta,
      nombreDocente, responsable
    });

    await referral.save();

    // Enviar correo al admin (async, no bloquear respuesta)
    sendNewReferralEmail(referral).catch(console.error);

    res.status(201).json({ message: "Remisión registrada exitosamente", referral });
  } catch (error) {
    console.error("Error creando remisión:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// GET /api/referrals — listar todas (solo admin)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { search, grado, estado, page = 1, limit = 50 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { nombreEstudiante: { $regex: search, $options: "i" } },
        { nombreDocente: { $regex: search, $options: "i" } },
        { "responsable.nombre": { $regex: search, $options: "i" } }
      ];
    }
    if (grado) query.grado = grado;
    if (estado) query.estado = estado;

    const total = await Referral.countDocuments(query);
    const referrals = await Referral.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ referrals, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ error: "Error obteniendo remisiones" });
  }
});

// GET /api/referrals/:id — obtener una (solo admin)
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const referral = await Referral.findById(req.params.id);
    if (!referral) return res.status(404).json({ error: "Remisión no encontrada" });
    res.json(referral);
  } catch (error) {
    res.status(500).json({ error: "Error obteniendo remisión" });
  }
});

// PATCH /api/referrals/:id/estado — actualizar estado (solo admin)
router.patch("/:id/estado", authMiddleware, async (req, res) => {
  try {
    const { estado } = req.body;
    if (!["pendiente", "en_proceso", "atendido"].includes(estado)) {
      return res.status(400).json({ error: "Estado inválido" });
    }
    const referral = await Referral.findByIdAndUpdate(
      req.params.id, { estado }, { new: true }
    );
    if (!referral) return res.status(404).json({ error: "No encontrada" });
    res.json(referral);
  } catch (error) {
    res.status(500).json({ error: "Error actualizando estado" });
  }
});

// DELETE /api/referrals/:id (solo admin)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const referral = await Referral.findByIdAndDelete(req.params.id);
    if (!referral) return res.status(404).json({ error: "No encontrada" });
    res.json({ message: "Remisión eliminada" });
  } catch (error) {
    res.status(500).json({ error: "Error eliminando remisión" });
  }
});

// GET /api/referrals/pdf/listado — PDF listado general (solo admin)
router.get("/pdf/listado", authMiddleware, async (req, res) => {
  try {
    const referrals = await Referral.find().sort({ createdAt: -1 });
    const pdfBuffer = await generateListPDF(referrals);

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=listado-remisiones.pdf",
      "Content-Length": pdfBuffer.length
    });
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error generando PDF listado:", error);
    res.status(500).json({ error: "Error generando PDF" });
  }
});

// GET /api/referrals/pdf/caso/:id — PDF caso individual (solo admin)
router.get("/pdf/caso/:id", authMiddleware, async (req, res) => {
  try {
    const referral = await Referral.findById(req.params.id);
    if (!referral) return res.status(404).json({ error: "No encontrada" });

    const pdfBuffer = await generateCasePDF(referral);

    const filename = `caso-${referral.nombreEstudiante.replace(/\s+/g, "-")}.pdf`;
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=${filename}`,
      "Content-Length": pdfBuffer.length
    });
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error generando PDF caso:", error);
    res.status(500).json({ error: "Error generando PDF" });
  }
});

module.exports = router;
