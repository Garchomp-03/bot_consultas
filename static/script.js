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
	if (!message) return;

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

		const data = await response.json();
		if (!response.ok) {
			throw new Error(data.error || "Error del servidor");
		}

		addMessage(data.reply, "bot");
	} catch (error) {
		addMessage(error.message, "bot");
	} finally {
		button.disabled = false;
		input.focus();
	}
});