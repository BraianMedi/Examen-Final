const medicamentoModel = require('../models/medicamentoModel');

async function listMedicamentos(req, res) {
  try {
    const rows = await medicamentoModel.getAllMedicamentos();
    return res.json(rows);
  } catch (error) {
    console.error('Error al listar medicamentos:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function showMedicamento(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de medicamento inválido' });
    }

    const row = await medicamentoModel.getMedicamentoById(id);
    if (!row) {
      return res.status(404).json({ error: 'Medicamento no encontrado' });
    }

    return res.json(row);
  } catch (error) {
    console.error('Error al obtener medicamento:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function storeMedicamento(req, res) {
  try {
    const {
      codigo_vademecum,
      principio_activo,
      nombre_comercial,
      concentracion,
      forma_farmaceutica,
      stock_minimo,
    } = req.body;

    if (
      !codigo_vademecum ||
      !principio_activo ||
      !nombre_comercial ||
      !concentracion ||
      !forma_farmaceutica
    ) {
      return res.status(400).json({
        error:
          'Faltan campos obligatorios (codigo_vademecum, principio_activo, nombre_comercial, concentracion, forma_farmaceutica)',
      });
    }

    const stock = stock_minimo === undefined ? 0 : Number(stock_minimo);
    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ error: 'stock_minimo debe ser un entero >= 0' });
    }

    const created = await medicamentoModel.createMedicamento({
      codigo_vademecum: String(codigo_vademecum).trim(),
      principio_activo: String(principio_activo).trim(),
      nombre_comercial: String(nombre_comercial).trim(),
      concentracion: String(concentracion).trim(),
      forma_farmaceutica: String(forma_farmaceutica).trim(),
      stock_minimo: stock,
    });

    return res.status(201).json(created);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'El codigo_vademecum ya existe' });
    }
    console.error('Error al crear medicamento:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = {
  listMedicamentos,
  showMedicamento,
  storeMedicamento,
};