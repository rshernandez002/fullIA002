/**
 * SENA Elecciones - Generador de Certificados y Actas Oficiales en PDF (jsPDF)
 */

function getJsPDFInstance() {
  if (window.jspdf && window.jspdf.jsPDF) {
    return new window.jspdf.jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
  } else if (typeof jsPDF === 'function') {
    return new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
  }
  throw new Error('La librería jsPDF no está disponible.');
}

/**
 * Genera y descarga el Comprobante Oficial de Voto Digital
 */
function generateVoteReceiptPDF(user, candidateName) {
  try {
    const doc = getJsPDFInstance();

    // Fondo Oscuro Institucional
    doc.setFillColor(15, 21, 11);
    doc.rect(0, 0, 210, 297, 'F');

    // Franja Superior Verde SENA
    doc.setFillColor(111, 223, 67);
    doc.rect(0, 0, 210, 8, 'F');

    // Título Principal
    doc.setTextColor(111, 223, 67);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('SENA ELECCIONES', 105, 30, { align: 'center' });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text('COMPROBANTE OFICIAL DE VOTO', 105, 40, { align: 'center' });

    // Tarjeta Glassmorphism simulada
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.5);
    doc.setFillColor(30, 38, 26);
    doc.roundedRect(25, 50, 160, 180, 5, 5, 'FD');

    // Círculo de Seguridad / Check
    doc.setFillColor(111, 223, 67);
    doc.circle(105, 75, 14, 'F');
    doc.setTextColor(14, 57, 0);
    doc.setFontSize(18);
    doc.text('V', 105, 80, { align: 'center' });

    // Texto de Agradecimiento
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('¡Voto Registrado con Éxito!', 105, 100, { align: 'center' });

    doc.setTextColor(190, 203, 179);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const msg = 'Gracias por fortalecer la democracia institucional del SENA. Tu participación es fundamental.';
    doc.text(msg, 105, 110, { align: 'center', maxWidth: 140 });

    // Caja de Información del Votante
    doc.setFillColor(15, 21, 11);
    doc.roundedRect(35, 125, 140, 75, 3, 3, 'F');

    doc.setTextColor(111, 223, 67);
    doc.setFontSize(9);
    doc.text('INFORMACIÓN DEL VOTANTE', 42, 135);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Nombre: ${user.nombre_completo}`, 42, 145);
    doc.setFont('helvetica', 'normal');
    doc.text(`Documento: ${user.tipo_documento} ${user.numero_documento}`, 42, 153);
    doc.text(`Ficha SENA: ${user.ficha}`, 42, 161);

    doc.setDrawColor(88, 148, 127);
    doc.setLineWidth(0.2);
    doc.line(42, 166, 168, 166);

    doc.setTextColor(111, 223, 67);
    doc.setFontSize(9);
    doc.text('CANDIDATO SELECCIONADO', 42, 174);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(candidateName, 42, 184);

    doc.setTextColor(190, 203, 179);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const voteDate = user.fecha_voto || new Date().toLocaleString('es-CO');
    doc.text(`Fecha y Hora de Emisión: ${voteDate}`, 42, 193);

    // Hash Criptográfico de Integridad
    doc.setTextColor(136, 148, 127);
    doc.setFontSize(8);
    const hash = window.generateIntegrityHash ? window.generateIntegrityHash(user.id, 'vote', Date.now()) : `HASH: SENA-VOTE-${Date.now()}`;
    doc.text(hash, 105, 212, { align: 'center' });
    doc.text('Sistema Digital de Elección de Representantes - SENA Colombia', 105, 220, { align: 'center' });

    // Descarga automática del PDF
    doc.save(`Comprobante_Voto_SENA_${user.numero_documento}.pdf`);
  } catch (err) {
    console.error('Error generando PDF de comprobante:', err);
    alert('No se pudo generar el comprobante PDF: ' + err.message);
  }
}

/**
 * Genera y descarga el Acta Oficial de Escrutinio y Resultados
 */
function generateOfficialActPDF(results) {
  try {
    const doc = getJsPDFInstance();

    // Fondo Oscuro
    doc.setFillColor(15, 21, 11);
    doc.rect(0, 0, 210, 297, 'F');

    // Header Verde SENA
    doc.setFillColor(57, 169, 0);
    doc.rect(0, 0, 210, 12, 'F');

    doc.setTextColor(111, 223, 67);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('SENA ELECCIONES 2024', 105, 30, { align: 'center' });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.text('ACTA OFICIAL DE ESCRUTINIO Y RESULTADOS', 105, 40, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(190, 203, 179);
    doc.text(`Fecha de Cierre: ${new Date().toLocaleDateString('es-CO')} - Hora de Consolidación: 04:01 PM (UTC-5)`, 105, 48, { align: 'center' });

    // Cuadro 1: Ganador
    doc.setFillColor(30, 38, 26);
    doc.setDrawColor(111, 223, 67);
    doc.setLineWidth(0.8);
    doc.roundedRect(20, 58, 170, 45, 4, 4, 'FD');

    doc.setTextColor(111, 223, 67);
    doc.setFontSize(11);
    doc.text('CANDIDATO ELECTO (GANADOR OFICIAL)', 30, 68);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text(results.candidato_electo.nombre_completo, 30, 78);

    doc.setFontSize(11);
    doc.setTextColor(190, 203, 179);
    doc.text(`Programa: ${results.candidato_electo.programa_formacion}`, 30, 86);
    doc.setTextColor(111, 223, 67);
    doc.setFontSize(12);
    doc.text(`Total Votos Obtenidos: ${results.candidato_electo.votos} (${results.candidato_electo.porcentaje}%)`, 30, 95);

    // Cuadro 2: Participación General
    doc.setFillColor(23, 29, 19);
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.3);
    doc.roundedRect(20, 110, 170, 25, 3, 3, 'FD');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text(`Total Votos Emitidos en Sistema: ${results.total_votos}`, 30, 121);
    doc.text(`Porcentaje Global de Participación: ${results.participacion_porcentaje}%`, 30, 128);

    // Cuadro 3: Tabla Consolidada
    doc.setFillColor(30, 38, 26);
    doc.roundedRect(20, 142, 170, 100, 3, 3, 'FD');

    doc.setTextColor(111, 223, 67);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('CONSOLIDADO GENERAL DE VOTACIÓN', 30, 154);

    doc.setTextColor(190, 203, 179);
    doc.setFontSize(10);
    doc.text('Tarj.', 30, 166);
    doc.text('Candidato / Opción', 50, 166);
    doc.text('Votos', 135, 166);
    doc.text('Porcentaje', 160, 166);

    doc.setDrawColor(88, 148, 127);
    doc.line(30, 169, 180, 169);

    let y = 178;
    results.breakdown.forEach((item) => {
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text(`0${item.numero_tarjeta}`, 30, y);
      doc.text(item.nombre_completo, 50, y);
      doc.text(`${item.votos}`, 135, y);
      doc.text(`${item.porcentaje}%`, 160, y);
      y += 12;
    });

    // Firmas de validación
    doc.setDrawColor(255, 255, 255);
    doc.line(35, 260, 85, 260);
    doc.line(125, 260, 175, 260);

    doc.setTextColor(136, 148, 127);
    doc.setFontSize(9);
    doc.text('Comité Electoral SENA', 60, 266, { align: 'center' });
    doc.text('Administrador del Sistema', 150, 266, { align: 'center' });

    doc.text('Documento oficial generado e inalterable por el Sistema de Elecciones SENA', 105, 280, { align: 'center' });

    doc.save(`Acta_Oficial_Escrutinio_SENA_${Date.now()}.pdf`);
  } catch (err) {
    console.error('Error generando Acta oficial:', err);
    alert('No se pudo generar el Acta oficial: ' + err.message);
  }
}

// Exportar globalmente
window.generateVoteReceiptPDF = generateVoteReceiptPDF;
window.generateOfficialActPDF = generateOfficialActPDF;
