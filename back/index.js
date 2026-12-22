const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const medicamentoRoutes = require('./routes/medicamentoRoutes');
const pacienteRoutes = require('./routes/pacienteRoutes');
const profesionalRoutes = require('./routes/profesionalRoutes');
const loteRoutes = require('./routes/loteRoutes');
const recetaRoutes = require('./routes/recetaRoutes');
const dispensacionRoutes = require('./routes/dispensacionRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Servidor funcionando');
});

app.use('/api/medicamentos', medicamentoRoutes);
app.use('/api/pacientes', pacienteRoutes);
app.use('/api/profesionales', profesionalRoutes);
app.use('/api/lotes', loteRoutes);
app.use('/api/recetas', recetaRoutes);
app.use('/api/dispensaciones', dispensacionRoutes);

app.get('/api/paciente/inventario', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id_medicamento,
        medicamento,
        principio_activo,
        concentracion,
        forma_farmaceutica,
        proximo_vencimiento,
        stock_disponible,
        estado_paciente
      FROM vista_inventario_paciente
      ORDER BY proximo_vencimiento ASC NULLS LAST
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar inventario del paciente' });
  }
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await pool.query('SELECT NOW()');
    console.log('Conexión a PostgreSQL OK');

    app.listen(PORT, () => {
      console.log(`Servidor corriendo en puerto ${PORT}`);
    });
  } catch (error) {
    console.error('Error conectando a PostgreSQL:', error.message);
    process.exit(1);
  }
}

startServer();