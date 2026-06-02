// script.js - Todos los campos editables (VERSIÓN CORREGIDA)

const serviciosEjemplo = [
    { codigo: "AV-001", descripcion: "Tiquete Aéreo Bogotá - Medellín", precio: 300000, importe: 300000, inv: 10000, otras: 5000, cargo: 0, correo: "juan@email.com", mensaje: "Vuelo confirmado", pasajero: "Juan Pérez" },
    { codigo: "HT-002", descripcion: "Hotel Hilton 3 noches", precio: 250000, importe: 250000, inv: 25000, otras: 0, cargo: 0, correo: "maria@email.com", mensaje: "Check-in 15:00", pasajero: "María García" },
    { codigo: "PK-003", descripcion: "Paquete Turístico Cartagena", precio: 155000, importe: 155000, inv: 50000, otras: 15000, cargo: 0, correo: "carlos@email.com", mensaje: "Incluye desayunos", pasajero: "Carlos López" },
    { codigo: "SG-004", descripcion: "Seguro de Viaje Asistencia", precio: 10000, importe: 10000, inv: 0, otras: 0, cargo: 0, correo: "ana@email.com", mensaje: "Cobertura total", pasajero: "Ana Rodríguez" },
    { codigo: "TR-005", descripcion: "Traslado Aeropuerto - Hotel", precio: 30000, importe: 30000, inv: 5000, otras: 0, cargo: 0, correo: "luis@email.com", mensaje: "Vehículo ejecutivo", pasajero: "Luis Martínez" }
];

let serviciosActuales = [];
let totalGeneral = 0;

