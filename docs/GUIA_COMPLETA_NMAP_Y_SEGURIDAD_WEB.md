# Guía completa: Nmap desde cero y aplicación en seguridad web

## Propósito de esta guía

Esta guía está diseñada para que puedas **comprender, demostrar y enseñar** Nmap sin limitarte a memorizar comandos. El objetivo es que puedas explicar cada resultado con tus propias palabras y relacionarlo con una arquitectura web real construida con:

- Nginx como servidor web y proxy inverso;
- NestJS como API;
- PostgreSQL como base de datos;
- Redis como caché o almacenamiento temporal;
- Docker Compose como forma de ejecutar y conectar los servicios;
- Nmap como herramienta para observar qué puertos y servicios resultan accesibles desde un punto de la red.

La idea central del laboratorio es comparar dos configuraciones:

1. **Modo seguro:** solo Nginx publica puertos hacia la computadora anfitriona. NestJS, PostgreSQL y Redis siguen comunicándose entre sí, pero dentro de una red privada de Docker.
2. **Modo inseguro didáctico:** además de Nginx, se publican NestJS, PostgreSQL y Redis. Esto aumenta la cantidad de servicios visibles para Nmap.

> El término “inseguro” en este proyecto significa “más expuesto de lo necesario”. No significa que el proyecto contenga código malicioso o exploits. Todo se ejecuta localmente y debe utilizarse únicamente en sistemas propios o autorizados.

---

# Parte I. El modelo mental que debes dominar

## 1. La analogía del edificio

Piensa en un servidor como un edificio:

- La **IP** es la dirección del edificio.
- Los **puertos** son puertas numeradas.
- Los **servicios** son las oficinas o actividades que existen detrás de las puertas.
- Un **firewall** funciona como seguridad del edificio: puede permitir, rechazar o ignorar intentos de acceso.
- **Nmap** es un inspector que pregunta cuáles puertas responden y, cuando es posible, qué servicio existe detrás de ellas.

La analogía sirve para empezar, pero debes conocer sus límites. Un puerto no es una puerta física. Es un número lógico utilizado por los protocolos de transporte, como TCP o UDP, para entregar datos al proceso correcto dentro de un dispositivo.

## 2. ¿Qué es una dirección IP?

Una dirección IP identifica una interfaz de red. Cuando una computadora necesita enviar información a otra, utiliza la IP para determinar el destino.

Ejemplos:

```text
127.0.0.1       → dirección de loopback, es decir, esta misma computadora
192.168.1.10    → ejemplo típico de una dirección IPv4 privada
2001:db8::10    → ejemplo documental de IPv6
```

En este laboratorio utilizaremos principalmente `localhost` y `127.0.0.1` porque el objetivo está en tu propia computadora.

### `localhost` no significa “Internet”

`localhost` es un nombre que normalmente se resuelve como `127.0.0.1` en IPv4 o `::1` en IPv6. El tráfico no sale hacia Internet. Esto convierte a `localhost` en un objetivo adecuado para una demostración segura.

## 3. ¿Qué es un puerto?

Un puerto es un número lógico. En TCP y UDP los números de puerto van de `0` a `65535`, aunque en las explicaciones introductorias suele hablarse de `1` a `65535` porque el puerto `0` tiene usos especiales y normalmente no representa un servicio convencional.

Ejemplos comunes:

| Puerto | Servicio habitual | Uso general |
|---:|---|---|
| 22 | SSH | Administración remota |
| 80 | HTTP | Sitio web sin cifrado o redirección |
| 443 | HTTPS | Sitio web cifrado con TLS |
| 3000 | Node.js/NestJS en muchos proyectos | API o servidor de desarrollo |
| 3306 | MySQL | Base de datos MySQL |
| 5432 | PostgreSQL | Base de datos PostgreSQL |
| 6379 | Redis | Caché o almacenamiento en memoria |

