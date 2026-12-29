# L’Essence EAN · Maison d’Essence

Restauración del frontend original Next.js de septiembre de 2026 a partir del historial de desarrollo. Se mantiene la identidad visual, Three.js de 5.000 partículas, animaciones Framer Motion, cards y perfil sensorial, favoritos locales y ambiente de audio voluntario. Las mejoras actuales añaden catálogo real de perfumería, filtro de cosméticos, EAN-13, paginación, escáner local y perfiles respaldados por referencias oficiales; las notas desconocidas nunca se inventan. El asistente público opcional requiere consentimiento, estado activo y Turnstile; no usa claves personales ni se invoca automáticamente.

## Instalar y ejecutar

Node 22.23.5 (verificado). `package-lock.json` corresponde a este candidato; el lock histórico original no fue recuperado.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
```

Para montar en la ruta limpia `/perfume-ean`, conservar prefijo en el build y ejecución:

```sh
export NEXT_PUBLIC_BASE_PATH=/perfume-ean
export NEXT_TELEMETRY_DISABLED=1
npm run build
npm run start -- --hostname 127.0.0.1 --port 4000
```

El puerto debe estar libre en el servidor (ejemplo 4000). El mismo proyecto admite root en un hostname dedicado omitiendo `NEXT_PUBLIC_BASE_PATH`; requiere **rebuild** para que se reescriban enlaces y assets. Solo se admiten segmentos minúsculos/guiones sin slash final. No usar `strip_prefix`: Next necesita recibir el subpath completo. El proyecto necesita Node por las rutas dinámicas `/product/[ean]` y `/api/search`; GitHub Pages estáticas no son el runtime de esta versión. Los fuentes sí pueden residir en GitHub. Evitar duplicar productos o frontends en el catálogo.

### Proxy Caddy (integrar en el virtual host existente)

```caddyfile
# Dentro del bloque HTTPS que YA sirve msbross.me o el dominio canónico.
@lessence path /perfume-ean /perfume-ean/*
handle @lessence {
  reverse_proxy 127.0.0.1:4000
}
# Conservar el resto de rutas del sitio según su configuración existente.
```

No abrir el puerto Node a Internet. Usar el proceso gestionado existente (o systemd bajo usuario dedicado sin root), TLS en el proxy, y mantener la estática anterior como rollback hasta validar staging exacto. No hacer enrutamiento público ni migración de datos sin autorización. Si el proxy está en otra máquina, usar una conexión privada autorizada y preservación de path, no exponer directamente el listener.

### Verificación

- `npm run build` en root y `/perfume-ean`, sin ignorar errores TypeScript.
- `npm test` con respuestas fixture, sin llamadas de red reales.
- Smoke de producción en localhost: home y canvas Three.js, búsqueda real del flujo UI con fixture, navegación `/perfume-ean/product/[ean]`, favorito, notas oficiales, asistente opcional no invocado, móvil sin scroll horizontal. Fuentes, icono y ZXing accesibles bajo prefijo. La cámara física, audio físico y producción remota no se han probado.

## Datos y restauración

- Este candidato **no** importa la antigua SQLite, los archivos de catálogo histórico o las imágenes faltantes. No borrar esos materiales si aparecen. No hay migración destructiva ni escrituras a una base de terceros. Los favoritos permanecen en navegador (mismo origen); si se cambia dominio, las colecciones locales antiguas no migrarán automáticamente.
- No ejecutar o desplegar el código histórico de enriquecimiento ni los scripts privados: se conserva la fuente original saneada de forma independiente para recuperación, fuera del runtime. El candidato usa únicamente Open Beauty Facts para búsquedas reales y las referencias documentadas existentes para notas. `/api/enrich` devuelve 503 deliberadamente; el asistente opcional está en su propia superficie pública segura.
- La fuente recuperada del motor Three.js se mantiene byte por byte; SHA-256 `4e0716ce60f5cf646dc759006b6001db25d8ac4836dd6d272b6ea5a37cb8b3dd`. No se recuperaron los binarios JPEG históricos de ingredientes ni fuentes exactas; se conservan círculos visuales y tipografías OFL locales, no se simulan fotografías. Los registros de recuperación y el manifiesto SHA se conservan separadamente (no copiar credenciales ni datos personales a GitHub).

## Licencias

Fuentes Inter y Playfair Display: OFL incluidas. Bundle ZXing Browser: licencia incluida en `public/vendor`. No se agregaron nuevas pistas musicales ni servicios de pago.

Consulta también [despliegue Linux y continuidad de servicio](docs/deployment-linux.md).
