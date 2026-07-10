# Guion detallado para el video: Nmap desde cero hasta seguridad web

## Cómo utilizar este guion

Este documento está escrito para que puedas estudiarlo y después hablar de forma natural. No es necesario recitar cada palabra. Memoriza la lógica:

1. planteas una pregunta;
2. explicas con una analogía;
3. muestras la imagen correspondiente;
4. llevas la idea al laboratorio;
5. ejecutas el comando;
6. interpretas el resultado sin exagerar;
7. conectas el hallazgo con una decisión de seguridad.

Duración estimada: entre 15 y 25 minutos, según el tiempo dedicado a la demostración.

---

# Preparación previa a la grabación

Antes de grabar:

1. Reinicia o limpia terminales.
2. Comprueba Docker Desktop.
3. Comprueba Nmap:

```powershell
nmap --version
```

4. Abre el proyecto en VS Code.
5. Ten abiertas estas rutas:

```text
https://localhost:8443/api/health
https://localhost:8443/docs
https://localhost:8443/api/infrastructure/status
```

6. Ten preparadas dos terminales:
   - Terminal A: Docker y logs.
   - Terminal B: Nmap y `curl`.
7. No inicies el modo inseguro hasta llegar a la comparación.
8. Graba únicamente `localhost`.

---

# Apertura

## Lo que muestras

Título del video y, después, la imagen 1.

## Lo que dices

> En este video voy a explicar Nmap desde cero. Primero veremos qué son una dirección IP, un puerto y un servicio. Después ejecutaré Nmap contra un laboratorio que corre únicamente en mi computadora. Finalmente compararé una arquitectura web segura con otra deliberadamente más expuesta para entender cómo los puertos abiertos se relacionan con la superficie de ataque.

> Es importante aclarar que Nmap debe utilizarse solamente contra sistemas propios o sistemas para los que exista autorización. Toda la demostración de este video se realiza contra localhost.

Pausa breve.

> La pregunta principal será: ¿qué puede observar una persona desde fuera del sistema y qué servicios deberían permanecer internos?

---

# Imagen 1. ¿Qué es Nmap?

## Lo que muestras

La primera imagen: inspector, edificio, puertos 22, 80, 443 y 3306.

## Lo que dices

> Para entender Nmap, imaginemos un servidor como un edificio. La dirección IP es la dirección del edificio. Los puertos son puertas numeradas. Y detrás de cada puerta puede existir un servicio.

> Por ejemplo, detrás del puerto 80 suele existir un servicio HTTP. Detrás del 443 suele existir HTTPS. El puerto 22 suele asociarse con SSH y el 5432 con PostgreSQL.

> Nmap funciona como un inspector. Envía pruebas hacia esas puertas y analiza las respuestas. De esta forma puede decirnos qué puertos parecen abiertos, cuáles están cerrados y cuáles están siendo filtrados.

> La analogía es útil, pero un puerto no es una puerta física. En realidad es un número lógico que ayuda al sistema operativo a entregar una conexión al proceso correcto.

Frase de transición:

> Para comprenderlo mejor, sigamos el recorrido desde Internet hasta un servicio.

---

# Imagen 2. De IP a servicio

## Lo que muestras

La imagen con la secuencia Internet → IP → servidor → puertos → servicios.

## Lo que dices

> Cuando escribimos una dirección en el navegador, la solicitud viaja hacia un servidor. La IP identifica a qué equipo queremos llegar. Una vez que la información llega a ese equipo, el puerto permite entregarla al servicio adecuado.

> La IP responde a la pregunta “¿en qué equipo?”. El puerto responde “¿a qué aplicación dentro de ese equipo?”.

> Si escribo `http://192.168.1.10:80`, estoy indicando una IP y un puerto. El servidor recibe la solicitud en el puerto 80 y el servicio HTTP puede responder con una página web.

> En nuestro laboratorio usaré `localhost`, que representa esta misma computadora. Así no escanearemos ningún sistema externo.

Transición:

> Pero un puerto no siempre responde de la misma manera. Nmap clasifica lo que observa mediante estados.

---

# Imagen 3. Estados de un puerto

## Lo que muestras

La imagen `OPEN`, `CLOSED` y `FILTERED`.

## Lo que dices

> Los tres estados principales que vamos a usar son abierto, cerrado y filtrado.

> Abierto, o `open`, significa que una aplicación está aceptando conexiones en ese puerto. No significa automáticamente que exista una vulnerabilidad. Por ejemplo, el puerto HTTPS de una página pública debe aceptar conexiones.

> Cerrado, o `closed`, significa que el equipo responde, pero no existe un servicio escuchando en ese puerto.

> Filtrado, o `filtered`, significa que Nmap no logra determinar si está abierto o cerrado porque un firewall u otro filtro evita que las pruebas o respuestas lleguen correctamente.

