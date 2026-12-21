const BASE_URL = 'http://localhost:5000/api';

async function request(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function run() {
  console.log('1. Listando medicamentos...');
  console.log(await request('GET', '/medicamentos'));

  console.log('2. Dispensación parcial (10 unidades con farmacéutico id 2)...');
  const disp1 = await request('POST', '/dispensaciones', {
    id_receta: 1,
    id_lote: 1,
    id_profesional: 2,
    cantidad_entregada: 10,
    dni_retira: '30111222',
    es_titular: true,
  });
  console.log(disp1);

  console.log('3. Intentar dispensar con MÉDICO (id 1) -> debe dar 409...');
  const dispErrorRol = await request('POST', '/dispensaciones', {
    id_receta: 1,
    id_lote: 1,
    id_profesional: 1,
    cantidad_entregada: 5,
    dni_retira: '30111222',
    es_titular: true,
  });
  console.log(dispErrorRol);

  console.log('4. Dispensación final (20 unidades -> receta DISPENSADA)...');
  const disp2 = await request('POST', '/dispensaciones', {
    id_receta: 1,
    id_lote: 1,
    id_profesional: 2,
    cantidad_entregada: 20,
    dni_retira: '30111222',
    es_titular: true,
  });
  console.log(disp2);

  console.log('5. Verificando lote y receta actualizados...');
  console.log('Lote:', await request('GET', '/lotes/1'));
  console.log('Receta:', await request('GET', '/recetas/1'));
}

run().catch(console.error);