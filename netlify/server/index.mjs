import { AIProjectClient } from "@azure/ai-projects";
import { ClientSecretCredential } from "@azure/identity";

export const config = { path: "/api/chat" };

let foundry;

function getFoundry() {
  const {
    FOUNDRY_PROJECT_ENDPOINT: endpoint,
    FOUNDRY_AGENT_APPLICATION_NAME: applicationName,
    AZURE_TENANT_ID: tenantId,
    AZURE_CLIENT_ID: clientId,
    AZURE_CLIENT_SECRET: clientSecret,
  } = process.env;

  const name = applicationName?.trim();
  if (!endpoint || !name || !tenantId || !clientId || !clientSecret) {
    return null;
  }

  if (!foundry) {
    const projectEndpoint = endpoint.trim().replace(/\/+$/, "");
    const credential = new ClientSecretCredential(tenantId, clientId, clientSecret);
    const project = new AIProjectClient(projectEndpoint, credential);
    foundry = project.getOpenAIClient({
      baseURL: `${projectEndpoint}/applications/${encodeURIComponent(name)}/protocols/openai`,
      defaultQuery: { "api-version": "2025-11-15-preview" },
      maxRetries: 0,
    });
  }

  return foundry;
}

export default async function chat(request) {
  if (new URL(request.url).pathname !== "/api/chat") {
    return Response.json({ error: "Ruta no encontrada" }, { status: 404 });
  }

  if (request.method !== "POST") {
    return Response.json({ error: "Método no permitido" }, {
      status: 405,
      headers: { Allow: "POST" },
    });
  }

  const data = await request.json().catch(() => null);
  const message = typeof data?.message === "string" ? data.message.trim() : "";
  if (!message || message.length > 4000) {
    return Response.json({ error: "Escribe una consulta de hasta 4000 caracteres." }, { status: 400 });
  }

  if (!process.env.AZURE_CLIENT_SECRET || !process.env.FOUNDRY_AGENT_APPLICATION_NAME?.trim()) {
    return Response.json({
      reply: "Modo de demostración: el chat recibió tu consulta, pero aún no está conectado al agente y no puede responderla.",
    });
  }

  try {
    const client = getFoundry();
    if (!client) {
      console.error("Falta la configuración de Foundry");
      return Response.json({ error: "El asistente no está disponible por el momento." }, { status: 503 });
    }

    const response = await client.responses.create({ input: message }, {
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.output_text?.trim()) {
      return Response.json({ error: "El agente no devolvió una respuesta. Intenta reformular tu consulta." }, { status: 502 });
    }

    return Response.json({ reply: response.output_text });
  } catch (error) {
    console.error("Error al consultar Foundry", Number.isInteger(error.status) ? error.status : "sin código HTTP");
    return Response.json({ error: "No se pudo consultar al asistente. Intenta de nuevo en unos momentos." }, { status: 502 });
  }
}