> La diferencia importante es que un puerto cerrado sí nos dio una respuesta clara. Uno filtrado no nos permitió saber qué existe detrás.

> Además, el estado depende de desde dónde escaneamos. Un puerto puede estar abierto desde una red interna y filtrado desde Internet.

Transición:

> Veamos ahora cómo se presenta esta información en la terminal.

---

# Imagen 4. Ejemplo de resultado

## Lo que muestras

La terminal ilustrada con las columnas `PORT`, `STATE`, `SERVICE` y `VERSION`.

## Lo que dices

> Un resultado de Nmap se organiza en columnas. `PORT` muestra el número y el protocolo. `STATE` muestra cómo Nmap clasificó el puerto. `SERVICE` indica qué servicio parece responder. Y cuando usamos detección de versiones, puede aparecer `VERSION`.

> Si vemos `22/tcp open ssh`, podemos afirmar que el puerto TCP 22 acepta conexiones y parece ejecutar SSH.

> Si vemos `3306/tcp closed mysql`, no debemos decir que MySQL fue vulnerado ni siquiera que MySQL está instalado. Solo sabemos que el puerto asociado normalmente con MySQL está cerrado.

> Si aparece una versión, también debemos considerarla una identificación que conviene validar. Nmap trabaja comparando respuestas con firmas conocidas.

Transición:

> Antes de usar comandos, voy a resumir los tres conceptos fundamentales.

---

# Imagen 5. IP, puerto y servicio

## Lo que muestras

La imagen con las tres columnas.

## Lo que dices

> Una IP identifica el dispositivo o interfaz de red. Un puerto identifica un punto lógico de comunicación dentro de ese dispositivo. Y un servicio es la aplicación que escucha en ese puerto.

> La combinación IP y puerto permite dirigir la conexión de forma precisa.

> Un detalle importante es que los servicios pueden utilizar puertos diferentes de los habituales. HTTP puede correr en 8080 y NestJS puede correr en 3000. Por esa razón, no basta con mirar el número: también utilizaremos `-sV` para pedir detección de servicios y versiones.

Transición:

> Con esta base, ya podemos entender los comandos sin memorizarlos a ciegas.

---

# Imagen 6. Comandos básicos

## Lo que muestras

La imagen de comandos.

## Lo que dices

> El comando más simple es `nmap` seguido del objetivo. Por ejemplo, `nmap localhost`. Esto analiza los puertos más comunes.

> Con `-p` puedo elegir puertos específicos. Para nuestro laboratorio utilizaré 8080, 8443, 3000, 5432, 6379 y 3306.

Muestra el comando en pantalla:

```powershell
nmap -p 8080,8443,3000,5432,6379,3306 localhost
```

> Con `-p-` Nmap analiza los puertos del 1 al 65535. Es más completo, pero también tarda más y no es necesario para esta demostración.

> Con `-sV` pedimos que intente reconocer el servicio y, cuando sea posible, la versión.

Muestra:

```powershell
nmap -sV -p 8080,8443,3000,5432,6379,3306 localhost
```

> También puedo guardar el resultado con `-oN` o generar varios formatos con `-oA`. Esto es útil para documentar una auditoría.

Transición:

> Ahora relacionemos estos puertos con una aplicación web real.

---

# Imagen 7. Arquitectura web moderna

## Lo que muestras

Usuario → Nginx → NestJS → PostgreSQL y Redis.

## Lo que dices

> Esta es la arquitectura del laboratorio. El navegador se conecta a Nginx. Nginx funciona como servidor web y proxy inverso. Después reenvía la solicitud a NestJS.

> NestJS contiene la API y la lógica de la aplicación. Cuando necesita datos persistentes, consulta PostgreSQL. Cuando necesita datos temporales o caché, puede utilizar Redis.

> Aquí cada componente tiene un puerto. Nginx utiliza 80 y 443 dentro de su contenedor. NestJS utiliza 3000. PostgreSQL utiliza 5432 y Redis 6379.

> La pregunta de seguridad es: ¿todos esos puertos necesitan publicarse directamente hacia el usuario? La respuesta habitual es no.

> El usuario necesita llegar a Nginx. Nginx necesita llegar a NestJS. NestJS necesita llegar a PostgreSQL y Redis. Pero el usuario no necesita conectarse directamente a la base de datos.

Transición:

> Esto nos lleva a la diferencia entre conectividad interna y exposición pública.

---

# Imagen 8. Arquitectura segura e insegura

## Lo que muestras

La comparación verde y roja.

## Lo que dices

> En la arquitectura segura, solo la puerta de entrada está publicada. Nginx recibe el tráfico y los demás servicios permanecen en una red interna.

