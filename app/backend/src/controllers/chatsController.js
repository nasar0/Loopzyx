const { createChat, getMessagesByChatId } = require('../models/chats');

const initiateChat = async (req, res) => {
  try {
    // Handle both direct function call and HTTP request
    let userId, recipientId;
    
    if (req.body && req.body.userId) {
      // HTTP request
      ({ userId, recipientId } = req.body);
    } else if (typeof req === 'object' && 'usuario_solicita' in req) {
      // Direct function call from requestController
      userId = req.usuario_solicita;
      recipientId = req.usuario_recibe;
    } else {
      throw new Error('Invalid parameters');
    }
    
    if (userId === recipientId) {
      const error = { message: 'No puedes iniciar un chat contigo mismo' };
      if (res && res.status) {
        return res.status(400).json(error);
      }
      throw error;
    }
    
    const chat = await createChat(userId, recipientId);
    
    if (res && res.status) {
      return res.status(201).json(chat);
    }
    return chat;
  } catch (error) {
    console.error(error);
    if (res && res.status) {
      return res.status(500).json({ message: 'Error en el servidor', error: error.message });
    }
    throw error;
  }
}

const listChats = async (req, res) => {
  try {
    const userId = req.user.id; // asumimos que viene del JWT
    const chats = await getMessagesByChatId(userId);
    
    res.status(200).json(chats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al listar chats' });
  }
}

module.exports = { initiateChat, listChats };