import express, { Request, Response } from 'express';
import cors from 'cors';
import { supabase } from './database'
import { Usuario } from '../models/user'; 
const app = express();
const PORT = process.env.PORT || 5500;

app.use(cors());
app.use(express.json());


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