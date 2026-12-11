---
source:
  start:
    "96803086c22b0909"
  "#what-you-can-turn-off":
    "76b616b8e61f2914"
  "#approval-modes-and-automatic-review":
    "66c1a478bc69b9e8"
  "#the-reviewers-rules":
    "e5a1fb566fedc593"
  "#download-the-samples":
    "3771ed425fc37ffe"
  "#where-the-policy-lives":
    "02e77818291fbab3"
  "#on-a-mac":
    "268959eea5ce0034"
  "#on-windows":
    "cc08a05494671571"
  "#on-linux-or-as-a-file-on-any-computer":
    "80a77d1f8206a809"
  "#the-strictest-value-wins":
    "65aaced47c9ada57"
  "#serve-the-policy-from-your-own-address":
    "dfc2cc9c93ac7bb7"
  "#what-the-address-answers":
    "4d92d93e26ab946a"
  "#how-each-computer-reads-it":
    "191d5d4a4676b70b"
  "#what-people-see-on-a-managed-computer":
    "e10167e80535e900"
  "#what-the-switches-leave-out":
    "526cad75fc76f61d"
  "#infinitary-is-its-own-harness":
    "d9d106eb6360d399"
  "#carry-over-a-claude-code-or-codex-policy":
    "dd00fae4fb2db494"
  "#what-claude-code-and-antigravity-still-enforce":
    "69a757b7c5b15024"
title: Administrar Infinitary en tu organización
description: Para administradores. Desactiva el navegador de la tripulación, el acceso remoto, los Diagnósticos y los informes de uso propios de una persona, y limita cuánto hace la tripulación por su cuenta, en las computadoras que administras, con un perfil de Mac, una directiva de grupo de Windows o un archivo de directiva.
---

Esta página es para quien administra computadoras que ejecutan Infinitary.
Una directiva que estableces desactiva partes de Infinitary en una computadora que administras, y ni la persona que la usa ni los proyectos en los que trabaja pueden volver a activarlas.
Infinitary no necesita para esto ninguna cuenta ni ningún servidor nuestro: cada computadora lee la directiva de lugares en los que solo un administrador puede escribir.

## Lo que puedes desactivar {#what-you-can-turn-off}

Cada ajuste es un interruptor: `true` desactiva su parte, y `false`, o dejarlo fuera, no desactiva nada.

| Clave | Lo que `true` desactiva |
| --- | --- |
| `disableBrowser` | El navegador de la tripulación. Ninguna tarea abre una página web en un navegador propio, y una tarea no tiene la pestaña **Navegador**. Un navegador ya abierto se cierra. |
| `disableRemoteAccess` | Toda conexión desde o hacia otro dispositivo. Los teléfonos, las tabletas y las demás computadoras no pueden vincularse ni conectarse, y se detienen el Tailscale integrado, las conexiones por SSH, las copias del primer oficial guardadas en otra computadora y las notificaciones al teléfono. Solo la ventana y la línea de comandos de esta computadora llegan a su primer oficial. |
| `disableDiagnostics` | Los Diagnósticos. Infinitary no guarda ni envía Diagnósticos desde esta computadora ni desde los teléfonos vinculados a ella, y olvida su ID de instalación y los eventos que esperan para enviarse. |
| `disableUsageConnection` | Los informes de uso propios de la persona. No se puede agregar ni editar ninguna conexión de informes en Configuración, y una ya guardada no envía nada, mientras **Quitar** se sigue ofreciendo. Una configuración de informes de la empresa en los ajustes administrados de Claude Code no es esta conexión y sigue informando. |

Cada computadora lee su propia directiva.
Cuando una tarea se ejecuta en otra de las computadoras de la persona, sigue la más estricta de las directivas de las dos computadoras, así que una directiva en la computadora donde vive el primer oficial también rige el trabajo que envía a otro lugar.
Los Diagnósticos y la conexión de informes de uso solo envían desde la computadora donde vive el primer oficial, así que `disableDiagnostics` y `disableUsageConnection` se aplican ahí.

Una versión de Infinitary que no conoce una clave la muestra en Configuración y no desactiva nada por ella.

## Modos de aprobación y revisión automática {#approval-modes-and-automatic-review}

Cada persona elige **Acciones de la tripulación** en Configuración → **General**: cuánto hace su tripulación sin su sí.
`allowedApprovalModes` limita los modos que puede elegir, y `autoReview` le da al revisor automático las reglas de tu organización.

