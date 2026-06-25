import { useState } from "react";
import api from "../api";
import "./FormPage.css";

const GRADOS = [
  "Parvularia",
  "1° grado", "2° grado", "3° grado",
  "4° grado", "5° grado", "6° grado",
  "7° grado", "8° grado", "9° grado",
  "1° Bachillerato", "2° Bachillerato", "3° Bachillerato"
];

const SECCIONES = ["A", "B", "C", "D", "E", "F"];

const initialForm = {
  nombreEstudiante: "",
  edad: "",
  grado: "",
  seccion: "",
  motivoConsulta: "",
  nombreDocente: "",
  responsableNombre: "",
  responsableParentesco: "",
  responsableTelefono: ""
};

export default function FormPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success"|"error", msg }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      await api.post("/referrals", {
        nombreEstudiante: form.nombreEstudiante.trim(),
        edad: Number(form.edad),
        grado: form.grado,
        seccion: form.seccion,
        motivoConsulta: form.motivoConsulta.trim(),
        nombreDocente: form.nombreDocente.trim(),
        responsable: {
          nombre: form.responsableNombre.trim(),
          parentesco: form.responsableParentesco.trim(),
          telefono: form.responsableTelefono.trim()
        }
      });

      setStatus({ type: "success", msg: "✅ Remisión registrada exitosamente. Se notificará al equipo de psicología." });
      setForm(initialForm);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const msg = err.response?.data?.error || "Error al enviar el formulario. Intente de nuevo.";
      setStatus({ type: "error", msg: `❌ ${msg}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-header">
        <div className="form-header-inner">
          <div className="school-logo">🏫</div>
          <div>
            <h1>Complejo Educativo Jorge Lardé</h1>
            <p>Sistema de Remisión Psicológica</p>
          </div>
        </div>
      </div>

      <div className="form-container">
        {status && (
          <div className={`alert alert-${status.type === "success" ? "success" : "error"}`}>
            {status.msg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Sección estudiante */}
          <div className="form-section">
            <div className="form-section-title">
              <span>👤</span> Datos del Estudiante
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Nombre completo <span className="req">*</span></label>
                <input
                  className="form-control"
                  name="nombreEstudiante"
                  value={form.nombreEstudiante}
                  onChange={handleChange}
                  placeholder="Apellidos y nombres"
                  required
                />
              </div>

              <div className="form-group">
                <label>Edad <span className="req">*</span></label>
                <input
                  className="form-control"
                  name="edad"
                  type="number"
                  min="4"
                  max="25"
                  value={form.edad}
                  onChange={handleChange}
                  placeholder="Ej: 12"
                  required
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Grado <span className="req">*</span></label>
                <select className="form-control" name="grado" value={form.grado} onChange={handleChange} required>
                  <option value="">Seleccione grado</option>
                  {GRADOS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Sección <span className="req">*</span></label>
                <select className="form-control" name="seccion" value={form.seccion} onChange={handleChange} required>
                  <option value="">Seleccione</option>
                  {SECCIONES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Docente que remite <span className="req">*</span></label>
              <input
                className="form-control"
                name="nombreDocente"
                value={form.nombreDocente}
                onChange={handleChange}
                placeholder="Nombre del docente orientador/a"
                required
              />
            </div>
          </div>

          {/* Motivo */}
          <div className="form-section">
            <div className="form-section-title">
              <span>📋</span> Motivo de Consulta
            </div>
            <div className="form-group">
              <label>Descripción del motivo <span className="req">*</span></label>
              <textarea
                className="form-control"
                name="motivoConsulta"
                value={form.motivoConsulta}
                onChange={handleChange}
                placeholder="Describa el motivo por el cual remite al estudiante al servicio psicológico..."
                rows={5}
                required
              />
            </div>
          </div>

          {/* Responsable */}
          <div className="form-section">
            <div className="form-section-title">
              <span>👨‍👩‍👦</span> Datos del Responsable
            </div>

            <div className="form-group">
              <label>Nombre del responsable <span className="req">*</span></label>
              <input
                className="form-control"
                name="responsableNombre"
                value={form.responsableNombre}
                onChange={handleChange}
                placeholder="Nombre completo del padre/madre/tutor"
                required
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Parentesco <span className="req">*</span></label>
                <select className="form-control" name="responsableParentesco" value={form.responsableParentesco} onChange={handleChange} required>
                  <option value="">Seleccione</option>
                  <option>Madre</option>
                  <option>Padre</option>
                  <option>Abuelo/a</option>
                  <option>Tío/a</option>
                  <option>Hermano/a</option>
                  <option>Tutor/a legal</option>
                  <option>Otro</option>
                </select>
              </div>

              <div className="form-group">
                <label>Número de teléfono <span className="req">*</span></label>
                <input
                  className="form-control"
                  name="responsableTelefono"
                  value={form.responsableTelefono}
                  onChange={handleChange}
                  placeholder="0000-0000"
                  required
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-submit" disabled={loading}>
            {loading ? <><span className="btn-spinner" /> Enviando...</> : "📨 Enviar Remisión"}
          </button>
        </form>

        <div className="form-footer-note">
          <a href="/admin/login">🔒 Acceso Administrador</a>
        </div>
      </div>
    </div>
  );
}
