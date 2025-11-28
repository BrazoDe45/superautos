//app.jsx
import React, { useState, useEffect } from "react";
import Navbar from "./components/navbar";
import Modelos from "./components/modelos";
import Citas from "./components/Citas";

export default function App() {
  const [pagina, setPagina] = useState("inicio");
  const [autos, setAutos] = useState([]);
  const [imagen, setImagen] = useState(null);

  const cargarAutos = async () => {
    try {
      const res = await fetch("http://localhost:3000/autos");
      const data = await res.json();
      setAutos(data);
    } catch (err) {
      console.error("Error cargando autos:", err);
    }
  };

  useEffect(() => { cargarAutos(); }, []);

  const registrarAuto = async (formData) => {
    try {
      const data = new FormData();
      data.append("marca", formData.marca);
      data.append("modelo", formData.modelo);
      data.append("precio", formData.precio);
      data.append("descripcion", formData.descripcion);

      if (imagen) {
        data.append("imagen", imagen);
      }

      const res = await fetch("http://localhost:3000/registrar", {
        method: "POST",
        body: data
      });

      const info = await res.json();

      if (info.ok) {
        await cargarAutos();
        setPagina("modelos");
        setImagen(null);
        alert(info.mensaje);
      } else {
        alert(info.mensaje || "Error al registrar");
      }
    } catch (err) {
      console.error(err);
      alert("No se pudo conectar al servidor");
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Super Autos</h1>
        <p>Tu tienda confiable de autos</p>
      </header>

      <Navbar setPagina={setPagina} />

      <main className="main">
        {pagina === "inicio" && (
          <section id="inicio" className="card">
            <h2>Bienvenido</h2>
            <p>Explora los mejores autos del mercado, precios competitivos y calidad garantizada.</p>
          </section>
        )}

        {pagina === "modelos" && (
          <Modelos autos={autos} />
        )}

        {pagina === "ofertas" && (
          <section className="card">
            <h2>Ofertas</h2>
            <p><strong>Dodge Challenger:</strong> Antes $30,000 → <span className="rojo">$27,500</span></p>
            <p><strong>Range Rover:</strong> Antes $25,000 → <span className="rojo">$23,000</span></p>
          </section>
        )}

        {pagina === "contacto" && (
          <section className="card">
            <h2>Contacto</h2>
            <p>Correo: contacto@superautos.com</p>
            <p>Teléfono: 55 1234 5678</p>
          </section>
        )}

        {pagina === "ubicaciones" && (
          <section className="card">
            <h2>Ubicaciones</h2>
            <p>CDMX · Guadalajara · Monterrey</p>
          </section>
        )}

        {pagina === "registrar" && (
          <section className="card">
            <h2>Registrar vehículo</h2>
            <form className="formulario"
              onSubmit={e => {
                e.preventDefault();
                const data = {
                  marca: e.target.marca.value,
                  modelo: e.target.modelo.value,
                  precio: e.target.precio.value,
                  descripcion: e.target.descripcion.value
                };
                registrarAuto(data);
                e.target.reset();
              }}>
              <input name="marca" placeholder="Marca" required />
              <input name="modelo" placeholder="Modelo" required />
              <input name="precio" placeholder="Precio" type="number" required />
              <textarea name="descripcion" placeholder="Descripción (opcional)"></textarea>

              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => setImagen(e.target.files[0])}
              />

              {imagen && <p style={{color: "green"}}>✓ Imagen seleccionada: {imagen.name}</p>}

              <button type="submit">Registrar</button>
            </form>
          </section>
        )}

        {pagina === "citas" && (
          <Citas autos={autos} />
        )}
      </main>

      <footer className="footer">
        <p>&copy; 2025 Super Autos</p>
      </footer>
    </div>
  );
}