| Modo | En Configuración | Un comando, una petición web o una edición fuera de la copia del proyecto propia del tripulante |
| --- | --- | --- |
| `full` | **Acceso total** | Se ejecuta. |
| `auto` | **Revisión automática** | Se ejecuta cuando el revisor lo permite. |
| `ask` | **Preguntar antes** | Se ejecuta solo después del sí de la persona en una tarjeta que nombra exactamente esa acción, una sola vez. |

Leer archivos, y editar dentro de la copia del proyecto propia del tripulante, se ejecutan en todos los modos.
El modo rige para cada modelo que usa la tripulación, sea cual sea el proveedor que lo ejecuta.

Mientras ningún lugar establezca `allowedApprovalModes`, todos los modos están permitidos y **Acceso total** es el predeterminado.
En cuanto un lugar establece esa clave, un modo sigue permitido solo cuando cada lugar que la establece incluye ese modo.
Cuando no queda ninguno, o un lugar no se puede leer, solo se permite `ask`.
Un modo que la directiva no permite se muestra en Configuración pero no se puede elegir, y una tripulación cuya elección no está permitida trabaja en el modo permitido más cercano que sea más estricto.

### Las reglas del revisor {#the-reviewers-rules}

Con **Revisión automática**, un revisor comprueba cada una de esas acciones antes de que se ejecute.
Lee la acción, el objetivo de la tarea, las propias palabras de la persona, el trabajo reciente del tripulante y las reglas, y confía en los remotos propios del proyecto y en el host donde se aloja el proyecto.
Por su cuenta, detiene los datos de clientes o personales, los secretos o las credenciales que vayan a cualquier lugar en el que no confía, y un inicio de sesión, una contraseña, un código o un paso de autenticación multifactor que la persona no pidió.
Una acción detenida se ejecuta solo después del sí de la persona en una tarjeta.
Una revisión que falla, o que tarda más de 20 segundos, también detiene la acción.
El revisor es el modelo de decisión que la persona eligió en Configuración; cuando ninguno responde, cada acción revisada espera el sí de la persona.

`autoReview` agrega tus reglas, escritas en palabras sencillas, en las cuatro listas que usa el ajuste `autoMode` de Claude Code:

| Lista | Sus reglas |
| --- | --- |
| `environment` | Le cuentan al revisor sobre tu organización, como los repositorios, dominios y servicios en los que confía. |
| `allow` | Nombran acciones que el revisor deja ejecutar. |
| `soft_deny` | Nombran acciones que detiene a menos que una regla `allow` o las propias palabras de la persona las cubran; el sí de la persona todavía puede dejar ejecutar una. |
| `hard_deny` | Nombran acciones que siempre detiene; ningún sí deja ejecutar una. |

Las reglas de todos los lugares se unen.
Cada lista contiene como máximo 64 reglas, y todas las listas juntas como máximo 16.000 caracteres; por encima de eso, **Revisión automática** no está permitida, porque una regla nunca se recorta.

## Descargar los ejemplos {#download-the-samples}

Cada ejemplo pone los cuatro interruptores en `true`, permite solo **Revisión automática** y **Preguntar antes**, y da una regla de ejemplo en cada lista de revisión.
Elimina una clave, o pon un interruptor en `false`, para dejar esa parte activada, y reemplaza las reglas de ejemplo por las tuyas.

- [Perfil de configuración de Mac](/policy/infinitary.mobileconfig) (`infinitary.mobileconfig`)
- [Plantilla administrativa de Windows](/policy/Infinitary.admx) (`Infinitary.admx`) y [su archivo de idioma en inglés](/policy/en-US/Infinitary.adml) (`en-US/Infinitary.adml`)
- [Archivo de directiva](/policy/managed-policy.json) (`managed-policy.json`) y un [archivo de dirección de directiva](/policy/managed-policy.d/policy-address.json) para su carpeta `managed-policy.d`

## Dónde está la directiva {#where-the-policy-lives}

Infinitary lee cada lugar de los que siguen que contiene una directiva, en cada inicio y de nuevo en los 30 segundos siguientes a un cambio, sin reiniciar.
Nada en la carpeta personal de la persona ni en los datos propios de Infinitary se lee nunca como directiva.

