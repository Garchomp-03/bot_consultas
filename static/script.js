const form = document.getElementById("chatForm");
const input = document.getElementById("message");
const messages = document.getElementById("messages");
const button = form.querySelector("button");

function addMessage(text, type) {
	const item = document.createElement("div");
	item.className = "message " + type;
	item.textContent = text;
	messages.appendChild(item);
	messages.scrollTop = messages.scrollHeight;
}

form.addEventListener("submit", async (event) => {
	event.preventDefault();

	const message = input.value.trim();
	if (!message || button.disabled) return;

	addMessage(message, "user");
	input.value = "";
	button.disabled = true;

	try {
		const response = await fetch("/api/chat", {
			method: "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				message: message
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
		input.focus();
	}
});