Una asociación “puerto → servicio” no es una ley absoluta. Un administrador puede ejecutar HTTP en el puerto 8000 o una aplicación NestJS en el 5000. Por eso Nmap puede usar detección de versiones con `-sV` en lugar de confiar únicamente en el número del puerto.

## 4. ¿Qué es un servicio?

Un servicio es un programa o proceso que espera solicitudes. Algunos ejemplos:

- Nginx espera solicitudes HTTP/HTTPS.
- NestJS recibe peticiones a una API.
- PostgreSQL recibe consultas mediante su protocolo de base de datos.
- Redis recibe comandos de almacenamiento y recuperación de datos.

Un puerto abierto normalmente significa que existe un proceso atendiendo conexiones en ese puerto desde el punto de vista desde el que se realiza el escaneo.

## 5. IP + puerto = destino más preciso

La IP señala el dispositivo y el puerto señala el servicio dentro del dispositivo.

```text
192.168.1.10:80
```

Se puede leer así:

> Comunícate con el dispositivo `192.168.1.10` y entrega la solicitud al proceso que escucha en el puerto `80`.

## 6. ¿Qué es TCP?

TCP es un protocolo orientado a conexión. Antes de intercambiar datos de aplicación, cliente y servidor realizan un proceso de establecimiento de conexión. De manera simplificada:

1. El cliente solicita iniciar una conexión.
2. El servidor responde si acepta.
3. El cliente confirma.

Nmap aprovecha el comportamiento de TCP para inferir el estado de los puertos. No necesitas explicar cada bandera TCP en una introducción básica, pero sí debes comprender que Nmap toma decisiones observando respuestas de red, no “viendo mágicamente” dentro del servidor.

---

# Parte II. ¿Qué es Nmap?

## 7. Definición comprensible

Nmap significa **Network Mapper**. Es una herramienta utilizada para descubrir hosts, puertos y servicios en una red. Su núcleo histórico es el escaneo de puertos, aunque actualmente incluye muchas funciones adicionales.

Un comando básico es:

```bash
nmap localhost
```

Por defecto, Nmap analiza los 1000 puertos más comunes del protocolo seleccionado para el objetivo.

## 8. Lo que Nmap sí puede decirte

Dependiendo del tipo de escaneo, permisos, red y respuestas recibidas, Nmap puede ayudarte a saber:

- si un host parece estar activo;
- qué puertos son accesibles;
- cómo clasifica el estado de esos puertos;
- qué servicio probablemente responde;
- qué producto o versión podría estar ejecutándose;
- cuánto tardó el escaneo;
- qué puertos no pudo clasificar con certeza debido a filtros.

## 9. Lo que Nmap no demuestra por sí solo

Nmap no demuestra automáticamente que:

- un servidor haya sido comprometido;
- un puerto abierto sea una vulnerabilidad;
- una versión identificada tenga obligatoriamente una falla explotable;
- una aplicación web sea segura en toda su lógica;
- la autenticación, autorización o validación del negocio sean correctas.

Nmap entrega evidencia para una investigación. La interpretación profesional consiste en preguntar:

- ¿Este servicio debería estar expuesto?
- ¿Se necesita para el negocio?
- ¿Está actualizado?
- ¿Está protegido por autenticación, firewall, VPN o restricciones de red?
- ¿Existe una alternativa de menor exposición?

---

# Parte III. Estados de los puertos

## 10. `open`

Nmap clasifica un puerto como `open` cuando una aplicación acepta conexiones TCP, datagramas UDP o asociaciones SCTP en ese puerto, según el tipo de escaneo.

Ejemplo:

```text
8443/tcp  open  https-alt
```

Interpretación correcta:

> Desde el lugar donde se ejecutó Nmap, el puerto 8443 acepta conexiones y parece ofrecer un servicio HTTPS alternativo.

Interpretación incorrecta:

> El servidor está hackeado.

Un puerto abierto puede ser completamente legítimo. El puerto 443 de un sitio web público debe estar abierto para que los usuarios puedan conectarse.

## 11. `closed`

