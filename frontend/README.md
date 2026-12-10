# Frontend

Interfaz web de Proyecto Calzado, construida con React, Vite y React Router. Se conecta con la API del backend para autenticación, estilos, notas privadas y nóminas.

## Requisitos

- Node.js y npm.
- El backend en ejecución y conectado a MongoDB.

## Instalación

Desde esta carpeta:

```powershell
npm install
```

La aplicación usa `http://localhost:3000/api/v1` como URL predeterminada de la API. Para cambiarla, crea `Frontend/.env.local`:

```env
VITE_API_URL=http://localhost:3000/api/v1
```

Reinicia Vite después de cambiar variables de entorno.

## Desarrollo

```powershell
npm run dev
```

Vite escucha en la red local (`--host 0.0.0.0`). Para usar la aplicación desde un celular, configura `VITE_API_URL` con la IP local de la computadora, por ejemplo `http://192.168.1.50:3000/api/v1`. Configura también el origen permitido por CORS en el backend. El dispositivo debe poder acceder a ambos puertos a través de la red y del firewall.

Las imágenes de estilos se sirven desde el backend. Para que las imágenes de prueba sean accesibles desde otros dispositivos, configura `BACKEND_URL` en `Backend/.env` con la misma dirección de red y vuelve a sembrar los estilos desde la raíz con `npm --prefix Backend run seed:estilos`. Consulta [la guía del backend](../Backend/README.md).

## Comandos

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Genera la compilación de producción en `dist/` |
| `npm run preview` | Sirve localmente la compilación generada |
| `npm run lint` | Ejecuta ESLint |

## Secciones

- Inicio de sesión y registro.
- Catálogo y detalle de estilos, con notas privadas por usuario.
- Historial de nóminas con filtros, paginación y desglose.
- Registro y edición de tareas en nóminas abiertas.
- Administración de usuarios según el rol.
