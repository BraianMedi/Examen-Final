const pool = require('../config/db');

async function getAllMedicamentos() {
  const result = await pool.query(
    `SELECT id_medicamento, codigo_vademecum, principio_activo, nombre_comercial,
            concentracion, forma_farmaceutica, stock_minimo
     FROM medicamentos
     ORDER BY id_medicamento ASC`
  );
  return result.rows;
}

async function getMedicamentoById(id) {
  const result = await pool.query(
    `SELECT id_medicamento, codigo_vademecum, principio_activo, nombre_comercial,
            concentracion, forma_farmaceutica, stock_minimo
     FROM medicamentos
     WHERE id_medicamento = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function createMedicamento(data) {
  const {
    codigo_vademecum,
    principio_activo,
    nombre_comercial,
    concentracion,
    forma_farmaceutica,
    stock_minimo = 0,
  } = data;

  const result = await pool.query(
    `INSERT INTO medicamentos (
       codigo_vademecum, principio_activo, nombre_comercial,
       concentracion, forma_farmaceutica, stock_minimo
     )
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_medicamento, codigo_vademecum, principio_activo, nombre_comercial,
               concentracion, forma_farmaceutica, stock_minimo`,
    [
      codigo_vademecum,
      principio_activo,
      nombre_comercial,
      concentracion,
      forma_farmaceutica,
      stock_minimo,
    ]
  );
  return result.rows[0];
}

module.exports = {
  getAllMedicamentos,
  getMedicamentoById,
  createMedicamento,
};