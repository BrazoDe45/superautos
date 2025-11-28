import React, { useState } from "react";

/**
 * Citas.jsx
 * - props: autos (array de autos cargados desde App)
 * - usa: POST /citas para crear nuevas citas y enviar correo
 * - Ya NO muestra la lista de citas, solo permite agendar
 */

export default function Citas({ autos }) {
  const [enviando, setEnviando] = useState(false);

  // Registrar cita (ahora envía correo automáticamente)
  const registrarCita = async (formData) => {
    setEnviando(true);
    try {
      const res = await fetch("http://localhost:3000/citas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const info = await res.json();

      // Mostrar mensaje del servidor
      alert(info.mensaje || "Cita registrada");

      if (info.advertencia) {
        console.warn("Advertencia:", info.advertencia);
      }

      return info.ok !== false;
    } catch (err) {
      console.error("Error registrando cita:", err);
      alert("Error al agendar la cita. Por favor intenta nuevamente.");
      return false;
    } finally {
      setEnviando(false);
    }
  };

  // Form submit handler
  const manejarSubmit = async (e) => {
    e.preventDefault();
    
    const data = {
      nombre: e.target.nombre.value.trim(),
      telefono: e.target.telefono.value.trim(),
      fecha: e.target.fecha.value,
      autoId: e.target.autoId.value
    };

    if (!data.nombre || !data.telefono || !data.fecha || !data.autoId) {
      alert("Por favor completa todos los campos.");
      return;
    }

    const exito = await registrarCita(data);
    
    if (exito) {
      e.target.reset();
    }
  };

  // Obtener el nombre del auto seleccionado (para preview)
  const [autoSeleccionado, setAutoSeleccionado] = useState(null);

  const handleAutoChange = (e) => {
    const autoId = e.target.value;
    if (autoId) {
      const auto = autos.find(a => a.id === Number(autoId));
      setAutoSeleccionado(auto);
    } else {
      setAutoSeleccionado(null);
    }
  };

  return (
    <section className="card">
      <h2>Agendar Cita</h2>
      <p style={{ color: "#666", marginBottom: "20px" }}>
        Complete el formulario para agendar una cita. Recibirás una confirmación por correo electrónico.
      </p>

      <form className="formulario" onSubmit={manejarSubmit}>
        <input 
          name="nombre" 
          placeholder="Tu nombre completo" 
          required 
          disabled={enviando}
        />
        
        <input 
          name="telefono" 
          placeholder="Teléfono de contacto" 
          required 
          disabled={enviando}
        />
        
        <input 
          type="date" 
          name="fecha" 
          required 
          disabled={enviando}
          min={new Date().toISOString().split('T')[0]}
        />

        <select 
          name="autoId" 
          required 
          defaultValue=""
          onChange={handleAutoChange}
          disabled={enviando}
        >
          <option value="">Selecciona un vehículo</option>
          {autos && autos.length > 0 ? (
            autos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.marca} {a.modelo} - ${a.precio.toLocaleString()}
              </option>
            ))
          ) : (
            <option value="" disabled>No hay vehículos disponibles</option>
          )}
        </select>

        {autoSeleccionado && (
          <div style={{
            backgroundColor: "#f0f8ff",
            padding: "15px",
            borderRadius: "6px",
            border: "1px solid #b3d9ff",
            marginTop: "10px"
          }}>
            <h4 style={{ margin: "0 0 10px 0", color: "#0066cc" }}>
              Vehículo Seleccionado
            </h4>
            <p style={{ margin: "5px 0" }}>
              <strong>{autoSeleccionado.marca} {autoSeleccionado.modelo}</strong>
            </p>
            <p style={{ margin: "5px 0", color: "#28a745", fontWeight: "bold" }}>
              Precio: ${autoSeleccionado.precio.toLocaleString()}
            </p>
            {autoSeleccionado.descripcion && (
              <p style={{ margin: "5px 0", fontSize: "14px", color: "#666" }}>
                {autoSeleccionado.descripcion}
              </p>
            )}
          </div>
        )}

        <button 
          type="submit" 
          disabled={enviando}
          style={{
            opacity: enviando ? 0.6 : 1,
            cursor: enviando ? "not-allowed" : "pointer"
          }}
        >
          {enviando ? "Enviando..." : "Agendar Cita"}
        </button>
      </form>

      <div style={{
        marginTop: "30px",
        padding: "15px",
        backgroundColor: "#fff3cd",
        borderRadius: "6px",
        border: "1px solid #ffc107"
      }}>
        <h4 style={{ margin: "0 0 10px 0", color: "#856404" }}>
          ℹ️ Información Importante
        </h4>
        <ul style={{ margin: "0", paddingLeft: "20px", color: "#856404" }}>
          <li>Se enviará un correo de confirmación al registrar tu cita</li>
          <li>Recibirás una llamada de confirmación en las próximas 24 horas</li>
          <li>Por favor llega 10 minutos antes de tu cita</li>
        </ul>
      </div>
    </section>
  );
}