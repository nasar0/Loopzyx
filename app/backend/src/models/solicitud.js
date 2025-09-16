const pool = require('../config/db');

const createRequest = async (userId, recipientId) => {
  // Verificar si ya hay solicitud pendiente (aceptada = false) en cualquiera de los dos sentidos
  const checkQuery = `
    SELECT id FROM solicitudes 
    WHERE ((usuario_solicita = $1 AND usuario_recibe = $2)
       OR (usuario_solicita = $2 AND usuario_recibe = $1))
      AND aceptada = false
    LIMIT 1
  `;
  
  const checkRes = await pool.query(checkQuery, [userId, recipientId]);
  
  if (checkRes.rows.length > 0) {
    throw new Error('Ya existe una solicitud de amistad pendiente entre estos usuarios');
  }

  // Crear solicitud si no existe pendiente
  const query = `
    INSERT INTO solicitudes (usuario_solicita, usuario_recibe, aceptada, timestamp)
    VALUES ($1, $2, false, NOW())
    RETURNING *
  `;
  const res = await pool.query(query, [userId, recipientId]);
  return res.rows[0];
};

const getAllRequests = async (userId) => {
  const query = `
    SELECT 
  s.id AS solicitud_id,
  s.usuario_solicita,
  u.nombre AS nombre_usuario_solicita,
  s.timestamp
FROM solicitudes s
JOIN usuarios u ON s.usuario_solicita = u.id
WHERE s.usuario_recibe = $1
  AND s.aceptada = false;
`;
  const values = [userId];
  const res = await pool.query(query, values);
  return res.rows;
};

const updateRequest = async (requestId, aceptada) => {

  if (!aceptada) {
    const query = 'DELETE FROM solicitudes WHERE id = $1 RETURNING *';
    const values = [requestId];
    const res = await pool.query(query, values);
    const deleted = res.rows[0];
    return deleted;
  } else {
    const query = 'UPDATE solicitudes SET aceptada = $1 WHERE id = $2 RETURNING *';
    const values = [aceptada, requestId];
    const res = await pool.query(query, values);
    const updated = res.rows[0];
    return updated;
  }
};

const deleteRequest = async (requestId) => {
  const query = 'DELETE FROM solicitudes WHERE id = $1 RETURNING *';
  const values = [requestId];
  const res = await pool.query(query, values);
  return res.rows[0];
};

module.exports = { createRequest, getAllRequests, updateRequest, deleteRequest };