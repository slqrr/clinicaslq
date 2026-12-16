# Clínica SLQ v5 · Definiciones y métodos

## Qué se registra

El [consenso del COI de Bahr y colaboradores, 2020](https://doi.org/10.1136/bjsports-2019-101969) distingue lesiones, enfermedades y consecuencias sobre la participación. La [extensión para fútbol de Waldén y colaboradores, 2023](https://doi.org/10.1136/bjsports-2022-106405) adapta esas definiciones al fútbol. El año 2020 en su título se refiere al consenso de base.

- Una lesión corresponde a un daño físico asociado a la actividad deportiva. Una enfermedad se clasifica aparte. La clasificación la selecciona el profesional. Una lesión previa puede vincularse al registrar una recaída y la nueva cuenta como otro episodio.
- Una baja implica imposibilidad de participar plenamente en entrenamiento o partido. Una consulta sin impedimento puede registrarse con la opción No. Un episodio antiguo sin este indicador se interpreta como lesión con baja según el criterio histórico del club.
- En esta aplicación, el campo opcional Primer día de ausencia computable permite separar la fecha inicial del episodio de los días perdidos y alta el primer día de disponibilidad plena. Para vigilancia prospectiva, si el incidente ocurre el lunes y la ausencia computable empieza el martes, registra el martes como inicio de baja. En la v3 el inicio coincidía con la primera sesión. Esa convención histórica puede diferir del conteo del COI desde el día siguiente al incidente. La aplicación no infiere la fecha del incidente ni corrige retrospectivamente esos días. Si hay una sesión antes de la ausencia, conserva el inicio del episodio y completa el campo de ausencia por separado. Cuando se omite, se usa el inicio.
- Días de baja acumulados hasta el alta = alta menos primer día computable. Una baja abierta incluye hoy. El total del período se limita a los días que coinciden con el filtro. La fecha estimada no cierra la baja.
- Las categorías mínima (1–3), leve (4–7), moderada (8–28) y grave (más de 28) proceden del [consenso de Fuller y colaboradores, 2006](https://doi.org/10.1136/bjsm.2005.025270). Cero días queda separado. Waldén subdivide la categoría larga en 29–90, 91–180 y más de 180. Clínica SLQ agrupa esos tres intervalos. Es gravedad por ausencia observada, sin valor diagnóstico ni pronóstico individual.

## Resumen

- Jugadores y episodios atendidos cuentan personas y episodios distintos con sesión en el período. Atenciones cuenta sesiones. Cada jugador admite una sesión por fecha. La solicitud del seguro es otra unidad. Las visitas se atribuyen por su fecha y las cirugías por el tipo Cirugía.
- Lesiones nuevas, gravedad y recuperación usan lesiones con baja iniciadas en el filtro. Las enfermedades tienen un conteo separado. Las categorías se conservan por episodio. Las anulaciones excluyen el registro afectado. Anular el episodio excluye sus sesiones. El seguro se contabiliza por visita independiente y fecha, sin crear lesiones ni sesiones.
- Para la media y la mediana se usa la duración completa de las lesiones iniciadas en el período que ya tienen alta. Con cantidad par de altas, la mediana promedia los dos valores centrales. Se indica el número de bajas abiertas de esa cohorte porque aún se desconoce su duración. Los rankings de duración también exigen alta.
- Cobertura = jugadores con al menos una atención durante su pertenencia activa / jugadores vigentes en algún momento del período × 100. Sin fechas históricas en v3 se supone el estado conocido desde el comienzo del historial. Los cambios posteriores generan intervalos. Un filtro de nombre reduce la población visible.
- Temporada corresponde al año calendario. La diferencia absoluta es el valor actual menos el anterior. La variación relativa divide esa diferencia por el valor anterior y se expresa en porcentaje. Una base cero o ausente produce una raya. En cobertura, el cambio absoluto se interpreta en puntos porcentuales. La línea anual compara sesiones mensuales. Los porcentajes por tratamiento pueden sumar más de 100 %.

## Seguimiento y retorno

Las siete fases, el semáforo y la barra son reglas configurables del club. Los consensos epidemiológicos citados no validan un porcentaje de aptitud para jugar. El [consenso de Berna sobre retorno al deporte](https://doi.org/10.1136/bjsports-2016-096278) describe el retorno como un proceso continuo de decisión. El profesional determina si los criterios son adecuados para cada caso y decide el alta.

- Cada fase pesa 1/N. Su fracción es criterios marcados / criterios configurados. Todos son obligatorios. Una fase vacía vale cero hasta confirmar su cierre. Se suma el último estado registrado de cada fase y se divide por N. Se muestra el entero inferior. Un salto justificado no otorga puntos por criterios omitidos. Retroceder elimina el crédito de fases posteriores. Un aumento del dolor en el formulario pide reevaluar las marcas. No se aplica una penalización clínica arbitraria.
- Simetría = lado lesionado / lado sano × 100, con referencia positiva y unidades iguales. La interpretación cambia si un resultado menor es mejor, por ejemplo en pruebas por tiempo. RPE y dolor son registros de 0 a 10.
- Semáforo automático del club. Disponible al cerrar el episodio, limitado si se registra sin baja o en fase 5 en adelante mientras sigue abierto, baja en fases 1 a 4. El estado manual con motivo tiene prioridad hasta elegir Automático. Disponibilidad = disponibles / jugadores activos visibles antes de filtrar por semáforo. Se refiere al día de consulta, incluso en informes de otros períodos.


## Informe del director técnico

El total del período cuenta inicios de lesiones con baja, agrupados por la categoría del episodio y mes de inicio. La lista al corte muestra jugadores activos de la categoría actual con lesión abierta, incluso si se inició antes del período. Excluye enfermedades. La disponibilidad se calcula con la última vista local y admite el ajuste manual de estado. El porcentaje muestra los disponibles sobre el total de la categoría y la búsqueda, antes de aplicar el semáforo.
