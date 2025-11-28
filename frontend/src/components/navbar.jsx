import React from "react";

export default function Navbar({ setPagina }) {
  return (
    <nav className="menu">
      <button onClick={() => setPagina("inicio")}>Inicio</button>
      <button onClick={() => setPagina("modelos")}>Modelos</button>
      <button onClick={() => setPagina("ofertas")}>Ofertas</button>
      <button onClick={() => setPagina("contacto")}>Contacto</button>
      <button onClick={() => setPagina("ubicaciones")}>Ubicaciones</button>
      <button onClick={() => setPagina("registrar")}>Registrar Vehículo</button>
      <button onClick={() => setPagina("citas")}>Agendar Cita</button>
    </nav>
  );
}
