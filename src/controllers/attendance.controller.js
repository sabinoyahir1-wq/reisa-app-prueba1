const pool = require('../models/db');

const empresaLatitud = 20.101010;
const empresaLongitud = -98.759999;
const radioPermitido = 50;

const calcularDistancia = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;

  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
    Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

const registerEntry = async (req, res) => {
  try {
    const { id_usuario, latitud, longitud } = req.body;

  const distancia = calcularDistancia(
    latitud,
    longitud,
    empresaLatitud,
    empresaLongitud
  );

  if (distancia > radioPermitido) {
    return res.status(400).json({
      success: false,
      message: 'Fuera del área permitida para registrar entrada'
    });
  }

    const result = await pool.query(
      `INSERT INTO asistencias
      (id_usuario, hora_entrada, latitud, longitud, estatus)
      VALUES ($1, CURRENT_TIMESTAMP, $2, $3, 'Entrada registrada')
      RETURNING *`,
      [id_usuario, latitud, longitud]
    );

    res.status(201).json({
      success: true,
      attendance: result.rows[0]
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Error registrando entrada'
    });
  }
};

const registerExit = async (req, res) => {
  try {
    const { id_usuario } = req.body;

    const existingEntry = await pool.query(
  `SELECT * FROM asistencias
   WHERE id_usuario = $1
   AND fecha = CURRENT_DATE
   AND hora_entrada IS NOT NULL
   AND hora_salida IS NULL
   ORDER BY hora_entrada DESC
   LIMIT 1`,
  [id_usuario]
);

if (existingEntry.rows.length === 0) {
  return res.status(400).json({
    success: false,
    message: 'No existe una entrada pendiente de salida'
  });
}
 
    const result = await pool.query(
      `UPDATE asistencias
      SET hora_salida = CURRENT_TIMESTAMP,
          estatus = 'Salida registrada'
      WHERE id_usuario = $1
      AND fecha = CURRENT_DATE
      RETURNING *`,
      [existingEntry.rows[0].id_asistencia]
    );

    res.json({
      success: true,
      attendance: result.rows[0]
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Error registrando salida'
    });
  }
};
const getAttendanceHistory = async (req, res) => {
  try {
    const { id_usuario } = req.params;

        const result = await pool.query(
      `SELECT * FROM asistencias
       WHERE id_usuario = $1
       ORDER BY fecha DESC, hora_entrada DESC`,
      [id_usuario]
    );

    res.json({
      success: true,
      history: result.rows
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Error obteniendo historial'
    });
  }
};

const getTodaySummary = async (req, res) => {
  try {
    const { id_usuario } = req.params;  

    const result = await pool.query(
      `SELECT 
        COUNT(*) AS total_registros,
        COALESCE(SUM(horas_trabajadas), 0) AS total_horas_trabajadas,
        COALESCE(SUM(horas_extra), 0) AS total_horas_extra
       FROM asistencias
       WHERE id_usuario = $1
       AND fecha = CURRENT_DATE`,
      [id_usuario]
    );

    res.json({
      success: true,
      history: result.rows[0]
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Error obteniendo historial'
    });
  }
};

module.exports = {
  registerEntry,
  registerExit,
  getAttendanceHistory,
  getTodaySummary
};