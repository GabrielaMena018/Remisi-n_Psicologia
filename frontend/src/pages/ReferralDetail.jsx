import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import "./ReferralDetail.css";

const ESTADO_LABELS = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  atendido: "Atendido"
};

export default function ReferralDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [referral, setReferral] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    api.get(`/referrals/${id}`)
      .then(res => setReferral(res.data))
      .catch(() => navigate("/admin"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const res = await api.get(`/referrals/pdf/caso/${id}`, { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `caso-${referral.nombreEstudiante.replace(/\s+/g, "-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Error generando PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  const handleEstado = async (e) => {
    const estado = e.target.value;
    await api.patch(`/referrals/${id}/estado`, { estado });
    setReferral(prev => ({ ...prev, estado }));
  };

  if (loading) return <div className="detail-loading"><div className="spinner" /></div>;
  if (!referral) return null;

  const fecha = new Date(referral.createdAt).toLocaleDateString("es-SV", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  return (
    <div className="detail-page">
      <div className="detail-header">
        <button className="btn btn-secondary back-btn" onClick={() => navigate("/admin")}>
          ← Volver
        </button>
        <div className="detail-header-title">
          <h1>Ficha de Remisión</h1>
          <p>Complejo Educativo Jorge Lardé</p>
        </div>
        <button
          className="btn btn-success"
          onClick={handleDownloadPDF}
          disabled={pdfLoading}
        >
          {pdfLoading ? "Generando..." : "📄 Descargar PDF"}
        </button>
      </div>

      <div className="detail-content">
        <div className="detail-meta">
          <span>📅 Registrado el {fecha}</span>
          <div className="estado-control">
            <label>Estado:</label>
            <select
              className={`estado-select badge badge-${referral.estado}`}
              value={referral.estado}
              onChange={handleEstado}
            >
              <option value="pendiente">Pendiente</option>
              <option value="en_proceso">En proceso</option>
              <option value="atendido">Atendido</option>
            </select>
          </div>
        </div>

        <div className="detail-grid">
          {/* Estudiante */}
          <section className="detail-section">
            <h2><span>👤</span> Datos del Estudiante</h2>
            <div className="detail-fields">
              <div className="detail-field">
                <span className="field-label">Nombre completo</span>
                <span className="field-value">{referral.nombreEstudiante}</span>
              </div>
              <div className="detail-field">
                <span className="field-label">Edad</span>
                <span className="field-value">{referral.edad} años</span>
              </div>
              <div className="detail-field">
                <span className="field-label">Grado</span>
                <span className="field-value">{referral.grado}</span>
              </div>
              <div className="detail-field">
                <span className="field-label">Sección</span>
                <span className="field-value">{referral.seccion}</span>
              </div>
              <div className="detail-field full">
                <span className="field-label">Docente que remite</span>
                <span className="field-value">{referral.nombreDocente}</span>
              </div>
            </div>
          </section>

          {/* Responsable */}
          <section className="detail-section">
            <h2><span>👨‍👩‍👦</span> Datos del Responsable</h2>
            <div className="detail-fields">
              <div className="detail-field full">
                <span className="field-label">Nombre</span>
                <span className="field-value">{referral.responsable?.nombre}</span>
              </div>
              <div className="detail-field">
                <span className="field-label">Parentesco</span>
                <span className="field-value">{referral.responsable?.parentesco}</span>
              </div>
              <div className="detail-field">
                <span className="field-label">Teléfono</span>
                <span className="field-value">
                  <a href={`tel:${referral.responsable?.telefono}`} className="phone-link">
                    📞 {referral.responsable?.telefono}
                  </a>
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Motivo */}
        <section className="detail-section motivo-section">
          <h2><span>📋</span> Motivo de Consulta</h2>
          <div className="motivo-text">{referral.motivoConsulta}</div>
        </section>
      </div>
    </div>
  );
}
