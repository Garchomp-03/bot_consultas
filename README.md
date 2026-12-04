# Asistente Empresarial

Aplicación web en Flask para conversar con un agente empresarial configurado en Microsoft Foundry. El chat conserva el contexto entre mensajes y, al iniciar una conversación nueva, transfiere un resumen del hilo anterior.

## Requisitos

- Python instalado.
- Azure CLI instalado y autenticado con una cuenta que tenga acceso al proyecto y al agente de Foundry.
- Un proyecto de Microsoft Foundry con un agente configurado.

## Instalación

Desde la carpeta raíz del proyecto, abre PowerShell y ejecuta:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

## Configuración

1. Crea un archivo `.env` en la raíz del proyecto.
2. Añade el endpoint del proyecto y el nombre exacto del agente:

```dotenv
FOUNDRY_PROJECT_ENDPOINT=https://<recurso>.services.ai.azure.com/api/projects/<proyecto>
AGENT_1_NAME=<nombre-exacto-del-agente>
```

Reemplaza los valores de ejemplo por los datos de tu proyecto en Foundry. No compartas ni subas a Git el archivo `.env`.

Autentícate localmente con Azure CLI:

```powershell
az login
az account show
```

Comprueba que has iniciado sesión con la cuenta y suscripción que tienen acceso al proyecto y al agente.

## Ejecución

Con el entorno virtual activado y desde la raíz del proyecto:

```powershell
python app.py
```

Abre <http://127.0.0.1:5000> en el navegador.

## Contexto conversacional

### Continuar el hilo actual

Al enviar una pregunta, el frontend manda el mensaje y el identificador de conversación a `POST /api/chat`. Si todavía no hay identificador, el backend crea una conversación en Foundry. Después de cada respuesta, el frontend guarda el identificador en `sessionStorage` y lo reutiliza en el siguiente turno.

### Iniciar un hilo nuevo conservando contexto

El botón **Nueva conversación** llama a `POST /api/conversation/new` con el identificador actual. El backend pide al agente un resumen breve del hilo anterior, crea una conversación nueva en Foundry con ese resumen como contexto inicial y devuelve el nuevo identificador. La interfaz limpia los mensajes visibles y usa el nuevo hilo.

El identificador se guarda por pestaña en `sessionStorage`; al cerrar la pestaña se pierde esa referencia. La aplicación no incluye una lista para buscar o reabrir conversaciones anteriores. Para persistencia entre dispositivos o uso multiusuario, guarda la relación entre el usuario y el hilo en el backend o en una base de datos, con autenticación.

## Estructura

```text
bot_consultas/
├── app.py
├── requirements.txt
├── .env
└── static/
    ├── index.html
    ├── script.js
    └── style.css
```

## Solución de problemas

- **`ModuleNotFoundError`**: activa `.venv` e instala las dependencias con `python -m pip install -r requirements.txt`.
- **Error al consultar el agente**: verifica el endpoint, el nombre exacto del agente, la autenticación de Azure y los permisos de la cuenta.
- **Error al crear una conversación nueva**: comprueba que Foundry esté disponible y que el agente pueda generar una respuesta de resumen. La interfaz mostrará el error y conservará el identificador anterior.

## Documentación adicional

Consulta [la documentación técnica en PDF](./documentacion_contexto_conversacional.pdf) para ver el flujo conversacional, las pruebas sugeridas y la captura de evidencia.
