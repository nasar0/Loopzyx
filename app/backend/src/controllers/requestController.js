const { createRequest, getAllRequests, updateRequest, deleteRequest } = require('../models/solicitud');
const { createFriendship } = require('../models/amigos');
const { initiateChat } = require('./chatsController');

require('dotenv').config();

const sendRequest = async (req, res) => {
  try {
    const { recipientId } = req.body;
    const userId = req.user.id; // asumimos que viene del JWT
    const request = await createRequest(userId, recipientId);
    res.status(201).json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al enviar solicitud' });
  }
};

const listRequests = async (req, res) => {
  try {
    const userId = req.user.id; // usuario logueado
    const requests = await getAllRequests(userId);
    res.status(200).json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al listar solicitudes' });
  }
};

const respondRequest = async (req, res) => {
  try {
    const { requestId, aceptada } = req.body;
    const updated = await updateRequest(requestId, aceptada);
    if (aceptada) {
      const friendship = await createFriendship(updated.usuario_solicita, updated.usuario_recibe);
      const chat = await initiateChat({
        usuario_solicita: updated.usuario_solicita,
        usuario_recibe: updated.usuario_recibe
      });
      await deleteRequest(requestId);
      return res.status(200).json({ updated, friendship, chat });
    }
    res.status(200).json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar solicitud' });
  }
};

module.exports = { sendRequest, listRequests, respondRequest };