| Computadora | Lugar | Quién lo escribe |
| --- | --- | --- |
| Mac | Un perfil de configuración con una carga de ajustes para `com.getinfinitary.infinitary`, que macOS guarda en `/Library/Managed Preferences` | Tu servicio de administración de dispositivos, o un administrador que instala el perfil |
| Windows | `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Infinitary` y `HKEY_CURRENT_USER\SOFTWARE\Policies\Infinitary` | La directiva de grupo, o cualquier herramienta de administración que importe plantillas administrativas o establezca valores del registro |
| Mac | `managed-policy.json` en `/Library/Application Support/Infinitary` | Un administrador |
| Windows | `managed-policy.json` en `C:\ProgramData\Infinitary` | Un administrador |
| Linux | `managed-policy.json` en `/etc/infinitary` | Un administrador |

Junto a `managed-policy.json`, también se lee cada archivo `.json` de una carpeta `managed-policy.d`, así que puedes agregar una directiva por partes.

### En una Mac {#on-a-mac}

Sube `infinitary.mobileconfig` a tu servicio de administración de dispositivos como perfil personalizado, y asígnalo a las Mac que administras.
La carga de ajustes del perfil tiene el tipo `com.getinfinitary.infinitary`, y sus claves son las de arriba: cada interruptor `<true/>` o `<false/>`, `allowedApprovalModes` un `<array>` de modos en `<string>`, y `autoReview` un `<dict>` cuyas claves son los nombres de las listas, cada una un `<array>` de reglas en `<string>`.
Para probarlo en una sola Mac, abre el archivo y luego apruébalo en Ajustes del Sistema → **General** → **Gestión de dispositivos** con la contraseña de un administrador.
Un perfil instalado para una cuenta se aplica solo a esa cuenta.

### En Windows {#on-windows}

Copia `Infinitary.admx` en `C:\Windows\PolicyDefinitions` e `Infinitary.adml` en `C:\Windows\PolicyDefinitions\en-US`, o en el almacén central de tu dominio.
Las directivas aparecen entonces en **Plantillas administrativas** → **Infinitary**, tanto en Configuración del equipo como en Configuración de usuario.
**Habilitada** escribe el valor `1`, que desactiva su parte, y **Deshabilitada** escribe `0`, que no desactiva nada.
**Limit the crew's approval modes** recibe los modos permitidos, uno por línea, y **Automatic review rules** recibe las reglas de cada lista, una por línea.
Sin las plantillas, establece tú mismo cada interruptor como un `REG_DWORD` de `1` bajo cualquiera de las dos claves de directiva, `allowedApprovalModes` como un `REG_MULTI_SZ` de modos, y `autoReview` como una subclave que contiene, por cada lista, un `REG_MULTI_SZ` de reglas con el nombre de la lista.

### En Linux, o como archivo en cualquier computadora {#on-linux-or-as-a-file-on-any-computer}

Pon `managed-policy.json` en la carpeta del sistema de la computadora, por ejemplo en Linux:

```sh
sudo mkdir -p /etc/infinitary
sudo install -m 644 managed-policy.json /etc/infinitary/managed-policy.json
```

El archivo es un objeto JSON con las claves de arriba: cada interruptor `true` o `false`, `allowedApprovalModes` un arreglo de modos, y `autoReview` un objeto con las cuatro listas, cada una un arreglo de reglas.
Deja que solo los administradores puedan escribir en la carpeta y sus archivos, porque cualquiera que pueda eliminar un archivo de directiva puede levantarla.
En Windows, crea tú mismo `C:\ProgramData\Infinitary` y da a los usuarios estándar solo acceso de lectura, ya que de lo contrario cualquier cuenta puede crear esa carpeta y ser dueña de lo que contiene.

## Gana el valor más estricto {#the-strictest-value-wins}

Cuando más de un lugar establece una clave, gana el valor más estricto: una parte está desactivada cuando cualquier lugar la desactiva.
Un lugar que pone una clave en `false` nunca vuelve a activar lo que otro lugar desactivó, así que la única forma de levantar un ajuste es eliminarlo de cada lugar que lo establece.
Para `allowedApprovalModes`, un modo sigue permitido solo cuando cada lugar que establece la clave lo incluye, y `autoReview` une las reglas de todos los lugares.

Un lugar que contiene una directiva pero no se puede leer entera, como un archivo que no es JSON válido o un valor del tipo equivocado, cuenta como si desactivara todas las partes y permite solo **Preguntar antes**.
Configuración lo nombra, para que veas qué lugar corregir.