Un puerto `closed` responde a las pruebas de Nmap, pero no existe una aplicación escuchando allí.

Ejemplo:

```text
3306/tcp  closed  mysql
```

Esto no confirma que MySQL esté instalado. Nmap muestra `mysql` porque el puerto 3306 se asocia habitualmente con ese servicio. La idea importante es que no hay un proceso aceptando conexiones en ese puerto desde ese punto de observación.

## 12. `filtered`

Un puerto `filtered` significa que Nmap no puede determinar si está abierto porque algún filtro impide que sus pruebas lleguen al puerto o que la respuesta regrese.

El filtro puede ser:

- un firewall del sistema operativo;
- un firewall de red;
- reglas en un router;
- una lista de control de acceso;
- otro mecanismo que descarte o bloquee paquetes.

Un puerto filtrado no es igual a un puerto cerrado:

- `closed`: el destino respondió y no existe un servicio escuchando.
- `filtered`: Nmap no recibió suficiente información para decidir.

## 13. El estado depende del punto de observación

El mismo puerto puede aparecer:

- abierto desde la red interna;
- filtrado desde Internet;
- cerrado desde otra interfaz;
- inaccesible debido a una VPN o una regla de firewall.

Por eso siempre debes documentar:

1. desde dónde se escaneó;
2. contra qué IP o nombre;
3. con qué opciones;
4. en qué fecha y hora;
5. con qué autorización.

---

# Parte IV. Comandos fundamentales

## 14. Escaneo básico

```bash
nmap localhost
```

Pregunta que responde:

> ¿Qué puertos comunes encuentra Nmap en esta computadora?

## 15. Puertos específicos

```bash
nmap -p 8080,8443,3000,5432,6379,3306 localhost
```

`-p` indica los puertos que deseas analizar.

Ventajas:

- la demostración es rápida;
- el resultado es fácil de leer;
- sabes exactamente qué componentes quieres comparar.

## 16. Rango de puertos

```bash
nmap -p 3000-9000 localhost
```

Analiza todos los puertos incluidos en ese rango.

## 17. Todos los puertos TCP

```bash
nmap -p- localhost
```

`-p-` representa del puerto 1 al 65535.

No debes usarlo innecesariamente durante el video porque tarda más y produce mucho ruido visual. Para una explicación didáctica, los puertos específicos son mejores.

## 18. Detección de servicios y versiones

```bash
nmap -sV -p 8080,8443,3000,5432,6379 localhost
```

`-sV` envía pruebas adicionales a los puertos encontrados para intentar identificar:

- protocolo;
- producto;
- versión;
- información adicional disponible.

La identificación puede ser aproximada. Nunca debes tratarla como una verdad absoluta sin validación adicional.

## 19. Guardar resultados

Salida normal:

```bash
nmap -sV -p 8080,8443,3000,5432,6379 localhost -oN resultado.txt
```

Todos los formatos principales:

```bash
nmap -sV -p 8080,8443,3000,5432,6379 localhost -oA resultados/escaneo-local
```

`-oA` genera archivos con formatos normal, XML y grepable. Para automatización moderna suele preferirse XML frente al formato grepable.

## 20. Por qué no usamos comandos agresivos en esta introducción

Esta guía se concentra en:

- descubrimiento local;
- puertos concretos;
- identificación básica de servicios;
- interpretación defensiva.

No necesitamos técnicas de evasión, explotación ni escaneos intrusivos para demostrar el objetivo educativo.

---

# Parte V. Cómo está construido el servidor NestJS

## 21. Estructura general

```text
src/
├── main.ts
├── app.module.ts
├── common/
│   └── middleware/
│       └── request-id.middleware.ts
└── modules/
    ├── health/
    ├── demo/
    └── infrastructure/
```

## 22. `main.ts`: punto de arranque

`main.ts` realiza las tareas globales:

1. crea la aplicación NestJS;
2. activa Helmet;
3. establece el prefijo global `/api`;
4. configura validación global;
5. configura CORS;
6. genera Swagger;
7. escucha en el puerto configurado.

