# Clínica SLQ v5 · Pruebas y límites

Se usaron exclusivamente identidades y atenciones ficticias. Entorno local de Windows con Node, Edge sin interfaz y un servidor de archivos limitado a localhost. Se simuló una ventana de 390 × 844. La prueba del navegador empleó Playwright como herramienta de desarrollo local, sin incluirlo en el sitio.

## Versión 5

- Alta de un jugador ficticio con nacimiento y posición, solicitud de urgencias sin episodio y comprobación de que no cambian las sesiones ni los episodios.
- Exportación e importación XLSX en memoria y aplicación de un lote con la solicitud independiente. Se conservaron el jugador y los campos nuevos.
- Eliminación de la única atención y restauración con verificación del episodio y del seguro. Eliminación y restauración de la solicitud sin afectar la sesión.
- Selector inicial del D.T. sin lista completa. Filtro Sub-11 y comparación de tarjetas visibles con las cifras de las cuatro opciones. El porcentaje abre los disponibles.
- Captura del informe técnico de lesiones por categoría. Se comprobó la presencia de códigos y ausencia de nombres de prueba, seguro, establecimiento, fecha de nacimiento, posición, diagnósticos de ejemplo y otra categoría.
- Se ejecutaron estas pruebas sin conexión en Edge después de preparar la caché. Se probó Drive con almacenamiento simulado.

## Regresión local

Se verificó la apertura desde v3 y la igualdad de las tablas originales tras descifrar el contenido migrado. Se probó también una bóveda de esquema 4 con la envoltura anterior de frase, se abrió solo con PIN y se comprobó su eliminación. Se comprobó la pantalla de perfiles y el acceso directo D.T. después de bloquear, sin red.

| Fase | Comprobación | Resultado |
|---|---|---|
| 1 | Rechazo de esquema incompleto, migración y retiro de las tasas | Correctos |
| 2 | Dos fases, dos criterios cumplidos en la primera, fase vacía confirmada y retroceso con un criterio | 50 %, 100 %, 25 %. Se rechazó el retroceso sin motivo |
| 3 | Plantel y resumen, episodio abierto en fase inicial, ajuste forzado | Baja automática y Limitado manual |
| 4 | Visitas desordenadas y apertura de la cronología | Urgencias primero. Se rechazó control inicial en prueba de validación |
| 5 | PIN anterior, PIN nuevo, consulta de clave, alta de PIN técnico y acceso a ambos perfiles | Sin diagnósticos ni datos de seguro de la muestra en la vista técnica |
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

Pruebas locales del proyecto en .build/check5.cjs, .build/checks5.cjs, .build/features5.cjs y .build/checkdrive5.mjs. Se excluyen del sitio público.
