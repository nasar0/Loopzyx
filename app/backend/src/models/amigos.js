const pool = require('../config/db');

const createFriendship = async (usuario1_id, usuario2_id) => {
  const query = `
    INSERT INTO amigos (usuario1_id, usuario2_id, created_at)
    VALUES ($1, $2, NOW())
    RETURNING *`;
  const values = [usuario1_id, usuario2_id];
  const res = await pool.query(query, values);
  return res.rows[0];
};

const getAllFriendship = async (usuario_id) => {
  const query = `
    SELECT * 
    FROM amigos
    WHERE usuario1_id = $1 OR usuario2_id = $1;
  `;
  const values = [usuario_id];
  const res = await pool.query(query, values);
  return res.rows;
};

const eliminarAmigoModel = async (usuario1_id, usuario2_id) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Borrar mensajes de los chats entre estos dos usuarios
    await client.query(`
      DELETE FROM mensajes
      WHERE chat_id IN (
        SELECT id FROM chats
        WHERE (usuario1_id = $1 AND usuario2_id = $2)
           OR (usuario1_id = $2 AND usuario2_id = $1)
      )
    `, [usuario1_id, usuario2_id]);

    // 2. Borrar los chats
    await client.query(`
      DELETE FROM chats
      WHERE (usuario1_id = $1 AND usuario2_id = $2)
         OR (usuario1_id = $2 AND usuario2_id = $1)
    `, [usuario1_id, usuario2_id]);

    // 3. Borrar la relación de amigos
    await client.query(`
      DELETE FROM amigos
      WHERE (usuario1_id = $1 AND usuario2_id = $2)
         OR (usuario1_id = $2 AND usuario2_id = $1)
    `, [usuario1_id, usuario2_id]);

    await client.query('COMMIT');
    return true;
  } catch (error) {
    await client.query('ROLLBACK');
    console.error("Error eliminando amistad:", error);
    return false;
  } finally {
    client.release();
  }
};




module.exports = { createFriendship, getAllFriendship, eliminarAmigoModel };