Código conceptual:

```ts
const app = await NestFactory.create(AppModule);
app.use(helmet());
app.setGlobalPrefix('api');
app.useGlobalPipes(new ValidationPipe(...));
SwaggerModule.setup('docs', app, document);
await app.listen(3000, '0.0.0.0');
```

### ¿Por qué escuchar en `0.0.0.0`?

Dentro de un contenedor, escuchar únicamente en `127.0.0.1` impediría que otros contenedores se conecten. `0.0.0.0` indica que el proceso acepta conexiones en las interfaces disponibles del contenedor.

Esto no publica automáticamente el puerto en Internet. La publicación depende de Docker, el host, el firewall y la infraestructura externa.

## 23. `AppModule`: organización de la aplicación

NestJS organiza funcionalidades en módulos. `AppModule` importa:

- `ConfigModule`: variables de entorno;
- `HealthModule`: estado básico de la API;
- `DemoModule`: rutas didácticas;
- `InfrastructureModule`: verificación de PostgreSQL y Redis.

La analogía es una escuela:

- el módulo es un departamento;
- el controlador es la recepción que recibe solicitudes;
- el servicio es el equipo que realiza el trabajo;
- el DTO es el formulario que define qué datos son válidos.

## 24. Controladores

Un controlador define rutas HTTP.

Ejemplo conceptual:

```ts
@Get('health')
getHealth() {
  return { status: 'ok' };
}
```

Cuando llega una solicitud `GET`, NestJS ejecuta el método correspondiente.

## 25. Servicios

Un servicio contiene lógica reutilizable.

```ts
@Injectable()
export class DemoService {
  getPorts() {
    return [...];
  }
}
```

Separar controlador y servicio evita colocar toda la lógica en la capa HTTP.

## 26. DTO y validación

El endpoint:

```text
POST /api/demo/echo
```

espera:

```json
{
  "message": "Hola desde el laboratorio"
}
```

El DTO limita la longitud y exige una cadena. La configuración global utiliza:

- `whitelist: true`: admite solo propiedades declaradas;
- `forbidNonWhitelisted: true`: rechaza propiedades adicionales;
- `transform: true`: transforma valores cuando corresponde.

Ejemplo inválido:

```json
{
  "message": "Hola",
  "admin": true
}
```

La propiedad `admin` no forma parte del DTO, por lo que la solicitud es rechazada.

Esto demuestra una idea importante: la seguridad web no se limita a puertos. También incluye validación, autorización, manejo de datos y cabeceras.

## 27. Helmet

Helmet agrega cabeceras HTTP relacionadas con seguridad. Ayuda a reducir ciertos riesgos del navegador mediante políticas y cabeceras defensivas.

Puedes observarlas con:

```bash
curl -k -I https://localhost:8443/api/health
```

`-k` se usa únicamente porque el certificado del laboratorio es autofirmado.

## 28. Swagger

Swagger está disponible en:

```text
https://localhost:8443/docs
```

Sirve para:

- visualizar rutas;
- probar peticiones;
- enseñar métodos HTTP;
- observar cuerpos de solicitud y respuestas;
- relacionar la aplicación web con el servicio detectado por Nmap.

## 29. Middleware de identificador de solicitud

Cada petición recibe una cabecera `x-request-id`. El middleware registra:

- método HTTP;
- ruta;
- código de estado;
- duración;
- identificador.

Esto no cambia el resultado de Nmap, pero demuestra que detrás del puerto existe una aplicación con un ciclo de solicitud y respuesta.

---

# Parte VI. PostgreSQL y Redis

## 30. PostgreSQL

PostgreSQL es una base de datos relacional. En el laboratorio utiliza el puerto interno 5432.

En modo seguro:

- NestJS puede conectarse a `postgres:5432` dentro de Docker;
- el host no publica 5432;
- Nmap ejecutado contra `localhost` no debería verlo abierto.

