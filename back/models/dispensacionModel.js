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

function parseFechaSoloDia(valor) {
  if (!valor) return null;
  if (valor instanceof Date) {
    return new Date(Date.UTC(valor.getUTCFullYear(), valor.getUTCMonth(), valor.getUTCDate()));
  }
  const str = String(valor).slice(0, 10);
  const [y, m, d] = str.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(Date.UTC(y, m - 1, d));
}

function hoyUtcSoloDia() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

async function createDispensacionTransaccional(data) {
  const {
    id_receta,
    id_lote = null,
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

    const hoyUtc = hoyUtcSoloDia();
    const vencReceta = parseFechaSoloDia(receta.fecha_vencimiento);
    if (vencReceta && vencReceta < hoyUtc) {
      throw Object.assign(new Error('La receta está vencida'), { statusCode: 409 });
    }

    const pendiente = receta.cantidad_prescripta - receta.cantidad_retirada;
    if (cantidad_entregada > pendiente) {
      throw Object.assign(
        new Error(`Cantidad excede el saldo pendiente de la receta (${pendiente})`),
        { statusCode: 409 }
      );
    }

    // 3. Resolver lotes (explícito o automático por FEFO)
    let lotesAUsar = [];

    if (id_lote !== null) {
      const loteRes = await client.query(
        `SELECT id_lote, id_medicamento, fecha_vencimiento, cantidad_disponible, estado_lote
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
      if (lote.estado_lote === 'VENCIDO' || lote.estado_lote === 'AGOTADO') {
        throw Object.assign(
          new Error(`No se puede dispensar desde un lote en estado ${lote.estado_lote}`),
          { statusCode: 409 }
        );
      }
      const vencLote = parseFechaSoloDia(lote.fecha_vencimiento);
      if (vencLote && vencLote < hoyUtc) {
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
      lotesAUsar = [{ lote, cantidad: cantidad_entregada }];
    } else {
      const fefoRes = await client.query(
        `SELECT id_lote, id_medicamento, fecha_vencimiento, cantidad_disponible, estado_lote
         FROM lotes
         WHERE id_medicamento = $1
           AND estado_lote = 'DISPONIBLE'
           AND cantidad_disponible > 0
           AND fecha_vencimiento >= CURRENT_DATE
         ORDER BY fecha_vencimiento ASC, id_lote ASC
         FOR UPDATE`,
        [receta.id_medicamento]
      );

      let restante = cantidad_entregada;
      for (const lote of fefoRes.rows) {
        if (restante === 0) break;
        const tomar = Math.min(lote.cantidad_disponible, restante);
        lotesAUsar.push({ lote, cantidad: tomar });
        restante -= tomar;
      }

      if (restante > 0) {
        throw Object.assign(
          new Error(
            `Stock FEFO insuficiente para cubrir ${cantidad_entregada} unidades (faltan ${restante})`
          ),
          { statusCode: 409 }
        );
      }
    }

    // 4. Registrar dispensaciones y descontar stock por lote
    const dispensacionesCreadas = [];
    const lotesActualizados = [];

    for (const item of lotesAUsar) {
      const { lote, cantidad } = item;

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
          lote.id_lote,
          id_profesional,
          cantidad,
          dni_retira,
          es_titular,
        ]
      );
      dispensacionesCreadas.push(dispRes.rows[0]);

      const nuevoStockLote = lote.cantidad_disponible - cantidad;
      const nuevoEstadoLote = nuevoStockLote === 0 ? 'AGOTADO' : lote.estado_lote;

      await client.query(
        `UPDATE lotes
         SET cantidad_disponible = $1, estado_lote = $2
         WHERE id_lote = $3`,
        [nuevoStockLote, nuevoEstadoLote, lote.id_lote]
      );

      lotesActualizados.push({
        id_lote: lote.id_lote,
        cantidad_disponible: nuevoStockLote,
        estado_lote: nuevoEstadoLote,
        descontado: cantidad,
      });
    }

    // 5. Actualizar receta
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
      modo_fefo: id_lote === null,
      dispensaciones: dispensacionesCreadas,
      lotes_actualizados: lotesActualizados,
      receta_actualizada: {
        id_receta: receta.id_receta,
        cantidad_retirada: nuevaRetirada,
        estado: nuevoEstadoReceta,
      },
    };
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (_) {
      // Ignora fallo secundario si la conexión ya cayó
    }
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