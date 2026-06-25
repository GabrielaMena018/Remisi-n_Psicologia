import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";
import "./AdminPage.css";

const ESTADO_LABELS = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  atendido: "Atendido"
};

export default function AdminPage() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const [referrals, setReferrals] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroGrado, setFiltroGrado] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchReferrals = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filtroEstado) params.estado = filtroEstado;
      if (filtroGrado) params.grado = filtroGrado;
      const res = await api.get("/referrals", { params });
      setReferrals(res.data.referrals);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, filtroEstado, filtroGrado]);

  useEffect(() => {
    const timer = setTimeout(fetchReferrals, 300);
    return () => clearTimeout(timer);
  }, [fetchReferrals]);

  const handleDownloadList = async () => {
    setPdfLoading(true);
    try {
      const res = await api.get("/referrals/pdf/listado", { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "listado-remisiones.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert("Error generando PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  const handleDownloadCase = async (id, nombre) => {
    try {
      const res = await api.get(`/referrals/pdf/caso/${id}`, { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `caso-${nombre.replace(/\s+/g, "-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert("Error generando PDF del caso");
    }
  };

  const handleEstado = async (id, estado) => {
    try {
      await api.patch(`/referrals/${id}/estado`, { estado });
      fetchReferrals();
    } catch (err) {
      alert("Error actualizando estado");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/referrals/${id}`);
      setDeleteConfirm(null);
      fetchReferrals();
    } catch (err) {
      alert("Error eliminando registro");
    }
  };

  const formatFecha = (d) => new Date(d).toLocaleDateString("es-SV", {
    day: "2-digit", month: "short", year: "numeric"
  });

  return (
    <div className="admin-page">
      {/* Header */}
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-title">
            <span>🏫</span>
            <div>
              <h1>Panel de Administración</h1>
              <p>Remisiones Psicológicas — Jorge Lardé</p>
            </div>
          </div>
          <div className="admin-header-actions">
            <span className="admin-user">👤 {user?.username}</span>
            <button className="btn btn-secondary" onClick={logout}>Salir</button>
          </div>
        </div>
      </header>

      <div className="admin-content">
        {/* Stats bar */}
        <div className="stats-bar">
          <div className="stat-card">
            <span className="stat-number">{total}</span>
            <span className="stat-label">Total registros</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{referrals.filter(r => r.estado === "pendiente").length}</span>
            <span className="stat-label">Pendientes</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{referrals.filter(r => r.estado === "en_proceso").length}</span>
            <span className="stat-label">En proceso</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{referrals.filter(r => r.estado === "atendido").length}</span>
            <span className="stat-label">Atendidos</span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          <div className="toolbar-filters">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                className="form-control search-input"
                placeholder="Buscar por nombre, docente..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select className="form-control filter-select" value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)}>
              <option value="">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="en_proceso">En proceso</option>
              <option value="atendido">Atendido</option>
            </select>
          </div>
          <button
            className="btn btn-success pdf-btn"
            onClick={handleDownloadList}
            disabled={pdfLoading || referrals.length === 0}
          >
            {pdfLoading ? "Generando..." : "📄 PDF Listado"}
          </button>
        </div>

        {/* Table / Cards */}
        {loading ? (
          <div className="spinner" />
        ) : referrals.length === 0 ? (
          <div className="empty-state">
            <span>📭</span>
            <p>No se encontraron remisiones</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Estudiante</th>
                    <th>Grado / Sección</th>
                    <th>Docente</th>
                    <th>Responsable</th>
                    <th>Teléfono</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map(r => (
                    <tr key={r._id}>
                      <td className="td-nombre">
                        <button className="link-btn" onClick={() => navigate(`/admin/caso/${r._id}`)}>
                          {r.nombreEstudiante}
                        </button>
                      </td>
                      <td>{r.grado} "{r.seccion}"</td>
                      <td>{r.nombreDocente}</td>
                      <td>{r.responsable?.nombre}</td>
                      <td>{r.responsable?.telefono}</td>
                      <td>{formatFecha(r.createdAt)}</td>
                      <td>
                        <select
                          className={`estado-select badge badge-${r.estado}`}
                          value={r.estado}
                          onChange={e => handleEstado(r._id, e.target.value)}
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="en_proceso">En proceso</option>
                          <option value="atendido">Atendido</option>
                        </select>
                      </td>
                      <td className="td-actions">
                        <button
                          className="btn btn-secondary icon-btn"
                          title="Ver detalle"
                          onClick={() => navigate(`/admin/caso/${r._id}`)}
                        >👁️</button>
                        <button
                          className="btn btn-secondary icon-btn"
                          title="Descargar PDF"
                          onClick={() => handleDownloadCase(r._id, r.nombreEstudiante)}
                        >📄</button>
                        <button
                          className="btn btn-danger icon-btn"
                          title="Eliminar"
                          onClick={() => setDeleteConfirm(r)}
                        >🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="mobile-cards">
              {referrals.map(r => (
                <div className="mobile-card" key={r._id}>
                  <div className="mc-header">
                    <div>
                      <div className="mc-name">{r.nombreEstudiante}</div>
                      <div className="mc-meta">{r.grado} "{r.seccion}" — {r.nombreDocente}</div>
                    </div>
                    <span className={`badge badge-${r.estado}`}>{ESTADO_LABELS[r.estado]}</span>
                  </div>
                  <div className="mc-info">
                    <span>👨‍👩‍👦 {r.responsable?.nombre} ({r.responsable?.parentesco})</span>
                    <span>📞 {r.responsable?.telefono}</span>
                    <span>📅 {formatFecha(r.createdAt)}</span>
                  </div>
                  <div className="mc-actions">
                    <button className="btn btn-secondary" onClick={() => navigate(`/admin/caso/${r._id}`)}>Ver detalle</button>
                    <button className="btn btn-secondary" onClick={() => handleDownloadCase(r._id, r.nombreEstudiante)}>PDF</button>
                    <button className="btn btn-danger" onClick={() => setDeleteConfirm(r)}>Eliminar</button>
                  </div>
                  <div className="mc-estado">
                    <label>Estado:</label>
                    <select
                      className={`estado-select badge badge-${r.estado}`}
                      value={r.estado}
                      onChange={e => handleEstado(r._id, e.target.value)}
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="en_proceso">En proceso</option>
                      <option value="atendido">Atendido</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modal eliminar */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>⚠️ Confirmar eliminación</h3>
            <p>¿Eliminar la remisión de <strong>{deleteConfirm.nombreEstudiante}</strong>?</p>
            <p style={{ fontSize: 13, color: "#7f8c8d" }}>Esta acción no se puede deshacer.</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm._id)}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