En modo inseguro:

- Docker publica `5432:5432`;
- el host puede acceder al servicio;
- Nmap debería observar el puerto abierto.

La lección no es “PostgreSQL es inseguro”. La lección es:

> Una base de datos normalmente no necesita ser accesible por todos los usuarios de Internet. Debe limitarse a las aplicaciones y administradores autorizados.

## 31. Redis

Redis almacena datos en memoria y se utiliza frecuentemente para:

- caché;
- sesiones;
- colas;
- límites de tasa;
- datos temporales.

En modo seguro solo es accesible dentro de la red de Docker. En modo inseguro se publica el puerto 6379 para que puedas observar la diferencia con Nmap.

## 32. Endpoint de infraestructura

```text
GET /api/infrastructure/status
```

Este endpoint comprueba si NestJS puede comunicarse con PostgreSQL y Redis.

En modo seguro puede mostrar ambos como `up` aunque Nmap desde el host los muestre cerrados. Esto es una demostración excelente de la diferencia entre:

- **conectividad interna entre servicios**;
- **exposición externa hacia el host o Internet**.

---

# Parte VII. Nginx y proxy inverso

## 33. ¿Qué es Nginx en esta arquitectura?

Nginx es la puerta de entrada pública. Recibe las solicitudes del navegador y las reenvía a NestJS.

Flujo:

```text
Navegador → Nginx → NestJS → PostgreSQL/Redis
```

Respuesta:

```text
PostgreSQL/Redis → NestJS → Nginx → Navegador
```

## 34. ¿Por qué no publicar NestJS directamente?

Publicar una API directamente no siempre es incorrecto, pero un proxy inverso puede centralizar:

- TLS;
- redirecciones;
- límites de solicitudes;
- cabeceras;
- nombres de dominio;
- balanceo de carga;
- registro de acceso;
- enrutamiento hacia varias aplicaciones.

En este laboratorio, Nginx publica:

- `8080` del host hacia el puerto 80 del contenedor;
- `8443` del host hacia el puerto 443 del contenedor.

## 35. ¿Por qué usamos 8080 y 8443?

Los puertos 80 y 443 pueden estar ocupados o requerir permisos especiales. Los puertos 8080 y 8443 permiten una demostración más cómoda.

La relación es:

```text
localhost:8080 → contenedor Nginx:80
localhost:8443 → contenedor Nginx:443
```

Nmap ejecutado en el host observará 8080 y 8443, porque esos son los puertos publicados hacia el host.

## 36. HTTPS del laboratorio

Se incluye un certificado autofirmado para `localhost`. Su objetivo es demostrar:

- que un servicio puede escuchar con TLS;
- que Nginx puede terminar HTTPS;
- que Nmap puede identificar un servicio cifrado.

No debes reutilizar la clave privada ni el certificado en producción. En producción se utilizan certificados válidos, secretos protegidos y procesos apropiados de renovación.

---

# Parte VIII. Docker Compose y redes

## 37. Diferencia entre `expose` y `ports`

En términos prácticos para este laboratorio:

- `expose` documenta y hace disponible el puerto para comunicación entre contenedores de la red, pero no lo publica hacia el host.
- `ports` crea una publicación entre un puerto del host y un puerto del contenedor.

Ejemplo interno:

```yaml
expose:
  - "3000"
```

Ejemplo publicado:

```yaml
ports:
  - "3000:3000"
```

## 38. Red `internal`

La red interna contiene:

- NestJS;
- PostgreSQL;
- Redis;
- la interfaz interna de Nginx.

Nginx participa también en la red `edge` porque es la puerta de entrada.

## 39. Modo seguro

Se inicia con:

```bash
docker compose up -d --build
```

Puertos publicados al host:

- 8080;
- 8443.

Puertos internos no publicados:

- 3000;
- 5432;
- 6379.

## 40. Modo inseguro didáctico

Se inicia con:

```bash
docker compose -f compose.yaml -f compose.insecure.yaml up -d --build
```

