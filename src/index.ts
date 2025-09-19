import express, { Request, Response } from 'express';
import cors from 'cors';
import { supabase } from './database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Usuario as User } from '../models/user';

const app = express();
const PORT = process.env.PORT || 5500;

const JWT_SECRET = process.env.JWT_SECRET as string;

app.use(cors());
app.use(express.json());

// Endpoint de prueba
app.get('/v1', (req: Request, res: Response) => {
  res.status(200).send('API de Gimnasio en funcionamiento.');
});

// Endpoint de registro
app.post('/v1/auth/register', async (req: Request, res: Response) => {
  const { nombre, sexo, edad, contraseña } = req.body;

  if (!nombre || !sexo || !edad || !contraseña) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  try {
    const { data: existingUser, error: findError } = await supabase
      .from('users')
      .select('id')
      .eq('nombre', nombre)
      .single();

    if (existingUser) {
      return res.status(409).json({ error: 'El nombre de usuario ya existe.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(contraseña, salt);

    const { data, error } = await supabase
      .from('users')
      .insert({ nombre, sexo, edad, contraseña: hashedPassword });

    if (error) {
      return res.status(500).json({ error: 'Error al registrar el usuario' });
    }

    res.status(201).json({ message: 'Usuario registrado con éxito' });

  } catch (err: any) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint de inicio de sesión
app.post('/v1/auth/login', async (req: Request, res: Response) => {
  const { nombre, contraseña } = req.body;

  if (!nombre || !contraseña) {
    return res.status(400).json({ error: 'Faltan credenciales obligatorias' });
  }

  try {
    const { data: user, error: findError } = await supabase
      .from('users')
      .select('*')
      .eq('nombre', nombre)
      .single();

    if (findError || !user) {
      return res.status(404).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const passwordMatch = await bcrypt.compare(contraseña, user.contraseña);

    if (!passwordMatch) {
      return res.status(404).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const token = jwt.sign(
      { userId: user.id, username: user.nombre },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({ token });

  } catch (err: any) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint para obtener todos los usuarios
app.get('/v1/users', async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('users')
    .select('*');

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.status(200).json(data);
});

app.listen(PORT, () => {
  console.log(`Servidor de la API en http://localhost:${PORT}`);
});