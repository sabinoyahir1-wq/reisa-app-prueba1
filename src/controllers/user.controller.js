const pool = require('../models/db');
const bcrypt = require('bcrypt');

const registerUser = async (req, res) => {
  try {
    const {
      nombre,
      apellido,
      usuario_login,
      password,
      puesto,
      rol
    } = req.body;

    const password_hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO usuarios 
      (nombre, apellido, usuario_login, password_hash, puesto, rol)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [nombre, apellido, usuario_login, password_hash, puesto, rol]
    );

    res.status(201).json({
      success: true,
      user: result.rows[0]
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Error registrando usuario'
    });
  }
};
const loginUser = async (req, res) => {
  try {
    const { usuario_login, password } = req.body;

    const result = await pool.query(
      'SELECT * FROM usuarios WHERE usuario_login = $1',
      [usuario_login]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    const user = result.rows[0];

    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Contraseña incorrecta'
      });
    }

    res.json({
      success: true,
      message: 'Login exitoso',
      user: {
        id_usuario: user.id_usuario,
        nombre: user.nombre,
        apellido: user.apellido,
        usuario_login: user.usuario_login,
        puesto: user.puesto,
        rol: user.rol
      }
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Error en login'
    });
  }
};

module.exports = {
  registerUser,
  loginUser
};