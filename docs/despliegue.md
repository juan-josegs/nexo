# Despliegue en producción · NEXO (Paso 28)

## Entorno publicado

- **Frontend (Vercel):** https://nexo-virid-two.vercel.app/
- **Root Directory:** `apps/web`
- **Variable de entorno:** `NEXT_PUBLIC_NEXO_API=https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`
- **Commit desplegado:** `218ae20`

## Comprobación automatizada

Ejecutado `comprobarPublicacion` desde `scripts/comprobarPublicacion.ts` contra `https://nexo-virid-two.vercel.app` y `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`:

```json
{ "lista": true, "frontend": 200, "api": 200 }
```