## Servir la directiva desde tu propia dirección {#serve-the-policy-from-your-own-address}

En lugar de enviar un perfil o un archivo nuevo cada vez, puedes servir la directiva desde una dirección HTTPS propia, firmada con una clave que solo tú tienes.
Un lugar en la computadora nombra la dirección con tres claves:

| Clave | Contiene |
| --- | --- |
| `policyAddress` | La dirección, solo `https`, sin nombre de usuario ni contraseña. |
| `policyKeys` | De una a cuatro claves públicas Ed25519, en base64, que pueden firmar la directiva. |
| `policyRefreshMinutes` | Cada cuánto se vuelve a leer la dirección, de 15 a 1440 minutos; 60 si se deja fuera. |

Cada ejemplo las incluye: en el perfil de Mac, elimina las dos líneas del comentario que las rodea; en Windows, habilita **Read the policy from an address**; con archivos, agrega `policy-address.json` a `managed-policy.d`.
Reemplaza la dirección y la clave del ejemplo por las tuyas, ya que nadie tiene la mitad privada de la clave del ejemplo y su directiva nunca se aplica.

### Lo que responde la dirección {#what-the-address-answers}

La dirección responde un objeto JSON con dos valores en base64: `policy`, los bytes exactos de la directiva, y `signature`, la firma Ed25519 de esos bytes.
La directiva es un objeto JSON que contiene `serial`, un número entero que nunca baja, un momento `expires` opcional y cualquier clave de arriba:

```json
{ "serial": 1, "expires": "2027-06-30T00:00:00Z", "disableBrowser": true, "disableRemoteAccess": true }
```

Para crear una clave y firmar una directiva con OpenSSL 3:

```sh
openssl genpkey -algorithm ed25519 -out policy-signing.pem
# The value for policyKeys:
openssl pkey -in policy-signing.pem -pubout -outform DER | base64
# Sign policy.json exactly as served, and write the answer:
openssl pkeyutl -sign -inkey policy-signing.pem -rawin -in policy.json -out policy.sig
printf '{"policy":"%s","signature":"%s"}' "$(base64 < policy.json | tr -d '\n')" "$(base64 < policy.sig | tr -d '\n')" > answer.json
```

Sirve `answer.json` en la dirección, y mantén la clave de firma fuera de las computadoras que administras.
Fija una segunda clave para pasar a una nueva sin interrupción.

### Cómo la lee cada computadora {#how-each-computer-reads-it}

Cada computadora lee la dirección cuando Infinitary se inicia, y luego cada `policyRefreshMinutes`, sin nada en la petición que nombre a la computadora o a la persona.
Se conecta directamente, sin proxy, y no sigue redirecciones.
Aplica una copia solo cuando una clave fijada verifica su firma, su número de serie no es menor que el último aplicado y no ha caducado, y conserva la última copia válida, que sigue aplicándose mientras no se pueda llegar a la dirección, hasta su `expires`.
Antes de la primera copia válida, y cuando una respuesta está mal firmada, es más antigua o ha caducado, la dirección cuenta como no legible, lo que desactiva todas las partes.

Para implementarla por etapas, da a cada grupo de computadoras un perfil o un archivo que nombre su propia dirección.

## Lo que ven las personas en una computadora administrada {#what-people-see-on-a-managed-computer}

Configuración → **General** muestra **Establecido por tu organización**, solo en una computadora que administras, con una fila por cada clave que estableces y el lugar del que viene.
Nada ahí se puede cambiar en la app.
Un lugar que no se puede leer, y las claves o valores que esta versión no conoce, tienen cada uno una fila propia.

<img class="picture-dark" src="/pictures/organization-policy-dark.webp" alt="Configuración, General, con Establecido por tu organización entre Restablecer Infinitary y Compartir: Navegadores de tareas y Conexiones desde otros dispositivos indican Desactivado, desde el perfil de configuración." width="984" height="492" />
<img class="picture-light" src="/pictures/organization-policy-light.webp" alt="Configuración, General, con Establecido por tu organización entre Restablecer Infinitary y Compartir: Navegadores de tareas y Conexiones desde otros dispositivos indican Desactivado, desde el perfil de configuración." width="984" height="492" />

