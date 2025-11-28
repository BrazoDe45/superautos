import React from "react";

export default function Modelos({ autos }) {
  if (!autos || autos.length === 0) {
    return (
      <section className="card">
        <h2>Modelos Disponibles</h2>
        <p>No hay vehículos registrados aún.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Modelos Disponibles</h2>
      <div className="modelos-grid">
        {autos.map((auto, index) => (
          <div key={auto.id || index} className="auto-card">
            {auto.imagen && (
              <img 
                src={`http://localhost:3000${auto.imagen}`} 
                alt={`${auto.marca} ${auto.modelo}`}
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/300x200?text=Sin+Imagen";
                }}
              />
            )}
            <h3>{auto.marca} {auto.modelo}</h3>
            <p className="precio">${auto.precio.toLocaleString()}</p>
            {auto.descripcion && <p className="descripcion">{auto.descripcion}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}