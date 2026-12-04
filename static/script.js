const form = document.getElementById("chatForm");
const input = document.getElementById("message");
const messages = document.getElementById("messages");
const button = form.querySelector("button");
const newConversationButton = document.getElementById("newConversation");
const conversationStorageKey = "foundryConversationId";

function addMessage(text, type) {
	const item = document.createElement("div");
	item.className = "message " + type;
	item.textContent = text;
	messages.appendChild(item);
	messages.scrollTop = messages.scrollHeight;
}

newConversationButton.addEventListener("click", () => {
	const previousConversationId = sessionStorage.getItem(conversationStorageKey);
	if (!previousConversationId) {
		messages.replaceChildren();
		addMessage("Conversación nueva. ¿En qué puedo ayudarte?", "bot");
		input.focus();
		return;
	}

	newConversationButton.disabled = true;
	button.disabled = true;
	input.disabled = true;
	fetch("/api/conversation/new", {
		method: "POST",
		headers: {
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			conversation_id: previousConversationId
		})
	})
		.then(async (response) => {
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.error || "No se pudo crear una conversación nueva");
			}
			if (typeof data.conversation_id !== "string" || !data.conversation_id) {
				throw new Error("El servidor no devolvió el identificador de conversación");
			}

			sessionStorage.setItem(conversationStorageKey, data.conversation_id);
			messages.replaceChildren();
			addMessage("Conversación nueva. Tendré en cuenta el contexto anterior.", "bot");
		})
		.catch((error) => {
			addMessage(error.message, "bot");
		})
		.finally(() => {
			newConversationButton.disabled = false;
			button.disabled = false;
			input.disabled = false;
			input.focus();
		});
});

form.addEventListener("submit", async (event) => {
	event.preventDefault();

	const message = input.value.trim();
	if (!message || button.disabled) return;

	addMessage(message, "user");
	input.value = "";
	button.disabled = true;
	newConversationButton.disabled = true;

	try {
		const response = await fetch("/api/chat", {
			method: "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				message: message,
				conversation_id: sessionStorage.getItem(conversationStorageKey)
			})
		});

		const data = await response.json().catch(() => null);
		if (!response.ok) {
			addMessage(data?.error || "El asistente no está disponible por el momento.", "bot");
			return;
		}

		addMessage(data?.reply || "El asistente no devolvió una respuesta.", "bot");
	} catch {
		addMessage("No se pudo conectar con el asistente. Intenta de nuevo en unos momentos.", "bot");
	} finally {
		button.disabled = false;
		newConversationButton.disabled = false;
		input.focus();
	}
});
