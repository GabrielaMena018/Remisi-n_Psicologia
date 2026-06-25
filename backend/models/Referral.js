const mongoose = require("mongoose");

const referralSchema = new mongoose.Schema({
  // Datos del estudiante
  nombreEstudiante: { type: String, required: true, trim: true },
  edad: { type: Number, required: true },
  grado: { type: String, required: true, trim: true },
  seccion: { type: String, required: true, trim: true },
  motivoConsulta: { type: String, required: true, trim: true },

  // Docente que remite
  nombreDocente: { type: String, required: true, trim: true },

  // Datos del responsable
  responsable: {
    nombre: { type: String, required: true, trim: true },
    parentesco: { type: String, required: true, trim: true },
    telefono: { type: String, required: true, trim: true }
  },

  // Metadata
  fechaRegistro: { type: Date, default: Date.now },
  estado: { type: String, enum: ["pendiente", "en_proceso", "atendido"], default: "pendiente" }
}, { timestamps: true });

module.exports = mongoose.model("Referral", referralSchema);
