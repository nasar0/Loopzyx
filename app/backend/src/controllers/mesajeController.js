const { createMessage, verMensajes, marcarComoLeido } = require('../models/mensaje');

const sendMessage = async (req, res) => {
  try {
    const { chatId, mensaje } = req.body;
    const usuarioEnvía = req.user.id; // asumimos que viene del JWT
    const message = await createMessage(chatId, usuarioEnvía, mensaje);
    res.status(201).json(message);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al enviar mensaje' });
  }
}
const listarMensajes = async (req, res) => {
  try {
    const { chatId } = req.params;
    const mensajes = await verMensajes(chatId);
    res.status(200).json(mensajes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al listar mensajes' });
  }
}
const leerMensaje = async (req, res) => {
  try {
    const { chatId } = req.params;
    const usuarioId = req.user.id;
    await marcarComoLeido(chatId, usuarioId);
    res.status(200).json({ message: 'Mensajes marcados como leídos' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al marcar mensajes como leídos' });
  }
}
module.exports = { sendMessage, listarMensajes, leerMensaje };