const { getAllFriendship, eliminarAmigoModel } = require('../models/amigos');
require('dotenv').config();

const listFriendships = async (req, res) => {
  try {
    const userId = req.user.id; // usuario logueado
    const friendships = await getAllFriendship(userId);
    res.status(200).json(friendships);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al listar amistades' });
  }
};
const eliminarAmigo = async (req, res) => {
  try {
    const usuario1_id = req.user.id;
    const { usuario2_id } = req.body;
    if (!usuario2_id) {
      return res.status(400).json({ message: 'Falta usuario2_id' });
    }
    const ok = await eliminarAmigoModel(usuario1_id, usuario2_id);
    if (ok) {
      return res.status(200).json({ success: true });
    } else {
      return res.status(500).json({ success: false, message: 'Error al eliminar amigo' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
};

module.exports = { listFriendships, eliminarAmigo };