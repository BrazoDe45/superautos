const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const nodemailer = require("nodemailer");
const app = express();

// ------------------- CONFIGURACIÓN -------------------
const AUTOS_JSON = path.join(__dirname, "autos.json");
const AUTOS_DIR = path.join(__dirname, "autos");
const CITAS_JSON = path.join(__dirname, "citas.json");

// Si NO existe citas.json lo creamos
if (!fs.existsSync(CITAS_JSON)) {
  fs.writeFileSync(CITAS_JSON, JSON.stringify([], null, 2));
}

// Crear carpeta de autos si no existe
if (!fs.existsSync(AUTOS_DIR)) {
  fs.mkdirSync(AUTOS_DIR);
}

const CONTRASEÑA_EMAIL = 'gpyi hkxi vjhz igev';

// Configuración para Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'superautos88@gmail.com',
    pass: CONTRASEÑA_EMAIL
  }
});

// ------------------- MULTER PARA IMÁGENES -------------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, AUTOS_DIR);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// ------------------- MIDDLEWARES -------------------
app.use(cors());
app.use(express.json());
app.use("/autos", express.static(AUTOS_DIR));

// ------------------- CARGAR AUTOS -------------------
let autos = [];
if (fs.existsSync(AUTOS_JSON)) {
  try {
    autos = JSON.parse(fs.readFileSync(AUTOS_JSON, "utf-8"));
  } catch {
    autos = [];
  }
}

// ------------------- CARGAR CITAS -------------------
let citas = [];
try {
  citas = JSON.parse(fs.readFileSync(CITAS_JSON, "utf-8"));
} catch {
  citas = [];
}

// Guardar autos
function guardarAutos() {
  fs.writeFileSync(AUTOS_JSON, JSON.stringify(autos, null, 2));
}

// Guardar citas
function guardarCitas() {
  fs.writeFileSync(CITAS_JSON, JSON.stringify(citas, null, 2));
}

// Función para enviar correo
async function enviarCorreoCita(citaInfo, autoInfo) {
  const mailOptions = {
    from: 'superautos88@gmail.com', // Correo de Gmail que envía
    to: 'beto.reyes2306@gmail.com', // Tu correo personal que recibe
    subject: 'Nueva Cita Agendada - Super Autos',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">Nueva Cita Agendada</h2>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #007bff; margin-top: 0;">Información del Cliente</h3>
          <p><strong>Nombre:</strong> ${citaInfo.nombre}</p>
          <p><strong>Teléfono:</strong> ${citaInfo.telefono}</p>
          <p><strong>Fecha de la cita:</strong> ${citaInfo.fecha}</p>
        </div>
        
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #856404; margin-top: 0;">Vehículo de Interés</h3>
          <p><strong>Marca:</strong> ${autoInfo.marca}</p>
          <p><strong>Modelo:</strong> ${autoInfo.modelo}</p>
          <p><strong>Precio:</strong> $${autoInfo.precio.toLocaleString()}</p>
          ${autoInfo.descripcion ? `<p><strong>Descripción:</strong> ${autoInfo.descripcion}</p>` : ''}
        </div>
        
        <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
          <p>Este correo fue generado automáticamente por el sistema de Super Autos.</p>
          <p>ID de la cita: ${citaInfo.id}</p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Correo enviado exitosamente');
    return { success: true };
  } catch (error) {
    console.error(' Error enviando correo:', error);
    return { success: false, error: error.message };
  }
}

// ------------------- ENDPOINTS AUTOS -------------------
app.get("/autos", (req, res) => res.json(autos));

app.post("/registrar", upload.single("imagen"), (req, res) => {
  const { marca, modelo, precio, descripcion } = req.body;

  const nuevo = {
    id: Date.now(),
    marca,
    modelo,
    precio: Number(precio),
    descripcion: descripcion || "",
    imagen: req.file ? `/autos/${req.file.filename}` : ""
  };

  autos.push(nuevo);
  guardarAutos();

  res.json({ ok: true, mensaje: "Vehículo registrado", vehiculo: nuevo });
});

// ------------------- ENDPOINTS CITAS -------------------

// Obtener citas (ya no se usa en el frontend, pero lo dejamos por si acaso)
app.get("/citas", (req, res) => {
  res.json(citas);
});

// Registrar cita y enviar correo
app.post("/citas", async (req, res) => {
  const { nombre, telefono, fecha, autoId } = req.body;

  if (!nombre || !telefono || !fecha || !autoId) {
    return res.json({ ok: false, mensaje: "Faltan datos de la cita" });
  }

  // Buscar información del auto
  const auto = autos.find(a => a.id === Number(autoId));
  
  if (!auto) {
    return res.json({ ok: false, mensaje: "Vehículo no encontrado" });
  }

  const nueva = {
    id: Date.now(),
    nombre,
    telefono,
    fecha,
    autoId
  };

  // Guardar la cita
  citas.push(nueva);
  guardarCitas();

  // Enviar correo
  const resultadoCorreo = await enviarCorreoCita(nueva, auto);

  if (resultadoCorreo.success) {
    res.json({ 
      ok: true, 
      mensaje: "¡Cita registrada exitosamente! Se ha enviado un correo de confirmación.",
      cita: nueva 
    });
  } else {
    res.json({ 
      ok: true, 
      mensaje: "Cita registrada, pero hubo un problema al enviar el correo. Por favor contacta al administrador.",
      cita: nueva,
      advertencia: resultadoCorreo.error
    });
  }
});

// ------------------- INICIAR SERVIDOR -------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend corriendo correctamente`);
});