El segundo archivo agrega publicaciones:

- 3000 → NestJS;
- 5432 → PostgreSQL;
- 6379 → Redis.

El código de las aplicaciones es el mismo. Lo que cambia es la superficie visible desde el host.

Esa comparación es el núcleo de la demostración.

---

# Parte IX. Instalación y ejecución paso a paso

## 41. Requisitos en Windows

Instala:

1. Docker Desktop.
2. Nmap para Windows, incluyendo Npcap cuando el instalador lo requiera.
3. PowerShell.
4. Opcionalmente Node.js 22 si deseas ejecutar NestJS fuera de Docker.

Comprueba:

```powershell
docker --version
docker compose version
nmap --version
node --version
```

## 42. Abrir el proyecto

```powershell
cd ruta\nmap-nest-lab
```

## 43. Iniciar modo seguro

```powershell
.\scripts\start-secure.ps1
```

Comprueba contenedores:

```powershell
docker compose ps
```

## 44. Probar la API

```powershell
curl.exe -k https://localhost:8443/api/health
```

También puedes abrir:

```text
https://localhost:8443/docs
```

## 45. Escanear modo seguro

```powershell
nmap -sV -p 8080,8443,3000,5432,6379,3306 localhost
```

Resultado esperado conceptualmente:

```text
8080/tcp open   http
8443/tcp open   https-alt
3000/tcp closed
5432/tcp closed
6379/tcp closed
3306/tcp closed
```

Los nombres exactos y las versiones pueden variar.

## 46. Demostrar que los servicios internos sí funcionan

Abre:

```text
https://localhost:8443/api/infrastructure/status
```

Podrás explicar:

> Nmap no ve PostgreSQL ni Redis desde el host, pero NestJS sí puede utilizarlos dentro de la red privada. No están apagados; están aislados.

## 47. Cambiar a modo inseguro

```powershell
.\scripts\start-insecure.ps1
```

## 48. Repetir el mismo escaneo

```powershell
.\scripts\scan-lab.ps1
```

Resultado conceptual:

```text
8080/tcp open  http
8443/tcp open  https-alt
3000/tcp open  ppp? / http-alt? / servicio detectado por pruebas
5432/tcp open  postgresql
6379/tcp open  redis
3306/tcp closed mysql
```

Nmap puede nombrar el puerto 3000 de diferentes formas si no identifica claramente NestJS. Con `-sV` debería reconocer que responde HTTP o Node/Nest en muchos casos, pero no debes prometer un texto exacto.

## 49. Guardar evidencia

```powershell
mkdir resultados
nmap -sV -p 8080,8443,3000,5432,6379,3306 localhost -oA resultados\modo-inseguro
```

## 50. Detener el laboratorio

```powershell
.\scripts\stop-lab.ps1
```

---

# Parte X. Cómo interpretar la comparación

## 51. Tabla de comparación

| Componente | Puerto del host en modo seguro | Puerto del host en modo inseguro | Función |
|---|---:|---:|---|
| Nginx HTTP | 8080 | 8080 | Entrada y redirección |
| Nginx HTTPS | 8443 | 8443 | Entrada cifrada |
| NestJS | No publicado | 3000 | API |
| PostgreSQL | No publicado | 5432 | Datos persistentes |
| Redis | No publicado | 6379 | Caché/datos temporales |
| MySQL | No existe | No existe | Se usa 3306 como ejemplo cerrado |

## 52. Superficie de ataque

La superficie de ataque es el conjunto de puntos mediante los cuales un sistema puede ser alcanzado o interactuado.

Más puertos abiertos no significa automáticamente que el sistema será comprometido. Sin embargo:

- hay más servicios que deben configurarse;
- hay más software que actualizar;
- hay más credenciales que proteger;
- hay más protocolos que monitorear;
- hay más posibilidades de error humano;
- existen más rutas posibles hacia datos internos.

## 53. Principio de mínima exposición

La regla práctica es:

