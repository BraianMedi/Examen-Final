const pool = require('../config/db');

async function getAllDispensaciones() {
  const result = await pool.query(
    `SELECT id_dispensacion, id_receta, id_lote, id_profesional,
            fecha_dispensacion, cantidad_entregada, dni_retira, es_titular
     FROM dispensaciones
     ORDER BY id_dispensacion ASC`
  );
  return result.rows;
}

async function getDispensacionById(id) {
  const result = await pool.query(
    `SELECT id_dispensacion, id_receta, id_lote, id_profesional,
            fecha_dispensacion, cantidad_entregada, dni_retira, es_titular
     FROM dispensaciones
     WHERE id_dispensacion = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function createDispensacionTransaccional(data) {
  const {
    id_receta,
    id_lote,
    id_profesional,
    cantidad_entregada,
    dni_retira,
    es_titular = true,
  } = data;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Validar profesional (activo y FARMACEUTICO)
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
    if (!profesional.activo || profesional.rol !== 'FARMACEUTICO') {
      throw Object.assign(
        new Error('Solo un profesional FARMACEUTICO activo puede dispensar'),
        { statusCode: 409 }
      );
    }

    // 2. Bloquear receta
    const recetaRes = await client.query(
      `SELECT id_receta, id_medicamento, fecha_vencimiento,
              cantidad_prescripta, cantidad_retirada, estado
       FROM recetas
       WHERE id_receta = $1
       FOR UPDATE`,
      [id_receta]
    );
    const receta = recetaRes.rows[0];
    if (!receta) {
      throw Object.assign(new Error('La receta no existe'), { statusCode: 400 });
    }
    if (['ANULADA', 'VENCIDA', 'DISPENSADA'].includes(receta.estado)) {
      throw Object.assign(
        new Error(`No se puede dispensar una receta en estado ${receta.estado}`),
        { statusCode: 409 }
      );
    }
    if (new Date(receta.fecha_vencimiento) < new Date(new Date().toDateString())) {
      throw Object.assign(new Error('La receta está vencida'), { statusCode: 409 });
    }

    const pendiente = receta.cantidad_prescripta - receta.cantidad_retirada;
    if (cantidad_entregada > pendiente) {
      throw Object.assign(
        new Error(`Cantidad excede el saldo pendiente de la receta (${pendiente})`),
        { statusCode: 409 }
      );
    }

    // 3. Bloquear lote y validar correspondencia con medicamento
    const loteRes = await client.query(
      `SELECT id_lote, id_medicamento, fecha_vencimiento, cantidad_disponible, estado
       FROM lotes
       WHERE id_lote = $1
       FOR UPDATE`,
      [id_lote]
    );
    const lote = loteRes.rows[0];
    if (!lote) {
      throw Object.assign(new Error('El lote no existe'), { statusCode: 400 });
    }
    if (lote.id_medicamento !== receta.id_medicamento) {
      throw Object.assign(
        new Error('El lote no corresponde al medicamento prescripto en la receta'),
        { statusCode: 409 }
      );
    }
    if (lote.estado === 'VENCIDO' || lote.estado === 'AGOTADO') {
      throw Object.assign(
        new Error(`No se puede dispensar desde un lote en estado ${lote.estado}`),
        { statusCode: 409 }
      );
    }
    if (new Date(lote.fecha_vencimiento) < new Date(new Date().toDateString())) {
      throw Object.assign(new Error('El lote está vencido'), { statusCode: 409 });
    }
    if (cantidad_entregada > lote.cantidad_disponible) {
      throw Object.assign(
        new Error(
          `Stock insuficiente en el lote (disponible: ${lote.cantidad_disponible})`
        ),
        { statusCode: 409 }
      );
    }

    // 4. Registrar dispensación
    const dispRes = await client.query(
      `INSERT INTO dispensaciones (
         id_receta, id_lote, id_profesional,
         cantidad_entregada, dni_retira, es_titular
       )
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_dispensacion, id_receta, id_lote, id_profesional,
                 fecha_dispensacion, cantidad_entregada, dni_retira, es_titular`,
      [
        id_receta,
        id_lote,
        id_profesional,
        cantidad_entregada,
        dni_retira,
        es_titular,
      ]
    );

    // 5. Descontar stock del lote
    const nuevoStockLote = lote.cantidad_disponible - cantidad_entregada;
    const nuevoEstadoLote = nuevoStockLote === 0 ? 'AGOTADO' : lote.estado;
    await client.query(
      `UPDATE lotes
       SET cantidad_disponible = $1, estado = $2
       WHERE id_lote = $3`,
      [nuevoStockLote, nuevoEstadoLote, id_lote]
    );

    // 6. Actualizar receta
    const nuevaRetirada = receta.cantidad_retirada + cantidad_entregada;
    const nuevoEstadoReceta =
      nuevaRetirada >= receta.cantidad_prescripta ? 'DISPENSADA' : 'PARCIAL';
    await client.query(
      `UPDATE recetas
       SET cantidad_retirada = $1, estado = $2
       WHERE id_receta = $3`,
      [nuevaRetirada, nuevoEstadoReceta, id_receta]
    );

    await client.query('COMMIT');

    return {
      dispensacion: dispRes.rows[0],
      lote_actualizado: {
        id_lote: lote.id_lote,
        cantidad_disponible: nuevoStockLote,
        estado: nuevoEstadoLote,
      },
      receta_actualizada: {
        id_receta: receta.id_receta,
        cantidad_retirada: nuevaRetirada,
        estado: nuevoEstadoReceta,
      },
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  getAllDispensaciones,
  getDispensacionById,
  createDispensacionTransaccional,
};