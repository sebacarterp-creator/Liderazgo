# Liderazgo

App (PWA) para inspecciones de **Gestión de Liderazgo – WSS**: conversatorio con el trabajador, checklist por lugar de trabajo, puntos de foto guiados con foto de referencia, hallazgos y acciones correctivas, y generación de la PPT del informe.

- Usuarios: los mismos de la app de EPP (administrador y coordinadores).
- Datos: Supabase (proyecto EPP WSS), tablas `gl_*` y bucket privado `liderazgo`.
- Las fotos de inspecciones con más de 90 días y PPT ya descargada se borran automáticamente.