> Publica únicamente los servicios que los usuarios externos necesitan; restringe el resto mediante redes privadas, firewall, VPN, autenticación y controles de acceso.

## 54. No confundas exposición con vulnerabilidad

Un hallazgo debe describirse con precisión.

Mala redacción:

> El puerto 5432 está abierto, por lo tanto PostgreSQL fue hackeado.

Buena redacción:

> El puerto TCP 5432 es accesible desde el punto de escaneo y Nmap identifica un servicio PostgreSQL. Se debe verificar si esta exposición es necesaria, qué controles de acceso existen y si el servicio está actualizado.

---

# Parte XI. Demostraciones dentro de la API

## 55. `GET /api/health`

Demuestra que NestJS está activo.

## 56. `GET /api/demo/ports`

Devuelve una lista educativa de puertos y exposición recomendada.

## 57. `POST /api/demo/echo`

Demuestra:

- método POST;
- cuerpo JSON;
- DTO;
- validación;
- respuesta HTTP.

Petición válida:

```bash
curl -k -X POST https://localhost:8443/api/demo/echo \
  -H "Content-Type: application/json" \
  -d '{"message":"Hola desde Nmap Nest Lab"}'
```

## 58. Petición inválida

```bash
curl -k -X POST https://localhost:8443/api/demo/echo \
  -H "Content-Type: application/json" \
  -d '{"message":"Hola","admin":true}'
```

La respuesta debe ser 400 porque `admin` no está permitido.

## 59. `GET /api/security/headers`

Explica qué cabeceras defensivas puedes buscar.

## 60. `GET /api/infrastructure/status`

Demuestra el estado interno de PostgreSQL y Redis.

---

# Parte XII. Problemas frecuentes

## 61. El comando `nmap` no existe

Comprueba que Nmap esté instalado y agregado al `PATH`.

```powershell
nmap --version
```

## 62. Docker Desktop no está iniciado

Abre Docker Desktop y espera a que el motor esté listo.

## 63. Un puerto está ocupado

Comprueba qué proceso usa el puerto:

```powershell
netstat -ano | findstr :8080
```

Puedes cambiar los puertos del host mediante variables:

```powershell
$env:HTTP_PORT=9080
$env:HTTPS_PORT=9443
docker compose up -d --build
```

Recuerda que el `nginx.conf` del laboratorio redirige por defecto hacia 8443. Para una demostración sin modificaciones, conserva los puertos predeterminados.

## 64. El navegador rechaza HTTPS

Es normal: el certificado es autofirmado. Para el laboratorio puedes aceptar la advertencia local. No debes enseñar a ignorar certificados en entornos reales.

## 65. Nmap muestra nombres diferentes

El nombre de servicio puede variar según:

- versión de Nmap;
- base de firmas;
- respuestas del servicio;
- sistema operativo;
- tipo de escaneo.

Concéntrate en:

- número de puerto;
- estado;
- protocolo;
- evidencia de versión cuando exista.

## 66. PostgreSQL o Redis aparecen `down` en el endpoint

Revisa:

```powershell
docker compose ps
docker compose logs postgres
docker compose logs redis
docker compose logs api
```

## 67. Nmap muestra 3000 cerrado en modo inseguro

Asegúrate de iniciar con ambos archivos:

```powershell
docker compose -f compose.yaml -f compose.insecure.yaml up -d --build
```

---

# Parte XIII. Preguntas que pueden hacerte

## 68. ¿Un puerto abierto siempre es malo?

No. Un servicio público necesita al menos un puerto accesible. El problema es exponer servicios innecesarios, mal configurados o desactualizados.

## 69. ¿Por qué el puerto 443 debe estar abierto?

Porque los usuarios necesitan conectarse al sitio mediante HTTPS. Si se bloquea completamente, el sitio no puede prestar el servicio.

## 70. ¿Por qué PostgreSQL no debería ser público?

