# Seguridad de Clínica SLQ v5

## Acceso local

La bóveda local conserva IndexedDB y el cifrado AES-GCM con clave aleatoria de 256 bits. El PIN protege esa clave mediante PBKDF2 SHA-256 con sal aleatoria y 600.000 iteraciones. Al abrir una bóveda v4 se retira la envoltura antigua de la frase. La clave de recuperación existente sigue vigente.

El PIN clínico permite abrir la bóveda y consultar la clave de recuperación. Quien copie la bóveda puede intentar adivinar el PIN sin pasar por la app. El retraso local de 1 a 512 segundos se puede eludir. Protege el equipo y guarda la clave de recuperación aparte.

WebAuthn solicita verificación del usuario al autenticador de plataforma. La extensión PRF genera el material para otra envoltura AES-GCM. El dispositivo determina el método de verificación. El navegador puede usar su propio código y no garantiza exclusivamente Face ID o Touch ID. Sin PRF sigue funcionando el PIN. Consulta la [documentación sobre extensiones de WebAuthn](https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API/WebAuthn_extensions).

Se bloquea al abrir, al tocar el candado y al pasar a segundo plano. No hay límite por inactividad con la app visible. La autorización de Google, el alta biométrica y la impresión necesitan una excepción temporal al ocultamiento. Cierra manualmente si dejas el dispositivo. La clave en pantalla se oculta a los 30 segundos. Una foto, captura o copia al portapapeles queda fuera del control de la aplicación.

## Roles y bitácora

El técnico recibe una proyección con nombre abreviado, categoría, semáforo, fase, porcentaje, días y retorno estimado. Se incluye un indicador de lesión abierta y totales de lesiones con baja por mes y categoría. La fecha de nacimiento y la posición quedan fuera de la copia técnica. Los botones de categoría son filtros y permiten cambiar a otras categorías. Su informe usa códigos temporales. Las vistas de perfil, tratamientos, diagnósticos, notas, pruebas y seguro quedan fuera de esa proyección. El cambio de modo exige la frase. El bloqueo vuelve al acceso clínico.

Cada dispositivo guarda esa vista cifrada con una clave independiente, protegida por el PIN técnico y también por la clave clínica para poder actualizarla. El PIN técnico solo descifra la copia reducida. Se regenera al guardar o sincronizar como kinesiólogo. Un ingreso técnico directo no descifra la ficha. Sus eventos locales se incorporan a la bitácora al siguiente ingreso clínico ordinario.

Esta separación depende del navegador y del código publicado. Un equipo comprometido, una sesión clínica abierta o quien conozca la clave de recuperación pueden exponer la información completa. No hay cuentas remotas ni revocación de copias ya guardadas. Para un dispositivo ajeno entrega únicamente el informe seudonimizado.

La bitácora se incluye en la copia cifrada y en los lotes de sincronización. Conserva rol, operación, hora local del dispositivo y valores previos de los cambios. Las anulaciones tienen estado y motivo. La emisión registra la petición de impresión. El sistema no informa si el usuario canceló o guardó un PDF. El actor identifica el rol de una instalación de titular único. No autentica la identidad de una persona concreta. La bitácora no es inmutable frente al titular de la clave.

## Drive y rotación

El único permiso solicitado sigue siendo drive.file. Se carga Google Identity Services para autorizar el acceso. Se conserva la CSP de v3. No se guardan tokens de acceso en la bóveda. Google puede exigir reconexión. El funcionamiento sin red incluye registro y composición local del documento de impresión.

La rotación crea una nueva clave y una nueva instantánea. Los clientes antiguos no pueden leer los cambios cifrados con la clave nueva. Esta operación no revoca permisos de Google, no borra datos ya descargados, no vuelve a cifrar respaldos históricos y no impide que un dispositivo desconectado abra su copia previa. Conserva la clave antigua para esos archivos. Evita cambios simultáneos durante la rotación. Si se corta la conexión durante la escritura, conserva ambas claves y las copias locales. Comprueba la última instantánea antes de volver a rotar.

La compactación toma una copia cifrada y verificada, limita identificadores de lotes y permite retirar cambios cubiertos. Las instantáneas, la lista de archivos cubiertos, las versiones y la bitácora pueden crecer. El mantenimiento conserva ocho respaldos semanales reconocidos en Drive. Un respaldo descargado manualmente queda bajo tu custodia. El almacenamiento persistente se solicita al navegador pero no garantiza la conservación ante limpieza o desinstalación.

Excel, CSV y los PDF guardados son archivos sin cifrado de la app. Los TXT de nómina pueden contener apellidos completos. Publica únicamente archivos del sitio. No subas datos clínicos, claves ni respaldos a GitHub. Usa un origen web dedicado, ya que páginas del mismo origen pueden acceder al almacenamiento. La v4 no incluye una auditoría independiente de seguridad.
