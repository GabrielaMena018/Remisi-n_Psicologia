const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendNewReferralEmail = async (referral) => {
  const { nombreEstudiante, edad, grado, seccion, motivoConsulta, nombreDocente, responsable, fechaRegistro } = referral;

  const fecha = new Date(fechaRegistro).toLocaleDateString("es-SV", {
    year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit"
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1a5276; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
        .header h2 { margin: 0; font-size: 20px; }
        .header p { margin: 5px 0 0; font-size: 13px; opacity: 0.85; }
        .body { border: 1px solid #ddd; border-top: none; padding: 25px; border-radius: 0 0 8px 8px; }
        .section { margin-bottom: 20px; }
        .section h3 { color: #1a5276; font-size: 14px; border-bottom: 2px solid #1a5276; padding-bottom: 5px; margin-bottom: 12px; }
        .row { display: flex; margin-bottom: 8px; }
        .label { font-weight: bold; color: #555; width: 180px; font-size: 13px; }
        .value { font-size: 13px; color: #222; }
        .motivo { background: #f4f6f7; border-left: 4px solid #1a5276; padding: 12px; border-radius: 4px; font-size: 13px; }
        .footer { text-align: center; font-size: 12px; color: #888; margin-top: 20px; }
        .badge { display: inline-block; background: #e74c3c; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h2>🏫 Complejo Educativo Jorge Lardé</h2>
        <p>Sistema de Remisión Psicológica</p>
      </div>
      <div class="body">
        <p><span class="badge">Nueva remisión recibida</span></p>
        <p style="font-size:13px;color:#555;">Registrada el <strong>${fecha}</strong></p>

        <div class="section">
          <h3>👤 Datos del Estudiante</h3>
          <div class="row"><span class="label">Nombre:</span><span class="value">${nombreEstudiante}</span></div>
          <div class="row"><span class="label">Edad:</span><span class="value">${edad} años</span></div>
          <div class="row"><span class="label">Grado y sección:</span><span class="value">${grado} "${seccion}"</span></div>
          <div class="row"><span class="label">Docente que remite:</span><span class="value">${nombreDocente}</span></div>
        </div>

        <div class="section">
          <h3>📋 Motivo de Consulta</h3>
          <div class="motivo">${motivoConsulta}</div>
        </div>

        <div class="section">
          <h3>👨‍👩‍👦 Datos del Responsable</h3>
          <div class="row"><span class="label">Nombre:</span><span class="value">${responsable.nombre}</span></div>
          <div class="row"><span class="label">Parentesco:</span><span class="value">${responsable.parentesco}</span></div>
          <div class="row"><span class="label">Teléfono:</span><span class="value">${responsable.telefono}</span></div>
        </div>

        <p style="font-size:12px;color:#888;">Ingrese al panel de administración para ver todos los detalles y gestionar este caso.</p>
      </div>
      <div class="footer">
        <p>Sistema de Remisión Psicológica — Complejo Educativo Jorge Lardé</p>
      </div>
    </body>
    </html>
  `;

  try {
    await resend.emails.send({
      from: "Psicología Jorge Lardé <onboarding@resend.dev>",
      to: process.env.ADMIN_EMAIL,
      subject: `Nueva remisión: ${nombreEstudiante} — ${grado} "${seccion}"`,
      html: htmlContent
    });
    console.log("Correo enviado al administrador");
  } catch (error) {
    console.error("Error enviando correo:", error.message);
    // No lanzar error para no afectar el guardado
  }
};

module.exports = { sendNewReferralEmail };
