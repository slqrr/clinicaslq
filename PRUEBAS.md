# Clínica SLQ v4 · Pruebas y límites

Se usaron exclusivamente identidades y atenciones ficticias. Entorno local de Windows con Node, Edge sin interfaz y un servidor de archivos limitado a localhost. Se simuló una ventana de 390 × 844. La prueba del navegador empleó Playwright como herramienta de desarrollo local, sin incluirlo en el sitio.

## Controles por fase

La secuencia acumulativa abrió la aplicación desde el navegador en cada fase. Se precargó la misma muestra v3 en IndexedDB con PIN anterior. En las primeras fases se comprobó la apertura y la equivalencia del objeto migrado. Al incorporar la envoltura de acceso v4 se repitió la secuencia y se descifró el registro guardado para comparar, campo por campo, jugadores, casos, sesiones, seguro y ajustes con los datos originales. Se corrigieron un conflicto de nombre, un salto de línea y la espera del formulario de migración detectados en las primeras ejecuciones.

| Fase | Comprobación | Resultado |
|---|---|---|
| 1 | Rechazo de esquema incompleto, migración y doce lesiones en diez horas-jugador | 1.200 por 1.000 h y datos conservados |
| 2 | Dos fases, dos criterios cumplidos en la primera, fase vacía confirmada y retroceso con un criterio | 50 %, 100 %, 25 %. Se rechazó el retroceso sin motivo |
| 3 | Plantel y resumen, episodio abierto en fase inicial, ajuste forzado | Baja automática y Limitado manual |
| 4 | Visitas desordenadas y apertura de la cronología | Urgencias primero. Se rechazó control inicial en prueba de validación |
| 5 | PIN anterior, PIN nuevo, frase, consulta de clave, cambio de rol y búsqueda de datos clínicos en la pantalla técnica | Acceso y retorno correctos. Los diagnósticos de muestra, exámenes y números de solicitud buscados no aparecieron |
| 6 | Sustitución del diálogo de impresión por una captura del contenido para resumen mensual y disponibilidad técnica | Apareció J-001. No aparecieron nombres de control, números de solicitud ni la nota clínica de ejemplo |
| 7 | Caché preparada, red desactivada y recarga completa, PIN de seis dígitos, pendientes, evaluación de partido e informes | Apertura y operaciones locales correctas |
| Adicional | Instalación nueva, confirmación de sufijo y bloqueo | Correctos |

## Drive simulado y cifrado

El doble local almacena JSON cifrado en memoria. Se comprobaron cifrado y lectura con la misma clave, rechazo con otra clave, ausencia del nombre de control en los archivos cifrados, fallo de subida y reintento, dos equipos con ediciones simultáneas y operaciones independientes, ausencia de duplicación en reintentos, verificación de archivos modificados y respaldo tras una semana.

Se probó una instantánea con descarte y una edición pendiente en el segundo dispositivo. Después de sincronizar, las copias coincidieron y se conservó la edición. Se rotó la clave, falló la lectura remota con la anterior y una instalación vacía recuperó los datos con la nueva. También se leyó el formato de diario generado por el sincronizador v3 y se comprobó la retención de ocho respaldos simulados. Las dos imágenes WebP sumaron 75.596 bytes.

## Pendiente en equipos reales

1. Probar con una copia ficticia en Safari de iPhone y Mac, incluida instalación, teclado, orientación, multitarea, botones táctiles, persistencia y actualización desde el icono instalado.
2. Comprobar el alta y uso de PRF, cancelación, PIN de respaldo y restablecimiento mediante clave. No se usó hardware Face ID ni Touch ID. Verificar también el ocultamiento de la clave a los 30 segundos.
3. Verificar con una cuenta y proyecto de prueba el consentimiento, vencimiento del acceso, cortes de red, sincronización entre instalaciones reales, restauración desde un respaldo v3 externo y rotación con revinculación. No se escribió ni se borró nada en el Drive del club.
4. Revisar los distintos informes en la vista previa A4, márgenes, saltos de página, guardado de PDF y que los textos de catálogos personalizados no contengan datos identificatorios. Se probó el contenido generado de dos modalidades, no una impresora física ni el PDF de Safari.
5. Comprobar la entrega de notificaciones con permisos del sistema y la alerta de pendientes tras 24 horas. La lista interna está disponible sin notificaciones. Sin servidor push, los avisos dependen de que la app pueda ejecutarse.
6. Completar una revisión manual de la temporada, nóminas grandes, todas las combinaciones clínicas, correcciones y restauraciones enlazadas. Revisar contraste y tamaño de los controles sobre el dispositivo de uso. Validar los criterios de cada protocolo con el equipo responsable.

Los scripts de prueba locales del proyecto son .build/phases.cjs, .build/phasechecks.cjs y .build/checkdrive.mjs. Se excluyen del directorio público. Estas comprobaciones no constituyen una auditoría externa de seguridad ni una validación clínica del protocolo.
