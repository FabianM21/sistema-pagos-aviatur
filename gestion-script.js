// gestion-script.js - Gestor de transacciones (CON HORA EXACTA)

let listaSolicitudes = [];
let paginaActual = 1;
let registrosPorPagina = 10;

// ==================== FUNCIÓN DE FORMATO ====================
function formatoCOP(v) { 
    return new Intl.NumberFormat('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(v); 
}

// ==================== CARGAR SOLICITUDES GUARDADAS ====================
function cargarSolicitudes() {
    const guardadas = localStorage.getItem("listaSolicitudes");
    if (guardadas) {
        listaSolicitudes = JSON.parse(guardadas);
        // Ordenar por timestamp descendente (más reciente primero)
        listaSolicitudes.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    }
    actualizarTablaSolicitudes();
}

function guardarSolicitudes() {
    localStorage.setItem("listaSolicitudes", JSON.stringify(listaSolicitudes));
}

// ==================== AGREGAR NUEVA SOLICITUD (CON HORA) ====================
function agregarSolicitud(datos) {
    // Obtener fecha y hora actual
    const ahora = new Date();
    const fechaActual = ahora.toLocaleDateString('es-CO');
    const horaActual = ahora.toLocaleTimeString('es-CO', { hour12: false });
    const fechaHoraCompleta = `${fechaActual} - ${horaActual}`;
    const timestamp = ahora.getTime();
    
    let nombreProducto = "Sin producto";
    if (datos.servicios && datos.servicios.length > 0) {
        const primerServicio = datos.servicios[0];
        nombreProducto = `${primerServicio.codigo} - ${primerServicio.descripcion.substring(0, 35)}`;
        if (datos.servicios.length > 1) {
            nombreProducto += ` +${datos.servicios.length - 1} más`;
        }
    }

    const nuevaSolicitud = {
        id: Date.now(),
        producto: nombreProducto,
        total: datos.total,
        estado: "A - Botón Generado - Pendiente de Pago",
        estadoLetra: "A",
        expediente: datos.expediente,
        usuario: datos.usuarioNombre || "Administrador",
        fechaLimite: datos.fechaLimite || new Date().toLocaleDateString(),
        medioPago: datos.tipoDetallado ? "Detallado" : "Acumulado",
        tipoCobro: datos.tipoCobro || "No especificado",
        tipoDespliegue: datos.tipoDespliegue || "No especificado",
        infoImportante: datos.infoImportante || "",
        // ========== CAMPOS DE FECHA Y HORA ==========
        fechaGeneracion: fechaActual,
        horaGeneracion: horaActual,
        fechaHoraCompleta: fechaHoraCompleta,
        timestamp: timestamp,
        servicios: datos.servicios
    };
    listaSolicitudes.unshift(nuevaSolicitud);
    guardarSolicitudes();
    actualizarTablaSolicitudes();
}

// ==================== ACTUALIZAR ESTADO ====================
function actualizarEstadoSolicitud(id, nuevoEstado, nuevoEstadoTexto) {
    const solicitud = listaSolicitudes.find(s => s.id === id);
    if (solicitud) {
        solicitud.estado = nuevoEstadoTexto;
        solicitud.estadoLetra = nuevoEstado;
        guardarSolicitudes();
        actualizarTablaSolicitudes();
        return true;
    }
    return false;
}

// ==================== ACTUALIZAR TABLA CON PAGINACIÓN ====================
function actualizarTablaSolicitudes() {
    const tbody = document.getElementById("tablaSolicitudesBody");
    if (!tbody) return;
    
    const totalPaginas = Math.ceil(listaSolicitudes.length / registrosPorPagina) || 1;
    document.getElementById("totalPaginas").innerHTML = totalPaginas;
    document.getElementById("paginaActual").innerHTML = paginaActual;
    
    if (paginaActual > totalPaginas) paginaActual = totalPaginas;
    
    const inicio = (paginaActual - 1) * registrosPorPagina;
    const fin = inicio + registrosPorPagina;
    const solicitudesPagina = listaSolicitudes.slice(inicio, fin);
    
    if (solicitudesPagina.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="text-center py-5 text-muted">
            <i class="bi bi-inbox fs-1 d-block mb-2"></i>Sin registros que mostrar
        </td></tr>`;
        document.getElementById("btnAnterior").disabled = true;
        document.getElementById("btnSiguiente").disabled = true;
        return;
    }
    
    tbody.innerHTML = "";
    solicitudesPagina.forEach(s => {
        const row = tbody.insertRow();
        row.insertCell(0).innerHTML = `<span class="fw-semibold">${s.producto}</span>`;
        row.insertCell(1).innerHTML = `<span class="text-success fw-bold">$${formatoCOP(s.total)}</span>`;
        row.insertCell(2).innerHTML = `<span class="badge-estado ${s.estadoLetra}">${s.estado}</span>`;
        row.insertCell(3).innerHTML = s.expediente;
        row.insertCell(4).innerHTML = s.usuario;
        row.insertCell(5).innerHTML = s.fechaLimite;
        row.insertCell(6).innerHTML = s.fechaGeneracion || "-";
        row.insertCell(7).innerHTML = `<span class="badge bg-secondary">${s.horaGeneracion || "-"}</span>`;
        row.insertCell(8).innerHTML = s.medioPago;
    });
    
    document.getElementById("btnAnterior").disabled = (paginaActual === 1);
    document.getElementById("btnSiguiente").disabled = (paginaActual >= totalPaginas);
}

// ==================== CAMBIAR PÁGINA ====================
function cambiarPagina(delta) {
    const totalPaginas = Math.ceil(listaSolicitudes.length / registrosPorPagina) || 1;
    const nuevaPagina = paginaActual + delta;
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
        paginaActual = nuevaPagina;
        actualizarTablaSolicitudes();
    }
}

function cambiarRegistrosPorPagina() {
    registrosPorPagina = parseInt(document.getElementById("registrosPorPagina").value);
    paginaActual = 1;
    actualizarTablaSolicitudes();
}

// ==================== CARGAR TRANSACCIÓN ACTUAL ====================
function cargarTransaccionActual() {
    const datos = localStorage.getItem("datosTransaccionAviatur");
    if (datos) {
        const tx = JSON.parse(datos);
        document.getElementById("expedienteTx").innerHTML = tx.expediente || "-";
        document.getElementById("totalTx").innerHTML = `$${formatoCOP(tx.total || 0)}`;
        document.getElementById("estadoActualTx").innerHTML = `<span class="badge-estado A">A - Pendiente</span>`;
        document.getElementById("fechaLimiteTx").innerHTML = tx.fechaLimite || "-";
        document.getElementById("nombreUsuario").innerText = tx.usuarioNombre || "Administrador";
        document.getElementById("correoUsuarioDisplay").innerText = tx.usuarioCorreo || "admin@aviatur.com";
        document.getElementById("sucursalDisplay").innerHTML = tx.sucursal || "Principal - Bogotá";
        
        document.getElementById("cobroDetalladoDisplay").innerHTML = tx.tipoCobro || "No especificado";
        document.getElementById("tipoDespliegueDisplay").innerHTML = tx.tipoDespliegue || "No especificado";
        document.getElementById("infoImportanteDisplay").innerHTML = tx.infoImportante || "-";
        
        const existe = listaSolicitudes.some(s => 
            s.expediente === tx.expediente && 
            s.total === tx.total && 
            s.fechaLimite === tx.fechaLimite
        );
        
        if (!existe && tx.total > 0 && tx.servicios && tx.servicios.length > 0) {
            agregarSolicitud(tx);
        }
        
        window.datosTransaccionActual = tx;
    }
}

// ==================== ACTUALIZAR ESTADO ====================
function actualizarEstado() {
    const nuevoEstado = document.getElementById("estadoSelector").value;
    let estadoTexto = "";
    switch(nuevoEstado) {
        case "A": estadoTexto = "A - Botón Generado - Pendiente de Pago"; break;
        case "P": estadoTexto = "P - Respuesta Pendiente (Debito - Efectivo)"; break;
        case "O": estadoTexto = "O - Transacción Aprobada"; break;
        case "E": estadoTexto = "E - Efectivo - Pago en Proceso"; break;
        default: estadoTexto = "A - Botón Generado - Pendiente de Pago";
    }
    
    if (listaSolicitudes.length > 0) {
        actualizarEstadoSolicitud(listaSolicitudes[0].id, nuevoEstado, estadoTexto);
        document.getElementById("estadoActualTx").innerHTML = `<span class="badge-estado ${nuevoEstado}">${estadoTexto}</span>`;
        alert(`✅ Estado actualizado a: ${estadoTexto}`);
    } else {
        alert("No hay solicitudes para actualizar");
    }
}

// ==================== VER DETALLE DE TRANSACCIÓN (CON HORA) ====================
function verDetalleSolicitud(id) {
    const solicitud = listaSolicitudes.find(s => s.id === id);
    if (solicitud && solicitud.servicios && solicitud.servicios.length > 0) {
        
        let detalleHtml = `
            <div class="table-responsive">
                <table class="table table-bordered table-striped table-sm">
                    <thead style="background: #0066cc; color: white;">
                        <tr><th>Código</th><th>Descripción</th><th>Precio</th><th>Importe</th><th>Inv.</th><th>Otras</th><th>Cargo</th><th>Correo</th><th>Mensaje</th><th>Pasajero</th></tr>
                    </thead>
                    <tbody>
        `;
        
        solicitud.servicios.forEach(servicio => {
            detalleHtml += `
                <tr>
                    <td><strong>${servicio.codigo || "-"}</strong></td>
                    <td>${servicio.descripcion || "-"}</td>
                    <td class="text-end">$${formatoCOP(servicio.precio || 0)}</td>
                    <td class="text-end fw-bold text-primary">$${formatoCOP(servicio.importe || 0)}</td>
                    <td class="text-end">$${formatoCOP(servicio.inv || 0)}</td>
                    <td class="text-end">$${formatoCOP(servicio.otras || 0)}</td>
                    <td class="text-end">$${formatoCOP(servicio.cargo || 0)}</td>
                    <td>${servicio.correo || "-"}</td>
                    <td>${servicio.mensaje || "-"}</td>
                    <td>${servicio.pasajero || "-"}</td>
                </tr>
            `;
        });
        
        // Calcular totales
        let totalServicios = 0;
        solicitud.servicios.forEach(s => { totalServicios += s.importe || 0; });
        
        detalleHtml += `
                    </tbody>
                    <tfoot style="background: #f1f5f9; font-weight: bold;">
                        <tr><td colspan="3" class="text-end"><strong>TOTAL:</strong></td>
                            <td class="text-end text-success">$${formatoCOP(totalServicios)}</td>
                            <td colspan="6"></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
            <hr>
            <div class="row">
                <div class="col-md-4">
                    <p><strong><i class="bi bi-calendar"></i> Fecha generación:</strong> ${solicitud.fechaGeneracion || "No registrada"}</p>
                </div>
                <div class="col-md-4">
                    <p><strong><i class="bi bi-clock"></i> Hora generación:</strong> ${solicitud.horaGeneracion || "No registrada"}</p>
                </div>
                <div class="col-md-4">
                    <p><strong><i class="bi bi-calendar-clock"></i> Fecha/Hora:</strong> ${solicitud.fechaHoraCompleta || "No registrada"}</p>
                </div>
            </div>
            <div class="row">
                <div class="col-md-6">
                    <p><strong><i class="bi bi-credit-card"></i> Tipo de cobro:</strong> ${solicitud.tipoCobro || "No especificado"}</p>
                    <p><strong><i class="bi bi-layout-text-window"></i> Tipo de despliegue:</strong> ${solicitud.tipoDespliegue || "No especificado"}</p>
                </div>
                <div class="col-md-6">
                    <p><strong><i class="bi bi-arrow-left-right"></i> Medio de pago:</strong> ${solicitud.medioPago || "No especificado"}</p>
                    <p><strong><i class="bi bi-person-badge"></i> Usuario:</strong> ${solicitud.usuario || "-"}</p>
                </div>
            </div>
            <div class="alert alert-info mt-2">
                <i class="bi bi-info-circle-fill me-2"></i>
                <strong>Información Importante:</strong><br>
                ${solicitud.infoImportante || "No se registró información adicional"}
            </div>
        `;
        
        const modalHtml = `
            <div class="modal fade" id="detalleModal" tabindex="-1">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header" style="background: linear-gradient(135deg, #003366, #0066cc); color: white;">
                            <h5 class="modal-title"><i class="bi bi-receipt me-2"></i> Detalle de Transacción - Expediente ${solicitud.expediente}</h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body" style="max-height: 70vh; overflow-y: auto;">
                            ${detalleHtml}
                        </div>
                        <div class="modal-footer">
                            <div class="me-auto"><span class="badge-estado ${solicitud.estadoLetra}" style="font-size: 0.9rem; padding: 0.4rem 1rem;">${solicitud.estado}</span></div>
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal"><i class="bi bi-x-circle"></i> Cerrar</button>
                            <button type="button" class="btn btn-primary" id="imprimirDetalleBtn"><i class="bi bi-printer"></i> Imprimir</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const existingModal = document.getElementById("detalleModal");
        if (existingModal) existingModal.remove();
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        const imprimirBtn = document.getElementById("imprimirDetalleBtn");
        if (imprimirBtn) {
            imprimirBtn.addEventListener("click", () => {
                const contenido = document.querySelector("#detalleModal .modal-body").cloneNode(true);
                const ventana = window.open('', '_blank');
                ventana.document.write(`
                    <html><head><title>Detalle Transacción - Expediente ${solicitud.expediente}</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha1/dist/css/bootstrap.min.css" rel="stylesheet">
                    <style>body{padding:20px;font-family:Arial}h3{color:#003366}.table{border-collapse:collapse}.table th,.table td{border:1px solid #ddd;padding:8px}.table th{background:#0066cc;color:white}</style>
                    </head><body>
                    <h3><i class="bi bi-airplane-fill"></i> Aviatur S.A.</h3>
                    <p><strong>Expediente:</strong> ${solicitud.expediente}</p>
                    <p><strong>Fecha/Hora generación:</strong> ${solicitud.fechaHoraCompleta || "-"}</p>
                    <hr>${contenido.innerHTML}<hr>
                    <p class="text-muted text-center">Documento generado por el Sistema de Gestión de Pagos Parciales de Aviatur</p>
                    </body></html>
                `);
                ventana.document.close();
                ventana.print();
            });
        }
        
        const modal = new bootstrap.Modal(document.getElementById("detalleModal"));
        modal.show();
        
        document.getElementById("detalleModal").addEventListener('hidden.bs.modal', function() { this.remove(); });
    } else {
        alert("No hay detalles disponibles para esta transacción");
    }
}

// ==================== SIMULAR PAGO ====================
function simularPago() {
    if (listaSolicitudes.length === 0) {
        alert("No hay transacciones para simular");
        return;
    }
    const ultimaTx = listaSolicitudes[0];
    if (ultimaTx.estadoLetra === 'O') {
        alert("Esta transacción ya está aprobada");
        return;
    }
    actualizarEstadoSolicitud(ultimaTx.id, 'O', 'O - Transacción Aprobada');
    document.getElementById("estadoActualTx").innerHTML = `<span class="badge-estado O">O - Transacción Aprobada</span>`;
    alert("✅ Pago simulado exitosamente. Estado actualizado a 'Transacción Aprobada'");
}

// ==================== EVENTOS ====================
document.addEventListener("DOMContentLoaded", function() {
    console.log("✅ Gestor: DOM cargado");
    
    document.getElementById("btnAnterior")?.addEventListener("click", () => cambiarPagina(-1));
    document.getElementById("btnSiguiente")?.addEventListener("click", () => cambiarPagina(1));
    document.getElementById("registrosPorPagina")?.addEventListener("change", () => cambiarRegistrosPorPagina());
    document.getElementById("actualizarEstadoBtn")?.addEventListener("click", () => actualizarEstado());
    document.getElementById("simularPagoBtn")?.addEventListener("click", () => simularPago());
    
    const tablaBody = document.getElementById("tablaSolicitudesBody");
    if (tablaBody) {
        tablaBody.addEventListener("click", (e) => {
            const row = e.target.closest("tr");
            if (row && row.cells && row.cells.length > 0) {
                const expediente = row.cells[3]?.innerText;
                if (expediente && expediente !== "-") {
                    const solicitud = listaSolicitudes.find(s => s.expediente === expediente);
                    if (solicitud) verDetalleSolicitud(solicitud.id);
                }
            }
        });
    }
    
    document.getElementById("guardarPerfilBtnG")?.addEventListener("click", () => {
        const nombre = document.getElementById("editNombreUsuario")?.value;
        const correo = document.getElementById("editCorreoUsuario")?.value;
        if (nombre) localStorage.setItem("usuarioNombre", nombre);
        if (correo) localStorage.setItem("usuarioCorreo", correo);
        if (nombre) document.getElementById("nombreUsuario").innerText = nombre;
        if (correo) document.getElementById("correoUsuarioDisplay").innerText = correo;
        bootstrap.Modal.getInstance(document.getElementById("editarPerfilModal"))?.hide();
        alert("✅ Perfil actualizado");
    });
    
    cargarSolicitudes();
    cargarTransaccionActual();
    console.log("✅ Gestor: Script cargado - Hora exacta incluida");
});