> En la arquitectura insegura de demostración publicamos también NestJS, PostgreSQL y Redis. No hemos cambiado su función; solo hicimos que más puertos resulten accesibles desde el host.

> Esto aumenta la superficie de ataque. Hay más servicios que configurar, actualizar, monitorear y proteger.

> Un puerto abierto no es por sí mismo una vulnerabilidad, pero cada servicio expuesto es una nueva responsabilidad de seguridad.

Transición:

> Voy a demostrar esta diferencia ejecutando exactamente el mismo comando de Nmap en ambos modos.

---

# Demostración en vivo: modo seguro

## Paso 1. Iniciar

En Terminal A:

```powershell
.\scripts\start-secure.ps1
```

## Lo que dices mientras inicia

> Este script ejecuta Docker Compose en modo seguro. Nginx será el único servicio publicado. NestJS, PostgreSQL y Redis compartirán una red interna.

Cuando termine:

```powershell
docker compose ps
```

> Docker muestra que los contenedores están activos. Ahora comprobaré la API a través de Nginx.

## Paso 2. Health

En navegador o terminal:

```powershell
curl.exe -k https://localhost:8443/api/health
```

> La respuesta confirma que NestJS está activo. La opción `-k` se usa porque el laboratorio incluye un certificado autofirmado. En producción no se debe ignorar la validación de certificados.

## Paso 3. Swagger

Abre:

```text
https://localhost:8443/docs
```

> Aquí vemos las rutas de la API. Esto demuestra que detrás del puerto HTTPS existe una aplicación web real.

Prueba `/api/demo/ports` y `/api/health`.

## Paso 4. Estado interno

Abre:

```text
https://localhost:8443/api/infrastructure/status
```

> NestJS informa que puede comunicarse con PostgreSQL y Redis. Los servicios están funcionando dentro de la red privada.

## Paso 5. Escaneo seguro

En Terminal B:

```powershell
nmap -sV -p 8080,8443,3000,5432,6379,3306 localhost
```

## Lo que dices al interpretar

> Nmap observa abiertos 8080 y 8443, que corresponden a la entrada Nginx. En cambio, los puertos 3000, 5432 y 6379 no están publicados hacia el host.

> Esto no significa que NestJS, PostgreSQL y Redis estén apagados. El endpoint de infraestructura ya demostró que funcionan. Significa que desde este punto de observación no están accesibles directamente.

> El puerto 3306 aparece cerrado porque no existe MySQL en este laboratorio. Lo incluí para mostrar un ejemplo sencillo de puerto cerrado.

Haz una pausa para que el público vea el resultado.

---

# Demostración en vivo: modo inseguro didáctico

## Paso 1. Cambiar de modo

En Terminal A:

```powershell
.\scripts\start-insecure.ps1
```

## Lo que dices

> Ahora utilizaré un archivo adicional de Docker Compose que publica directamente los puertos de la API, PostgreSQL y Redis. Esta configuración es únicamente didáctica y local.

## Paso 2. Repetir exactamente el escaneo

```powershell
nmap -sV -p 8080,8443,3000,5432,6379,3306 localhost
```

## Interpretación

> El comando es el mismo. Lo que cambió fue la arquitectura.

> Ahora Nmap puede observar también el puerto 3000 de la API, 5432 de PostgreSQL y 6379 de Redis.

> La aplicación continúa funcionando, pero existen más caminos directos hacia componentes internos.

> Un análisis profesional no termina diciendo “hay un puerto abierto”. Debe preguntar si esa exposición es necesaria, quién necesita acceso, qué controles existen, si el software está actualizado y cómo se monitorea.

## Comparación verbal fuerte

> En modo seguro, el usuario toca una sola puerta de entrada y Nginx distribuye la solicitud internamente. En modo inseguro, varias oficinas internas tienen puertas directas hacia la calle.

---

# Imagen 9. De Nmap a seguridad web

## Lo que muestras

El flujo completo.

## Lo que dices

> Nmap es el primer paso de reconocimiento e inventario. Primero descubro puertos. Después intento identificar servicios y versiones. Luego entiendo la arquitectura y evalúo qué exposición es necesaria.

> A partir de ahí se toman decisiones: cerrar publicaciones innecesarias, crear reglas de firewall, utilizar redes privadas, actualizar servicios, configurar autenticación, limitar solicitudes y monitorear cambios.

> Pero Nmap no reemplaza una auditoría completa de la aplicación web. También debemos revisar validación, autenticación, autorización, sesiones, dependencias, lógica de negocio y manejo de datos.

> En este proyecto, por ejemplo, NestJS utiliza DTO y ValidationPipe para rechazar campos no permitidos, Helmet para cabeceras defensivas y Nginx como punto de entrada.

---

# Demostración adicional: validación web

## Petición válida

