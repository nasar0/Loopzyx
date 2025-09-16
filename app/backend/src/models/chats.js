const pool = require('../config/db');

const createChat = async (userId, recipientId) => {
  // First check if there's already a chat between these users
  const checkQuery = `
    SELECT id FROM chats 
    WHERE (usuario1_id = $1 AND usuario2_id = $2)
       OR (usuario1_id = $2 AND usuario2_id = $1)
    LIMIT 1`;
  
  const checkRes = await pool.query(checkQuery, [userId, recipientId]);
  
  if (checkRes.rows.length > 0) {
    // Return the existing chat instead of creating a new one
    return { id: checkRes.rows[0].id };
  }
  
  // If no existing chat, create a new one
  const query = `
    INSERT INTO chats (usuario1_id, usuario2_id, created_at)
    VALUES ($1, $2, NOW())
    RETURNING *`;
  const values = [userId, recipientId];
  const res = await pool.query(query, values);
  return res.rows[0];
};

const getMessagesByChatId = async (userId) => {
  const query = `
    SELECT 
        c.id AS chat_id,
        c.usuario1_id AS usuario1_id,
        c.usuario2_id AS usuario2_id,
        CASE 
            WHEN c.usuario1_id = $1 THEN u2.nombre
            ELSE u1.nombre
        END AS nombre_amigo,
        m.mensaje AS ultimo_mensaje,
        m.timestamp AS mensaje_timestamp
    FROM chats c
    LEFT JOIN usuarios u1 ON c.usuario1_id = u1.id
    LEFT JOIN usuarios u2 ON c.usuario2_id = u2.id
    LEFT JOIN LATERAL (
        SELECT mensaje, timestamp
        FROM mensajes
        WHERE chat_id = c.id
        ORDER BY timestamp DESC
        LIMIT 1
    ) m ON true
    WHERE c.usuario1_id = $1 OR c.usuario2_id = $1
    ORDER BY m.timestamp DESC NULLS LAST;
  `;

  const values = [userId];
  const res = await pool.query(query, values);
  return res.rows;
};

module.exports = { createChat, getMessagesByChatId };