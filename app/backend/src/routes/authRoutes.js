const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware'); // necesitamos JWT

// usuarios
const { register, loginUser, searchUsers, getallUsers, verificar,updateUserZonaHoraria,sugerenciaUser,getUserId,setTutorial,getTutorial,verCodigo } = require('../controllers/authController');
router.post('/register', register);
router.post('/login', loginUser);
router.get('/search', authMiddleware, searchUsers);
router.post('/verify', verificar); // nueva ruta para verificar código
router.post('/set-zona-horaria', authMiddleware, updateUserZonaHoraria);
router.post('/sugerenciaUser', authMiddleware, sugerenciaUser);
router.patch('/tutorial', authMiddleware, setTutorial);
router.get('/tutorialUser', authMiddleware, getTutorial);
router.get('/user/:id', authMiddleware, getUserId);
router.post('/code', verCodigo);
// solicitudes 
const { sendRequest, listRequests, respondRequest} = require('../controllers/requestController');
router.post('/send', authMiddleware, sendRequest);
router.get('/list', authMiddleware, listRequests);
router.post('/respond', authMiddleware, respondRequest);

// amigos
const { listFriendships, eliminarAmigo } = require('../controllers/friendshipController');
router.get('/friends/list', authMiddleware, listFriendships);
router.post('/friends/delete', authMiddleware, eliminarAmigo);

// chats
const { listChats } = require('../controllers/chatsController');
router.get('/chats', authMiddleware, listChats);

// messages
const { sendMessage, listarMensajes, leerMensaje } = require('../controllers/mesajeController');
router.post('/message/send', authMiddleware, sendMessage);
router.get('/message/:chatId', authMiddleware, listarMensajes);
router.post('/message/read/:chatId', authMiddleware, leerMensaje);
module.exports = router;