- Con el navegador de la tripulación desactivado, una tarea no tiene la pestaña **Navegador**, y a un tripulante que pide un navegador se le dice que tu organización lo desactivó.
  Los inicios de sesión en sitios web guardados de antes siguen en la lista de Configuración, con **Quitar** todavía disponible.
- Con el acceso remoto desactivado, Configuración → **Dispositivos** dice que tu organización lo desactivó, y no ofrece ninguna forma de vincular.
  Los dispositivos vinculados siguen en la lista, y se vuelven a conectar en cuanto se levanta la directiva, sin vincularse de nuevo.
  El iPhone o iPad de la persona muestra esta computadora como fuera de alcance.
- Con los Diagnósticos desactivados, su fila en Configuración → **General** indica **Desactivado**, con el lugar que lo establece, en lugar del interruptor.
- Con los informes de uso desactivados, su fila en Configuración → **Inteligencia** indica **Desactivado** de la misma forma, y solo ofrece **Quitar** para una conexión ya guardada.
- Con los modos de aprobación limitados, **Acciones de la tripulación** en Configuración → **General** ofrece todos los modos pero deja que la persona elija solo uno permitido, y dice en qué modo trabaja la tripulación cuando su elección no está permitida.
  **Establecido por tu organización** muestra los modos permitidos y cuántas reglas contiene cada lista de revisión.

