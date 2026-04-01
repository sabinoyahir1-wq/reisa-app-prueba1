const pool = require('../models/db');

const testConnection = async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');

    res.json({
      success: true,
      date: result.rows[0]
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Error conectando a PostgreSQL'
    });
  }
};

module.exports = {
  testConnection
};