Porque normalmente solo la aplicación y ciertos administradores necesitan conectarse. Mantenerlo privado reduce quién puede intentar autenticarse o aprovechar una configuración incorrecta.

## 71. ¿Qué diferencia hay entre `closed` y `filtered`?

- `closed`: el destino responde y no hay un servicio escuchando.
- `filtered`: Nmap no obtiene suficiente respuesta debido a un filtro.

## 72. ¿Nmap detecta vulnerabilidades web?

Nmap puede aportar información e incluye mecanismos de scripting, pero un escaneo básico de puertos no reemplaza una evaluación completa de seguridad web. La lógica de negocio, sesiones, autorización, inyección, configuración y dependencias requieren otras pruebas y revisión.

## 73. ¿Qué hace `-sV`?

Intenta identificar el protocolo, producto y versión del servicio mediante pruebas y comparación de respuestas.

## 74. ¿Por qué usar un proxy inverso?

Para centralizar la entrada, TLS, enrutamiento, cabeceras, límites y otros controles, además de evitar que cada servicio interno tenga que publicarse directamente.

## 75. ¿Cómo sabe Nmap que PostgreSQL está en 5432?

Puede usar la asociación común del puerto y, con `-sV`, enviar pruebas para reconocer respuestas. Como los servicios pueden usar puertos no estándar, la detección nunca debe basarse únicamente en el número.

## 76. ¿Qué significa que la API esté “privada”?

Que el puerto 3000 no se publica al host en modo seguro. Nginx puede alcanzarla mediante la red interna de Docker, pero un usuario del host no accede directamente a `localhost:3000`.

---

# Parte XIV. Prueba de comprensión con técnica Feynman

Explícale a una persona de 12 años el siguiente escenario:

```text
8080/tcp open
8443/tcp open
3000/tcp closed
5432/tcp closed
6379/tcp closed
```

Una explicación correcta sería:

> El edificio tiene dos puertas públicas para recibir visitantes web. Las oficinas internas de la API, la base de datos y la caché siguen funcionando, pero sus puertas no dan directamente a la calle. Los visitantes entran por Nginx y Nginx lleva la solicitud a las oficinas internas.

Ahora compara:

```text
8080/tcp open
8443/tcp open
3000/tcp open
5432/tcp open
6379/tcp open
```

Explicación:

> Además de la entrada principal, ahora las oficinas internas tienen puertas directas a la calle. Puede que sigan teniendo cerraduras, pero hay más lugares que proteger y más posibilidades de configuración incorrecta.

---

# Nota didáctica final

> Piensa en Nmap como un inspector que dibuja el mapa de las puertas visibles desde un lugar concreto. La IP identifica el edificio, el puerto identifica una puerta y el servicio es lo que trabaja detrás. La seguridad no consiste en cerrar todas las puertas, sino en dejar abiertas únicamente las necesarias, protegerlas bien y mantener las oficinas internas fuera del acceso público.

---

# Referencias oficiales consultadas

- Nmap Network Scanning, “Port Scanning Basics”: https://nmap.org/book/man-port-scanning-basics.html
- Nmap Network Scanning, “Port Specification and Scan Order”: https://nmap.org/book/man-port-specification.html
- Nmap Network Scanning, “Service and Version Detection”: https://nmap.org/book/man-version-detection.html
- Nmap Network Scanning, “Output”: https://nmap.org/book/man-output.html
- NestJS, “First steps”: https://docs.nestjs.com/first-steps
- NestJS, “Configuration”: https://docs.nestjs.com/techniques/configuration
- NestJS, “Validation”: https://docs.nestjs.com/techniques/validation
- NestJS, “OpenAPI”: https://docs.nestjs.com/openapi/introduction
- NestJS, “Helmet”: https://docs.nestjs.com/security/helmet
- Docker Docs, “Networking in Compose”: https://docs.docker.com/compose/how-tos/networking/
- Docker Docs, “Publishing and exposing ports”: https://docs.docker.com/get-started/docker-concepts/running-containers/publishing-ports/
