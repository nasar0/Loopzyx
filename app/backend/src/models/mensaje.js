const pool = require('../config/db');


const createMessage = async (chatId, usuarioEnvía, mensaje) => {
  const query = `
    INSERT INTO mensajes (chat_id, usuario_envia, mensaje, timestamp)
    VALUES ($1, $2, $3, NOW())
    RETURNING *`;
  const values = [chatId, usuarioEnvía, mensaje];
  const res = await pool.query(query, values);
  return res.rows[0];
}
const verMensajes = async (chatId) => {
  const query = `
    SELECT m.* , u.nombre FROM mensajes m
    JOIN usuarios u ON m.usuario_envia = u.id
    WHERE chat_id = $1
    ORDER BY timestamp ASC`;
  const values = [chatId];
  const res = await pool.query(query, values);
  return res.rows;
}
const marcarComoLeido = async (chatId, usuarioId) => {
  const query = `
    UPDATE mensajes
    SET leido = TRUE
    WHERE chat_id = $1 AND usuario_envia != $2`;
  const values = [chatId, usuarioId];
  await pool.query(query, values);
}
module.exports = { createMessage, verMensajes, marcarComoLeido };