Consulta [Configuración](/es/settings/#general) para el resto de General, y [Lo que sale de tu computadora](/es/what-leaves-your-computer/) para lo que envía cada parte.

## Lo que dejan fuera los interruptores {#what-the-switches-leave-out}

- La shell de un tripulante todavía puede ejecutar un comando que abra el navegador predeterminado de la persona, como `open` en una Mac o `xdg-open` en Linux.
- Las herramientas propias de Claude para obtener páginas y buscar en la web, y cualquier comando de red que ejecute la shell de un tripulante, siguen funcionando con el navegador de la tripulación desactivado.
- Los enlaces y los inicios de sesión que abre la persona se siguen abriendo en su navegador predeterminado.
- La app para iPhone y iPad no lee ninguna directiva propia: muestra una computadora con el acceso remoto desactivado como fuera de alcance, sin nombrar la directiva.
- Con el acceso remoto desactivado, la computadora sigue llegando a los proveedores de IA que usas y a los hosts donde se alojan los proyectos, y sigue buscando actualizaciones.

## Infinitary es su propio entorno de ejecución {#infinitary-is-its-own-harness}

Infinitary es el entorno de ejecución en el que trabajan su primer oficial y su tripulación.
Ejecuta modelos a través de otros programas —Pi dentro de Infinitary, y los programas Claude Code y Antigravity que la persona instaló—, pero no deja la tripulación en manos de la directiva propia de cada programa.
Estableces las reglas de la tripulación en un solo lugar, la directiva de esta página, y las mismas reglas rigen sea cual sea el modelo o el proveedor en el que se ejecute una tarea.

### Trasladar una directiva de Claude Code o Codex {#carry-over-a-claude-code-or-codex-policy}

Cada control de abajo equivale al ajuste de Claude Code o Codex que tiene al lado, así que una directiva existente se puede volver a escribir aquí.

- **Dónde estableces las reglas**
  - Infinitary: la directiva de esta página, como perfil de configuración de Mac, directiva de grupo de Windows, archivo de directiva o dirección de directiva.
  - Claude Code: los ajustes administrados, como `managed-settings.json`, un perfil de administración de dispositivos, el registro de Windows o ajustes administrados por servidor.
  - Codex: `requirements.toml` y la configuración administrada.
- **Cómo se combinan los lugares**
  - Infinitary: gana el valor más estricto de todos los lugares, y un lugar que no se puede leer cuenta como el más estricto.
  - Claude Code: el nivel administrado está por encima de cualquier otro nivel de ajustes.
  - Codex: los requisitos limitan lo que la configuración puede elegir.
- **Qué modos de aprobación se permiten**
  - Infinitary: `allowedApprovalModes`.
  - Claude Code: `permissions.disableBypassPermissionsMode` y `permissions.disableAutoMode`.
  - Codex: `allowed_approval_policies` y `allowed_approvals_reviewers`.
- **Cuándo pregunta la tripulación a una persona**
  - Infinitary: **Acciones de la tripulación**, con **Acceso total**, **Revisión automática** o **Preguntar antes**, una tarjeta para todo lo delicado o costoso, y el clic de una persona para cada fusión.
  - Claude Code: los modos de permisos (`defaultMode`) y las reglas `ask`.
  - Codex: `approval_policy`.
- **Las reglas del revisor automático**
  - Infinitary: `autoReview`.
  - Claude Code: `autoMode`, con las mismas cuatro listas.
  - Codex: `guardian_policy_config` de Auto-review.
- **Cada acción que realiza un tripulante**
  - Infinitary: una comprobación antes de cada acción en cada modelo, donde las lecturas y ediciones dentro de la copia del proyecto propia del tripulante se ejecutan y el modo de aprobación decide el resto.
  - Claude Code: los hooks `PreToolUse` y las reglas de permisos (`permissions.allow`, `ask` y `deny`).
  - Codex: la política de aprobación y el sandbox.
- **Qué puede tocar la tripulación**
  - Infinitary: cada tripulante trabaja en su propia copia del proyecto, e Infinitary no tiene un sandbox propio.
  - Claude Code: `sandbox` y las reglas de permisos.
  - Codex: `allowed_permission_profiles` o `allowed_sandbox_modes`.
- **A qué herramientas externas se llega**
  - Infinitary: las integraciones, cada acción permitida siempre, para una tarea, una vez, o preguntada cada vez.
  - Claude Code: `allowedMcpServers` y `deniedMcpServers`.
  - Codex: `mcp_servers`.
- **El navegador de la tripulación y las conexiones desde otros dispositivos**
  - Infinitary: `disableBrowser` y `disableRemoteAccess`.
  - Claude Code y Codex: sin equivalente.
- **Qué modelo se ejecuta**
  - Infinitary: las cuentas que conecta la persona, y los modelos que Infinitary elige entre ellas.
  - Claude Code: `model` y `availableModels`.
  - Codex: `model`.
- **Registros de uso para tu empresa**
  - Infinitary: una configuración de informes de Claude Code en los ajustes administrados sigue informando, y `disableUsageConnection` desactiva los informes propios de la persona.
  - Claude Code: las claves de informes de `env` y `otelHeadersHelper`.
  - Codex: `otel`.

Los requisitos de Codex no se leen: un modelo de Codex se ejecuta dentro de Infinitary, a través de Pi, donde la directiva de esta página es la única.
Vuelve a escribir aquí una directiva de Codex existente; hasta que lo hagas, un modelo de Codex sigue solo la directiva de esta página.

### Lo que Claude Code y Antigravity siguen aplicando {#what-claude-code-and-antigravity-still-enforce}

Dos de los programas a través de los que Infinitary ejecuta modelos son programas completos con una directiva de empresa propia, que aplican en cada sesión pida lo que pida Infinitary.
Un modelo en cualquiera de los dos responde a dos directivas, la de esta página y la de su programa; un modelo a través de Pi responde solo a la de esta página.

- **Claude Code** lee sus ajustes administrados en cada sesión: sus reglas `deny` y `ask`, su sandbox, sus listas de servidores MCP, las reglas `autoMode` de su modo automático y los modos de permisos que acepta.
  Infinitary le pide solo un modo que esos ajustes permitan: omitir permisos cuando se permite, si no el modo automático, si no el modo que pregunta antes, en el que cada acción, salvo una lectura o una edición dentro de la copia del proyecto propia del tripulante, espera el sí de la persona en una tarjeta.
  Una acción que Claude Code retiene para una persona se ejecuta solo después del sí de la persona en una tarjeta.
  Cuando tu directiva de Claude Code impone el modo automático, el propio revisor de Claude decide cada acción, con tus reglas `autoReview` pasadas como su ajuste `autoMode`, y no se consulta además al revisor de Infinitary, así que nunca se acumulan dos revisiones.
  Configuración → **General** nombra una directiva de Claude Code que desactiva la omisión de permisos, y dice en qué modo trabajan los tripulantes de Claude.
- **Antigravity** ejecuta su propio bucle de agente con la cuenta de Google de la persona y bajo las condiciones de Google.
  Le pregunta a Infinitary antes de cada acción, e Infinitary responde a cada una con la misma comprobación que a cualquier otro modelo, con su propio revisor en **Revisión automática**.
  Una acción que Antigravity rechaza por su cuenta sigue rechazada.

Infinitary nunca afloja la directiva de ninguno de los dos programas: no pasa ningún ajuste que la debilite, y nunca ejecuta una acción rechazada por otro camino.
