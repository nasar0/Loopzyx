const { createUser, getUserByEmail, validUser, searchUser, getAllUsers,verificarCodigo,getUsersZonaHoraria, setUserZonaHoraria,findUserById,setUserTutorial,getUserTutorial, getCodeByEmail } = require('../models/usuario');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// const nodemailer = require("nodemailer");

// // Configuración del transporter
// const transporter = nodemailer.createTransport({
//   host: "smtp.gmail.com",
//   port: 587,
//   secure: false, // true solo si usas puerto 465
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASSWORD,
//   },
// });

const register = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    // Validar campos
    if (!nombre || !email || !password) {
      return res.status(400).json({
        message: "Todos los campos son requeridos",
        received: { nombre: !!nombre, email: !!email, password: !!password },
      });
    }

    // Verificar si ya existe el usuario
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: "El usuario ya existe" });
    }

    // Crear usuario
    const user = await createUser({ nombre, email, password });

    // Enviar email
    // await transporter.sendMail({
    //   from: `"Loopzyx 👋" <${process.env.EMAIL_USER}>`,
    //   to: email,
    //   subject: "Verificación de cuenta",
    //   text: `Hola ${nombre}, tu código de verificación es: ${codigo_verificacion}`,
    //   html: `<h3>Hola ${nombre},</h3><p>Tu código de verificación es: <b>${codigo_verificacion}</b></p>`,
    // });

    res.status(201).json({
      message: "Usuario creado. Se ha enviado un email de verificación.",
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({
      message: "Error en el servidor",
      error: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await validUser(email, password);

    // Crear token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email }, 
      process.env.JWT_SECRET, 
      { expiresIn: '10h' }
    );
    user.password = undefined; // No enviar la contraseña en la respuesta
    res.status(200).json({ user, token });
  } catch (error) {
    console.error(error);
    res.status(401).json({ message: error.message });
  }
};
const searchUsers = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const users = await searchUser(searchTerm, req.user.id);
    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
};
const getallUsers = async (req, res) => {
  try {
    const users = await getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
};
const verificar = async (req, res) => {
  const { email, codigo } = req.body;
  const isValid = await verificarCodigo(email, codigo);
  if (isValid) {
    res.status(200).json({ message: 'Código de verificación válido' });
  } else {
    res.status(400).json({ message: 'Código de verificación inválido' });
  }
};

const updateUserZonaHoraria = async (req, res) => {
  try {
    const { id, zonaHoraria } = req.body;
    const user = await setUserZonaHoraria(id, zonaHoraria);
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
};

const sugerenciaUser = async (req, res) => {
  try {
    const { zonaHoraria } = req.body; 
    const id = req.user.id;

    const users = await getUsersZonaHoraria(zonaHoraria, id);

    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
};
const getUserId = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await findUserById(id);
    user.password = "";
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
};
const setTutorial = async (req, res) => {
  try {
    const userId = req.user.id; 
    const user = await setUserTutorial(userId);
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
};
const getTutorial = async (req, res) => {
  try {
    const userId = req.user.id; 
    const user = await getUserTutorial(userId);
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
};

const verCodigo = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    const code = await getCodeByEmail(email);
    if (!code) {
      return res.status(404).json({ message: 'No code found for this email' });
    }
    res.status(200).json({ code: code });
  } catch (error) {
    console.error('Error in verCodigo:', error);
    res.status(500).json({ message: 'Error retrieving verification code' });
  }
};

module.exports = { register, loginUser, searchUsers, getallUsers, verificar,updateUserZonaHoraria ,sugerenciaUser,getUserId,setTutorial,getTutorial, verCodigo };