```powershell
curl.exe -k -X POST https://localhost:8443/api/demo/echo `
  -H "Content-Type: application/json" `
  -d '{"message":"Hola desde el video"}'
```

## Lo que dices

> La solicitud contiene exactamente el campo esperado y la API responde correctamente.

## Petición inválida

```powershell
curl.exe -k -X POST https://localhost:8443/api/demo/echo `
  -H "Content-Type: application/json" `
  -d '{"message":"Hola","admin":true}'
```

> Ahora agregué una propiedad no permitida. La API responde con error 400. Esto muestra que seguridad web no es solamente cerrar puertos; también debemos controlar los datos que entran.

---

# Cierre

## Lo que dices

> Podemos resumir todo con una idea. La IP identifica el edificio, el puerto identifica una puerta y el servicio es lo que funciona detrás. Nmap nos muestra el mapa de las puertas visibles desde un punto concreto.

> Una arquitectura segura no cierra absolutamente todo. Mantiene abiertas las entradas necesarias para prestar el servicio y protege o aísla los componentes internos.

> En nuestra comparación, Nginx permaneció público, mientras que NestJS, PostgreSQL y Redis se mantuvieron privados en el modo seguro. Al publicar esos puertos en el modo inseguro, Nmap mostró una superficie mayor.

> Por eso la pregunta correcta no es solamente “¿qué puertos están abiertos?”, sino “¿cuáles necesitan estar abiertos y qué controles protegen cada uno?”.

> Finalmente, detendré el laboratorio para no dejar servicios innecesarios activos.

Ejecuta:

```powershell
.\scripts\stop-lab.ps1
```

---

# Respuestas preparadas para preguntas

## “¿Nmap hackea el servidor?”

> No. Nmap es principalmente una herramienta de descubrimiento y escaneo. Envía pruebas y analiza respuestas. Puede formar parte de una evaluación de seguridad, pero encontrar un puerto no equivale a comprometerlo.

## “¿Por qué un puerto abierto aumenta el riesgo?”

> Porque representa un servicio alcanzable que debe estar correctamente configurado, actualizado, autenticado y monitoreado. El riesgo depende del servicio y de sus controles.

## “¿Por qué no cerramos 443?”

> Porque los usuarios necesitan conectarse al sitio. Seguridad significa permitir el servicio necesario con controles adecuados, no bloquear toda comunicación.

## “¿Por qué PostgreSQL funciona si Nmap lo muestra cerrado?”

> Porque Nmap escanea desde el host. PostgreSQL está disponible en la red interna de Docker para NestJS, pero no se publica hacia el host.

## “¿Qué hace `-sV`?”

> Envía pruebas adicionales para intentar identificar qué protocolo, producto y versión responde en un puerto.

## “¿Por qué aparece `http-alt` o un nombre extraño?”

> El nombre puede provenir de la asociación habitual del puerto o de la detección de firmas. Los servicios pueden correr en puertos no estándar, por lo que hay que interpretar el resultado completo.

## “¿Qué es un proxy inverso?”

> Es un servidor que recibe solicitudes de los usuarios y las reenvía hacia aplicaciones internas. En nuestro caso, Nginx recibe la solicitud y la envía a NestJS.

## “¿Qué diferencia hay entre firewall y puerto cerrado?”

> En un puerto cerrado, el host responde que no hay un servicio escuchando. Un firewall puede descartar o bloquear la prueba, haciendo que Nmap lo clasifique como filtrado.

## “¿Nmap analiza la lógica de la aplicación?”

> No mediante un escaneo básico de puertos. Para la lógica de la aplicación se requieren pruebas de autenticación, autorización, validación, sesiones, lógica de negocio y revisión de código.

---

# Técnica de estudio

Estudia el guion en tres capas:

## Capa 1: una frase por imagen

1. Nmap inspecciona puertas lógicas.
2. IP identifica el equipo; puerto identifica el servicio.
3. Open, closed y filtered describen respuestas observadas.
4. PORT, STATE, SERVICE y VERSION organizan el resultado.
5. No confundas IP, puerto y proceso.
6. `-p` elige puertos; `-sV` identifica servicios.
7. Nginx es la entrada; NestJS y datos permanecen detrás.
8. Menos servicios publicados significa menor superficie.
9. Descubrir, interpretar, corregir y volver a comprobar.

## Capa 2: explicación de un minuto por imagen

Practica cada sección sin leer. Después compara con el guion.

## Capa 3: demostración completa

Ensaya dos veces:

1. una vez siguiendo el guion;
2. otra vez resolviendo pequeños problemas simulados, como un puerto ocupado o un contenedor que tarda en iniciar.

## Regla de oro para no equivocarte

Nunca digas:

> Puerto abierto igual a vulnerabilidad.

Di:

> Puerto abierto igual a servicio accesible que debe justificarse y protegerse.
