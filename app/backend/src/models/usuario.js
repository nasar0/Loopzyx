const pool = require('../config/db');
const bcrypt = require('bcrypt');

const saltRounds = 10;

const createUser = async ({ nombre, email, password }) => {
  // Generar código
  const codigo_verificacion = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  const query = 'INSERT INTO usuarios (nombre, email, password, created_at, codigo_verificacion) VALUES ($1, $2, $3, NOW(), $4) RETURNING *';
  const values = [nombre, email, hashedPassword, codigo_verificacion];
  const res = await pool.query(query, values);
  return res.rows[0];
};

const verificarCodigo = async (email, codigo) => {
  const res = await pool.query('SELECT count(*) FROM usuarios WHERE email = $1 AND codigo_verificacion = $2', [email, codigo]);
  if (res.rows[0].count > 0) {
    const res2 = await pool.query('UPDATE usuarios SET codigo_verificacion = NULL WHERE email = $1 RETURNING *', [email]);
    return res2.rows[0] ? true : false;
  }
  return false;
};

const getUserByEmail = async (email) => {
  const res = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
  return res.rows[0];
};


const validUser = async (email, password) => {
  const user = await getUserByEmail(email);
  if (!user) throw new Error('Usuario no encontrado');

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) throw new Error('Contraseña incorrecta');

  return user;
};

const findUserById = async (id) => {
  const res = await pool.query('SELECT * FROM usuarios WHERE id = $1', [id]);
  return res.rows[0];
};

const searchUser = async (searchTerm, userId) => {
  const query = `
    SELECT 
        u.id, 
        u.nombre
    FROM usuarios u
    LEFT JOIN amigos a 
        ON ( (a.usuario1_id = u.id AND a.usuario2_id = $2) 
          OR (a.usuario2_id = u.id AND a.usuario1_id = $2) )
    LEFT JOIN solicitudes s
        ON s.usuario_solicita = $2 AND s.usuario_recibe = u.id
          AND s.aceptada = false 
    WHERE (u.nombre ILIKE $1 OR u.email ILIKE $1)
      AND u.id <> $2            
      AND a.id IS NULL          
      AND s.id IS NULL           
    ORDER BY u.nombre ASC;
  `;

  const values = [`%${searchTerm}%`, userId];
  const res = await pool.query(query, values);
  return res.rows;
};
const getAllUsers = async () => {
  const res = await pool.query('SELECT * FROM usuarios');
  return res.rows;
};
const setUserZonaHoraria = async (id, zonaHoraria) => {
  const res = await pool.query('UPDATE usuarios SET zona_horaria = $2 WHERE id = $1 RETURNING *', [id, zonaHoraria]);
  return res.rows[0];
};
const getUsersZonaHoraria = async (zonaHoraria, id) => {
  const res = await pool.query(`
    SELECT u.id, u.nombre, u.email, u.zona_horaria
    FROM usuarios u
    WHERE u.zona_horaria = $1
      AND u.id <> $2
      -- Excluir amigos
      AND NOT EXISTS (
        SELECT 1 
        FROM amigos a
        WHERE (a.usuario1_id = $2 AND a.usuario2_id = u.id)
           OR (a.usuario2_id = $2 AND a.usuario1_id = u.id)
      )
      -- Excluir usuarios con solicitud pendiente enviada
      AND NOT EXISTS (
        SELECT 1
        FROM solicitudes s
        WHERE s.usuario_solicita = $2
          AND s.usuario_recibe = u.id
      )
    ORDER BY RANDOM() 
    LIMIT 5
  `, [zonaHoraria, id]);

  return res.rows;
};
const setUserTutorial = async (id) => {
  const res = await pool.query('UPDATE usuarios SET tutorial = $2 WHERE id = $1 RETURNING *', [id, true]);
  return res.rows[0];
};
const getUserTutorial = async (id) => {
  const res = await pool.query('SELECT tutorial FROM usuarios WHERE id = $1', [id]);
  return res.rows[0];
};

const getCodeByEmail = async (email) => {
  const res = await pool.query('SELECT codigo_verificacion FROM usuarios WHERE email = $1', [email]);
  return res.rows[0] ? res.rows[0].codigo_verificacion : null;
};
module.exports = { createUser, getUserByEmail, validUser, findUserById, searchUser, getAllUsers, verificarCodigo, getUsersZonaHoraria, setUserZonaHoraria, setUserTutorial, getUserTutorial, getCodeByEmail };
