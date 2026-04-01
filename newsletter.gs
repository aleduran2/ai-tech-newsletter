// ============================================================
//  NEWSLETTER AUTOMÁTICO — IA, React & Angular cada 3 días
//  Google Apps Script
// ============================================================
//
//  INSTRUCCIONES DE CONFIGURACIÓN:
//  1. Ir a https://script.google.com
//  2. Crear nuevo proyecto → pegar este código
//  3. Reemplazar ANTHROPIC_API_KEY con tu clave real
//  4. Reemplazar DESTINATARIO con tu email
//  5. Ejecutar setupTrigger() UNA sola vez (botón ▶ con esa función seleccionada)
//  6. Autorizar los permisos que pida Google
//
// ============================================================

// ── CONFIGURACIÓN ──────────────────────────────────────────
const ANTHROPIC_API_KEY = "KEY"; // https://platform.claude.com/dashboard
const DESTINATARIO = "aleduran2@gmail.com";         // ej: [email protected]
const HORA_ENVIO = 18;                         // 18 = 6pm (hora de Argentina UTC-3)
const INTERVALO_DIAS = 3;
// ───────────────────────────────────────────────────────────


/**
 * Llama a la API de Claude con búsqueda web para obtener
 * las últimas noticias de IA, React y Angular.
 */