// Formato COP
function formatoCOP(valor) {
    return new Intl.NumberFormat('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(valor);
}

function formatoUSD(valor) {
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(valor);
}

// Guardar en localStorage
function guardarEnLocalStorage() {
    localStorage.setItem("serviciosGuardados", JSON.stringify(serviciosActuales));
}

function cargarDesdeLocalStorage() {
    const guardados = localStorage.getItem("serviciosGuardados");
    if (guardados) {
        serviciosActuales = JSON.parse(guardados);
        renderizarTabla();
        mostrarAlerta("✅ Servicios cargados desde su última sesión", "info");
        return true;
    }
    return false;
}

// Perfil
function cargarPerfilGuardado() {
    if (localStorage.getItem("usuarioNombre")) document.getElementById("nombreUsuario").innerText = localStorage.getItem("usuarioNombre");
    if (localStorage.getItem("usuarioCorreo")) document.getElementById("correoUsuarioDisplay").innerText = localStorage.getItem("usuarioCorreo");
}

function guardarPerfil(nombre, correo) {
    if (nombre) { localStorage.setItem("usuarioNombre", nombre); document.getElementById("nombreUsuario").innerText = nombre; }
    if (correo) { localStorage.setItem("usuarioCorreo", correo); document.getElementById("correoUsuarioDisplay").innerText = correo; }
}

// Cargar servicios de ejemplo
function cargarServicios() {
    serviciosActuales = JSON.parse(JSON.stringify(serviciosEjemplo));
    renderizarTabla();
    guardarEnLocalStorage();
    mostrarAlerta("✅ Servicios cargados exitosamente. Todos los campos son editables.", "info");
}

// FUNCIÓN PRINCIPAL: Renderizar tabla con TODOS los campos editables
function renderizarTabla() {
    const tbody = document.getElementById("tablaServiciosBody");
    if (!tbody) return;
    tbody.innerHTML = "";

    serviciosActuales.forEach((servicio, idx) => {
        const row = tbody.insertRow();

        // ===== COLUMNA 0: CÓDIGO (EDITABLE) =====
        const cellCodigo = row.insertCell(0);
        const inputCodigo = document.createElement("input");
        inputCodigo.type = "text";
        inputCodigo.value = servicio.codigo;
        inputCodigo.className = "input-moderno";
        inputCodigo.style.width = "100px";
        inputCodigo.style.padding = "0.3rem 0.6rem";
        inputCodigo.addEventListener("change", function() {
            servicio.codigo = this.value;
            guardarEnLocalStorage();
            mostrarAlerta("✅ Código actualizado", "success");
        });
        cellCodigo.appendChild(inputCodigo);

        // ===== COLUMNA 1: DESCRIPCIÓN (EDITABLE) =====
        const cellDesc = row.insertCell(1);
        const inputDesc = document.createElement("input");
        inputDesc.type = "text";
        inputDesc.value = servicio.descripcion;
        inputDesc.className = "input-moderno";
        inputDesc.style.width = "200px";
        inputDesc.addEventListener("change", function() {
            servicio.descripcion = this.value;
            guardarEnLocalStorage();
            mostrarAlerta("✅ Descripción actualizada", "success");
        });
        cellDesc.appendChild(inputDesc);

        // ===== COLUMNA 2: PRECIO (EDITABLE - NÚMERO) =====
        const cellPrecio = row.insertCell(2);
        const inputPrecio = document.createElement("input");
        inputPrecio.type = "number";
        inputPrecio.step = "1000";
        inputPrecio.value = servicio.precio;
        inputPrecio.className = "input-moderno";
        inputPrecio.style.width = "110px";
        inputPrecio.style.fontWeight = "bold";
        inputPrecio.style.borderColor = "#0066cc";
        inputPrecio.addEventListener("change", function() {
            let newVal = parseFloat(this.value);
            if (isNaN(newVal)) newVal = 0;
            if (newVal < 0) newVal = 0;
            servicio.precio = newVal;
            if (servicio.importe > newVal) servicio.importe = newVal;
            this.value = newVal;
            guardarEnLocalStorage();
            totalizar();
            renderizarTabla(); // Refrescar para actualizar la validación del importe
        });
        cellPrecio.appendChild(inputPrecio);

        // ===== COLUMNA 3: IMPORTE (EDITABLE - NÚMERO) =====
        const cellImporte = row.insertCell(3);
        const inputImporte = document.createElement("input");
        inputImporte.type = "number";
        inputImporte.step = "1000";
        inputImporte.value = servicio.importe;
        inputImporte.className = "input-moderno";
        inputImporte.style.width = "110px";
        inputImporte.style.fontWeight = "bold";
        inputImporte.style.color = "#059669";
        inputImporte.addEventListener("change", function() {
            let newVal = parseFloat(this.value);
            if (isNaN(newVal)) newVal = 0;
            if (newVal > servicio.precio) newVal = servicio.precio;
            if (newVal < 0) newVal = 0;
            servicio.importe = newVal;
            this.value = newVal;
            guardarEnLocalStorage();
            totalizar();
        });
        cellImporte.appendChild(inputImporte);

        // ===== COLUMNA 4: INV (EDITABLE) =====
        const cellInv = row.insertCell(4);
        const inputInv = document.createElement("input");
        inputInv.type = "number";
        inputInv.step = "1000";
        inputInv.value = servicio.inv;
        inputInv.className = "input-moderno";
        inputInv.style.width = "90px";
        inputInv.addEventListener("change", function() {
            let newVal = parseFloat(this.value);
            if (isNaN(newVal)) newVal = 0;
            if (newVal < 0) newVal = 0;
            servicio.inv = newVal;
            this.value = newVal;
            guardarEnLocalStorage();
        });
        cellInv.appendChild(inputInv);

        // ===== COLUMNA 5: OTRAS (EDITABLE) =====
        const cellOtras = row.insertCell(5);
        const inputOtras = document.createElement("input");
        inputOtras.type = "number";
        inputOtras.step = "1000";
        inputOtras.value = servicio.otras;
        inputOtras.className = "input-moderno";
        inputOtras.style.width = "90px";
        inputOtras.addEventListener("change", function() {
            let newVal = parseFloat(this.value);
            if (isNaN(newVal)) newVal = 0;
            if (newVal < 0) newVal = 0;
            servicio.otras = newVal;
            this.value = newVal;
            guardarEnLocalStorage();
        });
        cellOtras.appendChild(inputOtras);

        // ===== COLUMNA 6: CARGO (EDITABLE) =====
        const cellCargo = row.insertCell(6);
        const inputCargo = document.createElement("input");
        inputCargo.type = "number";
        inputCargo.step = "1000";
        inputCargo.value = servicio.cargo;
        inputCargo.className = "input-moderno";
        inputCargo.style.width = "90px";
        inputCargo.addEventListener("change", function() {
            let newVal = parseFloat(this.value);
            if (isNaN(newVal)) newVal = 0;
            if (newVal < 0) newVal = 0;
            servicio.cargo = newVal;
            this.value = newVal;
            guardarEnLocalStorage();
        });
        cellCargo.appendChild(inputCargo);

        // ===== COLUMNA 7: CORREO (EDITABLE) =====
        const cellCorreo = row.insertCell(7);
        const inputCorreo = document.createElement("input");
        inputCorreo.type = "email";
        inputCorreo.value = servicio.correo;
        inputCorreo.className = "input-moderno";
        inputCorreo.style.width = "140px";
        inputCorreo.addEventListener("change", function() {
            servicio.correo = this.value;
            guardarEnLocalStorage();
        });
        cellCorreo.appendChild(inputCorreo);

        // ===== COLUMNA 8: MENSAJE (EDITABLE) =====
        const cellMensaje = row.insertCell(8);
        const inputMensaje = document.createElement("input");
        inputMensaje.type = "text";
        inputMensaje.value = servicio.mensaje;
        inputMensaje.className = "input-moderno";
        inputMensaje.style.width = "140px";
        inputMensaje.addEventListener("change", function() {
            servicio.mensaje = this.value;
            guardarEnLocalStorage();
        });
        cellMensaje.appendChild(inputMensaje);

        // ===== COLUMNA 9: PASAJERO (EDITABLE) =====
        const cellPasajero = row.insertCell(9);
        const inputPasajero = document.createElement("input");
        inputPasajero.type = "text";
        inputPasajero.value = servicio.pasajero;
        inputPasajero.className = "input-moderno";
        inputPasajero.style.width = "130px";
        inputPasajero.addEventListener("change", function() {
            servicio.pasajero = this.value;
            guardarEnLocalStorage();
        });
        cellPasajero.appendChild(inputPasajero);
    });

    totalizar();
}

// Totalizar
function totalizar() {
    if (!serviciosActuales.length) {
        totalGeneral = 0;
    } else {
        totalGeneral = serviciosActuales.reduce((sum, s) => sum + (s.importe || 0), 0);
    }
    const totalDisplay = document.getElementById("totalPagarDisplay");
    if (totalDisplay) {
        totalDisplay.innerHTML = `$${formatoCOP(totalGeneral)}`;
    }
    mostrarAlerta(`💰 Total calculado: $${formatoCOP(totalGeneral)}`, "success");
}

// Mostrar alerta
function mostrarAlerta(mensaje, tipo) {
    const container = document.querySelector("#contenidoPrincipal");
    if (!container) return;
    const alertDiv = document.createElement("div");
    alertDiv.className = `alert alert-${tipo} mt-3`;
    alertDiv.innerHTML = `<i class="bi bi-${tipo === 'success' ? 'check-circle-fill' : 'info-circle-fill'} me-2"></i> ${mensaje}`;
    const existing = container.querySelector(".alert");
    if (existing) existing.remove();
    container.insertBefore(alertDiv, container.children[2]);
    setTimeout(() => alertDiv.remove(), 3000);
}

// Mostrar modal confirmación
function mostrarModalConfirmacion() {
    const tasa = parseFloat(document.getElementById("tasaCambio")?.value) || 4195;
    const valorUSD = totalGeneral / tasa;
    document.getElementById("valorCOP").innerHTML = formatoCOP(totalGeneral);
    document.getElementById("tasaFIV").innerHTML = tasa;
    document.getElementById("valorUSD").innerHTML = `$${formatoUSD(valorUSD)} USD`;
    document.getElementById("modalEmpresa").innerHTML = document.getElementById("empresaSelect")?.value || "-";
    document.getElementById("modalExpediente").innerHTML = document.getElementById("expedienteInput")?.value || "-";
    document.getElementById("modalTotal").innerHTML = `$${formatoCOP(totalGeneral)}`;
    
    // ========== MOSTRAR FECHA Y HORA ACTUAL EN EL MODAL ==========
    const ahora = new Date();
    const fechaActual = ahora.toLocaleDateString('es-CO');
    const horaActual = ahora.toLocaleTimeString('es-CO', { hour12: false });
    const fechaHoraElemento = document.getElementById("fechaHoraGeneracion");
    if (fechaHoraElemento) {
        fechaHoraElemento.innerHTML = `${fechaActual} - ${horaActual}`;
    }
    
    let tipoCobro = "";
    if (document.getElementById("detallado")?.checked) tipoCobro = "Cobro Detallado";
    else if (document.getElementById("agrupado")?.checked) tipoCobro = "Cobro Acumulado";
    document.getElementById("modalTipoCobro").innerHTML = tipoCobro || "No seleccionado";
    
    const modal = new bootstrap.Modal(document.getElementById("confirmacionModal"));
    modal.show();
}

// Generar transacción
function generarTransaccion() {
    if (!serviciosActuales.length) { alert("⚠️ Cargue servicios primero"); return; }
    if (totalGeneral <= 0) { alert("⚠️ El total debe ser mayor a cero"); return; }
    guardarEnLocalStorage();
    
    // ========== OBTENER FECHA Y HORA ACTUAL ==========
    const ahora = new Date();
    const fechaActual = ahora.toLocaleDateString('es-CO');
    const horaActual = ahora.toLocaleTimeString('es-CO', { hour12: false });
    const fechaHoraCompleta = `${fechaActual} - ${horaActual}`;
    
    let tipoCobro = "";
    if (document.getElementById("detallado")?.checked) tipoCobro = "Cobro Detallado";
    else if (document.getElementById("agrupado")?.checked) tipoCobro = "Cobro Acumulado";
    
    const datos = {
        servicios: serviciosActuales,
        total: totalGeneral,
        empresa: document.getElementById("empresaSelect")?.value || "",
        expediente: document.getElementById("expedienteInput")?.value || "",
        idioma: document.getElementById("idiomaSelect")?.value || "",
        tasaCambio: document.getElementById("tasaCambio")?.value || "",
        fechaLimite: document.getElementById("fechaLimite")?.value || "",
        correo: document.getElementById("correoElectronico")?.value || "",
        tipoCobro: tipoCobro,
        tipoDespliegue: document.getElementById("tipoDespliegueTexto")?.value || "",
        infoImportante: document.getElementById("infoImportanteTextarea")?.value || "",
        usuarioNombre: document.getElementById("nombreUsuario")?.innerText || "",
        usuarioCorreo: document.getElementById("correoUsuarioDisplay")?.innerText || "",
        sucursal: document.getElementById("sucursalSelect")?.value || "",
        // ========== NUEVOS CAMPOS DE FECHA Y HORA ==========
        fechaGeneracion: fechaActual,
        horaGeneracion: horaActual,
        fechaHoraCompleta: fechaHoraCompleta,
        timestamp: ahora.getTime()  // Para ordenar por tiempo exacto
    };
    localStorage.setItem("datosTransaccionAviatur", JSON.stringify(datos));
    mostrarAlerta("✅ ¡Botón generado! Redirigiendo...", "success");
    setTimeout(() => window.location.href = "gestion-pagos.html", 1500);
}

// Agregar nuevo servicio
function agregarNuevoServicio() {
    const nuevo = {
        codigo: "NUEVO-001",
        descripcion: "Nuevo servicio",
        precio: 0,
        importe: 0,
        inv: 0,
        otras: 0,
        cargo: 0,
        correo: "",
        mensaje: "",
        pasajero: ""
    };
    serviciosActuales.push(nuevo);
    renderizarTabla();
    guardarEnLocalStorage();
    mostrarAlerta("✅ Nueva fila agregada", "info");
}

// Eliminar último servicio
function eliminarUltimo() {
    if (serviciosActuales.length <= 1) { alert("⚠️ Debe haber al menos un servicio"); return; }
    if (confirm("¿Eliminar el último servicio?")) {
        serviciosActuales.pop();
        renderizarTabla();
        guardarEnLocalStorage();
        mostrarAlerta("✅ Último servicio eliminado", "success");
    }
}

// Resetear valores
function resetearValores() {
    if (confirm("¿Restaurar todos los valores originales?")) {
        serviciosActuales = JSON.parse(JSON.stringify(serviciosEjemplo));
        renderizarTabla();
        guardarEnLocalStorage();
        mostrarAlerta("🔄 Valores restaurados", "success");
    }
}

// ==================== EVENTOS ====================
document.addEventListener("DOMContentLoaded", function() {
    // Cargar datos guardados o ejemplos
    const cargados = cargarDesdeLocalStorage();
    if (!cargados) {
        serviciosActuales = JSON.parse(JSON.stringify(serviciosEjemplo));
        renderizarTabla();
    }
    
    // Botones
    document.getElementById("cargarServiciosBtn")?.addEventListener("click", cargarServicios);
    document.getElementById("totalizarBtn")?.addEventListener("click", totalizar);
    document.getElementById("continuarBtn")?.addEventListener("click", () => {
        if (!serviciosActuales.length) { alert("⚠️ Cargue servicios primero"); return; }
        if (totalGeneral <= 0) { alert("⚠️ El total debe ser mayor a cero"); return; }
        mostrarModalConfirmacion();
    });
    document.getElementById("confirmarGenerarBtn")?.addEventListener("click", () => {
        bootstrap.Modal.getInstance(document.getElementById("confirmacionModal"))?.hide();
        generarTransaccion();
    });
    document.getElementById("menuGestionBtn")?.addEventListener("click", (e) => {
        e.preventDefault();
        if (!serviciosActuales.length) { alert("⚠️ Cargue servicios primero"); return; }
        mostrarModalConfirmacion();
    });
    document.getElementById("menuPrincipalBtn")?.addEventListener("click", (e) => { e.preventDefault(); location.reload(); });
    
    // Nuevos botones
    document.getElementById("agregarServicioBtn")?.addEventListener("click", agregarNuevoServicio);
    document.getElementById("eliminarServicioBtn")?.addEventListener("click", eliminarUltimo);
    document.getElementById("resetearServiciosBtn")?.addEventListener("click", resetearValores);
    
    // Perfil
    document.getElementById("guardarPerfilBtn")?.addEventListener("click", () => {
        guardarPerfil(document.getElementById("editNombreUsuario")?.value, document.getElementById("editCorreoUsuario")?.value);
        bootstrap.Modal.getInstance(document.getElementById("editarPerfilModal"))?.hide();
        mostrarAlerta("✅ Perfil actualizado", "success");
    });
    document.getElementById("guardarCorreoBtn")?.addEventListener("click", () => {
        guardarPerfil(null, document.getElementById("nuevoCorreoInput")?.value);
        bootstrap.Modal.getInstance(document.getElementById("cambiarCorreoModal"))?.hide();
        mostrarAlerta("✅ Correo actualizado", "success");
    });
    
    // Valores por defecto
    if (document.getElementById("tasaCambio")?.value === "") document.getElementById("tasaCambio").value = "4195";
    if (document.getElementById("fechaLimite")?.value === "") {
        const hoy = new Date().toISOString().split('T')[0];
        document.getElementById("fechaLimite").value = hoy;
    }
    if (document.getElementById("correoElectronico")?.value === "") document.getElementById("correoElectronico").value = "cliente@aviatur.com";
    if (document.getElementById("tipoDespliegueTexto")?.value === "") document.getElementById("tipoDespliegueTexto").value = "";
    
    cargarPerfilGuardado();
    console.log("✅ Script listo - Todos los campos son editables");
});