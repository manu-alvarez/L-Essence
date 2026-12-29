# Despliegue Linux y continuidad de servicio

La versión de producción de L’Essence EAN utiliza el código de la revisión `0db56d561dfcd7b0f0dd3c054f89c28d0f0a262b`. Esta revisión mantiene el motor visual Three.js recuperado (SHA-256 `4e0716ce60f5cf646dc759006b6001db25d8ac4836dd6d272b6ea5a37cb8b3dd`) y sus mejoras de catálogo verificable. Los commits exclusivamente documentales posteriores no requieren volver a desplegar esta release.

## Release reproducible

- Linux x86_64, Node 22.23.5 (distribución oficial comprobada contra su SHA-256), npm 10.9.9.
- Checkout limpio de la revisión y dependencias del archivo de bloqueo. `npm ci --ignore-scripts --no-audit --no-fund`, `npm test` y `npm run build` con `NEXT_PUBLIC_BASE_PATH=/perfume-ean` y `NEXT_TELEMETRY_DISABLED=1`.
- Ejecutar Next.js bajo un servicio systemd dedicado, usuario de sistema sin sesión interactiva ni privilegios. Escuchar solamente en loopback. Restringir escrituras al caché operativo; no incorporar bases o credenciales históricas. El servicio web público no necesita clave privada de IA ni datos personales de aplicación.
- El proxy HTTPS preserva el prefijo `/perfume-ean` sin eliminarlo. La dirección pública actual es [L’Essence](https://api.msbross.me/perfume-ean/). Es una aplicación con backend Next.js, no una exportación estática de GitHub Pages.

## Continuidad y reversión

La capa de entrada puede mantenerse separada del servidor que ejecuta Next.js. Un enlace privado y persistente entre ambos evita exponer el proceso de aplicación a Internet. El proxy selecciona primero la release Linux y conserva como respaldo la release anterior del mismo código. Esta política de fallback aplica a fallos de conexión, no a las respuestas funcionales de la aplicación (por ejemplo, un EAN incorrecto o un servicio histórico retirado).

Antes de la conmutación, conservar la copia de configuración previa, verificar que las rutas ajenas permanecen intactas y comprobar que los recursos de ambas releases coinciden. Validar sintaxis del proxy antes de recargarlo y confirmar que la respuesta pública entrega la build esperada. Si la comprobación falla, restaurar solamente el upstream de L’Essence y verificar la ruta pública. No retirar ni borrar el respaldo antes de aceptar la nueva release y sus datos.

## Evidencia de aceptación

Release Linux: instalación y build correctas; tres tests de catálogo superados. Smoke visual del flujo con fixtures locales, sin consultas reales de catálogo ni inferencia de IA: home Three.js, búsqueda y ficha con perfil oficial, favoritos, componente opcional de IA no invocado, móvil sin desbordamiento ni solapamiento. Recursos públicos de la build, fuentes y lector local ZXing HTTP 200; EAN inválido HTTP 400; enriquecimiento histórico retirado HTTP 503. Se verificó el respaldo en un proxy de prueba aislado con primario inexistente, sin provocar caída pública. No se afirma una prueba física de cámara/audio ni una consulta de IA real.

La aplicación mantiene los favoritos en el navegador; conservar el origen público evita perder ese almacenamiento al migrar el servidor de ejecución. No existe migración destructiva de datos en esta release.