function obtenerNoticias() {
  const hoy = new Date().toLocaleDateString("es-AR", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  const prompt = `Hoy es ${hoy}. 
Buscá y resumí las noticias y novedades MÁS RECIENTES (últimos 3 días) sobre estos temas:

1. **Inteligencia Artificial (IA)** — nuevos modelos, investigaciones, lanzamientos, actualizaciones de OpenAI, Anthropic, Google, Meta, etc.
2. **React** — nuevas versiones, RFCs, librerías populares, mejores prácticas, artículos destacados de la comunidad.
3. **Angular** — nuevas versiones, features, actualizaciones del CLI, noticias del equipo de Google.

Para cada tema, listá entre 3 y 5 noticias con:
- Título breve
- Resumen de 2-3 oraciones en español
- Fuente (si la encontrás)

Formato de respuesta: HTML limpio y bien estructurado con etiquetas <h2>, <h3>, <p>, <ul>, <li>. 
Usá emojis en los títulos de sección para hacerlo más visual.
Al final agregá una sección breve con "💡 Para profundizar" con 2-3 recursos útiles.`;

  const payload = {
    model: "claude-sonnet-4-20250514",
    max_tokens: 2000,
    tools: [{ type: "web_search_20250305", name: "web_search" }],
    messages: [{ role: "user", content: prompt }]
  };

  const options = {
    method: "post",
    contentType: "application/json",
    headers: {
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "anthropic-beta": "web-search-2025-03-05"
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch("https://api.anthropic.com/v1/messages", options);
  const data = JSON.parse(response.getContentText());

  if (data.error) {
    throw new Error("Error de API: " + JSON.stringify(data.error));
  }

  // Extraer el texto de la respuesta
  const contenido = data.content
    .filter(block => block.type === "text")
    .map(block => block.text)
    .join("\n");

  return contenido;
}


/**
 * Construye el HTML del email con diseño limpio.
 */
function construirEmail(cuerpoNoticias) {
  const hoy = new Date().toLocaleDateString("es-AR", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      background: #f4f6f9;
      margin: 0; padding: 0;
      color: #1a1a2e;
    }
    .container {
      max-width: 640px;
      margin: 30px auto;
      background: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }
    .header {
      background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
      color: white;
      padding: 32px 36px;
    }
    .header h1 {
      margin: 0 0 6px 0;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.3px;
    }
    .header p {
      margin: 0;
      opacity: 0.75;
      font-size: 13px;
    }
    .badge {
      display: inline-block;
      background: rgba(255,255,255,0.15);
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 20px;
      padding: 3px 12px;
      font-size: 11px;
      margin-bottom: 12px;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
    .content {
      padding: 28px 36px;
    }
    .content h2 {
      font-size: 18px;
      color: #302b63;
      border-bottom: 2px solid #eef0f5;
      padding-bottom: 8px;
      margin-top: 28px;
    }
    .content h3 {
      font-size: 15px;
      color: #1a1a2e;
      margin: 18px 0 6px 0;
    }
    .content p { font-size: 14px; line-height: 1.7; color: #444; }
    .content ul { padding-left: 20px; }
    .content li { font-size: 14px; line-height: 1.7; color: #444; margin-bottom: 4px; }
    .content a { color: #302b63; }
    .footer {
      background: #f4f6f9;
      padding: 18px 36px;
      text-align: center;
      font-size: 12px;
      color: #999;
      border-top: 1px solid #eee;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge">📡 Tech Digest</div>
      <h1>Noticias de IA, React & Angular</h1>
      <p>${hoy} · Resumen cada 3 días · 6pm</p>
    </div>
    <div class="content">
      ${cuerpoNoticias}
    </div>
    <div class="footer">
      Generado automáticamente con Claude AI · Google Apps Script<br>
      Próxima edición en 3 días
    </div>
  </div>
</body>
</html>`;
}


/**
 * Función principal: obtiene noticias y envía el email.
 * Esta es la que se ejecuta automáticamente cada 3 días.
 */
function enviarNewsletterNoticias() {
  try {
    Logger.log("⏳ Obteniendo noticias...");
    const noticias = obtenerNoticias();

    Logger.log("📧 Construyendo email...");
    const htmlEmail = construirEmail(noticias);

    const hoy = new Date().toLocaleDateString("es-AR", {
      day: "2-digit", month: "2-digit", year: "numeric"
    });

    GmailApp.sendEmail(
      DESTINATARIO,
      `🤖 Tech Digest ${hoy} — IA, React & Angular`,
      "Tu cliente de email no soporta HTML. Abrí desde Gmail.",
      { htmlBody: htmlEmail }
    );

    Logger.log("✅ Email enviado correctamente a " + DESTINATARIO);
    // Programar el siguiente envío
    reprogramarSiguienteEnvio();

  } catch (error) {
    Logger.log("❌ Error: " + error.message);
    // Envía notificación de error para que sepas si algo falla
    GmailApp.sendEmail(
      DESTINATARIO,
      "⚠️ Error en Tech Digest",
      "Hubo un error al generar el newsletter: " + error.message
    );
  }
}


/**
 * Configura el trigger automático: ejecuta enviarNewsletterNoticias()
 * cada 3 días a las 6pm (hora de Argentina).
 * 
 * ▶ EJECUTAR ESTA FUNCIÓN SOLO UNA VEZ para activar la automatización.
 */
function setupTrigger() {
  // Eliminar triggers anteriores del mismo tipo para evitar duplicados
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => {
    if (trigger.getHandlerFunction() === "enviarNewsletterNoticias") {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  // Calcular próxima ejecución: hoy a las 6pm
  const proximaEjecucion = new Date();
  proximaEjecucion.setHours(HORA_ENVIO, 0, 0, 0);

  // Si ya pasaron las 6pm de hoy, programar para en 3 días
  if (proximaEjecucion < new Date()) {
    proximaEjecucion.setDate(proximaEjecucion.getDate() + INTERVALO_DIAS);
  }

  // Crear trigger con fecha específica (se reprogramará solo después de cada envío)
  ScriptApp.newTrigger("enviarNewsletterNoticias")
    .timeBased()
    .at(proximaEjecucion)
    .create();

  Logger.log("✅ Trigger configurado para: " + proximaEjecucion.toString());
  Logger.log("📧 Se enviará a: " + DESTINATARIO);

  // Enviar el primer newsletter ahora mismo
  Logger.log("🚀 Enviando primer newsletter ahora...");
  enviarNewsletterNoticias();

  // Reprogramar automáticamente después de cada envío
  // (Google Apps Script no tiene trigger nativo de "cada N días",
  //  por eso el propio envío programa el siguiente)
}


/**
 * Se llama al final de cada envío exitoso para programar el siguiente.
 * Ya está integrada en enviarNewsletterNoticias() automáticamente.
 * No necesitás ejecutarla manualmente.
 */
function reprogramarSiguienteEnvio() {
  const siguiente = new Date();
  siguiente.setDate(siguiente.getDate() + INTERVALO_DIAS);
  siguiente.setHours(HORA_ENVIO, 0, 0, 0);

  // Eliminar trigger actual
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === "enviarNewsletterNoticias") {
      ScriptApp.deleteTrigger(t);
    }
  });

  // Crear el siguiente
  ScriptApp.newTrigger("enviarNewsletterNoticias")
    .timeBased()
    .at(siguiente)
    .create();

  Logger.log("🔄 Próximo envío programado: " + siguiente.toString());
}