const pool = require('../config/db');

async function getAllRecetas() {
  const result = await pool.query(
    `SELECT id_receta, id_paciente, id_profesional, id_medicamento,
            codigo_receta, fecha_emision, fecha_vencimiento,
            cantidad_prescripta, cantidad_retirada, posologia, estado
     FROM recetas
     ORDER BY id_receta ASC`
  );
  return result.rows;
}

async function getRecetaById(id) {
  const result = await pool.query(
    `SELECT id_receta, id_paciente, id_profesional, id_medicamento,
            codigo_receta, fecha_emision, fecha_vencimiento,
            cantidad_prescripta, cantidad_retirada, posologia, estado
     FROM recetas
     WHERE id_receta = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function createReceta(data) {
  const {
    id_paciente,
    id_profesional,
    id_medicamento,
    codigo_receta,
    fecha_emision = null,
    fecha_vencimiento,
    cantidad_prescripta,
    cantidad_retirada = 0,
    posologia = null,
    estado = 'EMITIDA',
  } = data;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Validar profesional (existente, activo y MEDICO)
    const profRes = await client.query(
      `SELECT id_profesional, rol, activo
       FROM profesionales
       WHERE id_profesional = $1`,
      [id_profesional]
    );
    const profesional = profRes.rows[0];
    if (!profesional) {
      throw Object.assign(new Error('El profesional no existe'), { statusCode: 400 });
    }
    if (!profesional.activo || profesional.rol !== 'MEDICO') {
      throw Object.assign(
        new Error('Solo un profesional MEDICO activo puede emitir recetas'),
        { statusCode: 403 }
      );
    }

    // 2. Validar paciente
    const pacRes = await client.query(
      `SELECT id_paciente FROM pacientes WHERE id_paciente = $1`,
      [id_paciente]
    );
    if (!pacRes.rows[0]) {
      throw Object.assign(new Error('El paciente no existe'), { statusCode: 400 });
    }

    // 3. Validar medicamento del vademécum
    const medRes = await client.query(
      `SELECT id_medicamento FROM medicamentos WHERE id_medicamento = $1`,
      [id_medicamento]
    );
    if (!medRes.rows[0]) {
      throw Object.assign(new Error('El medicamento no existe en el vademécum'), { statusCode: 400 });
    }

    // 4. Insertar receta
    const result = await client.query(
      `INSERT INTO recetas (
         id_paciente, id_profesional, id_medicamento,
         codigo_receta, fecha_emision, fecha_vencimiento,
         cantidad_prescripta, cantidad_retirada, posologia, estado
       )
       VALUES ($1, $2, $3, $4, COALESCE($5::date, CURRENT_DATE), $6, $7, $8, $9, $10)
       RETURNING id_receta, id_paciente, id_profesional, id_medicamento,
                 codigo_receta, fecha_emision, fecha_vencimiento,
                 cantidad_prescripta, cantidad_retirada, posologia, estado`,
      [
        id_paciente,
        id_profesional,
        id_medicamento,
        codigo_receta,
        fecha_emision,
        fecha_vencimiento,
        cantidad_prescripta,
        cantidad_retirada,
        posologia,
        estado,
      ]
    );

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  getAllRecetas,
  getRecetaById,
  createReceta,
};