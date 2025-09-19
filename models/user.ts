export interface Usuario {
  id: number;
  nombre: string;
  sexo: 'masculino' | 'femenino';
  edad: number;
  contraseña?: string; 
}

