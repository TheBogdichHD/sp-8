const connection = new signalR.HubConnectionBuilder()
    .withUrl("/chats")
    .configureLogging(signalR.LogLevel.Information)
    .build();

connection.on("ReceiveMessage", (username, avatarUrl, message) => {
    const isSent = username === window.currentUser.username;
    appendMessage(username, avatarUrl, message, isSent);
});

connection.on("UserTyping", (username) => {
    showTypingIndicator(username);
});

connection.onclose(async () => {
    document.getElementById("messageInput").disabled = true;
    document.getElementById("sendButton").disabled = true;
    await startConnection();
});

async function startConnection() {
    try {
        await connection.start();
        console.log("SignalR Connected.");
        enableUI();
    } catch (err) {
        console.log("Connection failed: ", err);
        setTimeout(startConnection, 5000);
    }
}

document.getElementById("messageInput").disabled = true;
document.getElementById("sendButton").disabled = true;

function enableUI() {
    document.getElementById("messageInput").disabled = false;
    document.getElementById("sendButton").disabled = false;
}

startConnection();

document.getElementById("messageInput").addEventListener("keypress", async (e) => {
    if (e.key === "Enter") {
        const message = e.target.value.trim();
        if (message) {
            try {
                await connection.invoke("SendMessage", message);
                e.target.value = "";
            } catch (err) {
                console.error(err);
            }
        }
    }
});

document.getElementById("sendButton").addEventListener("click", async () => {
    const input = document.getElementById("messageInput");
    const message = input.value.trim();
    if (message) {
        try {
            await connection.invoke("SendMessage", message);
            input.value = "";
        } catch (err) {
            console.error(err);
        }
    }
});

let typingTimeout;
document.getElementById("messageInput").addEventListener("input", async () => {
    if (connection.state === signalR.HubConnectionState.Connected) {
        try {
            await connection.invoke("TypingNotification");
        } catch (err) {
            console.error("TypingNotification failed: ", err);
        }
    }
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        document.getElementById("typingIndicator").classList.add("hidden");
    }, 1000);
});

function createMessage(username, avatarUrl, message, isSent) {
    const div = document.createElement("div");
    div.className = `flex items-start space-x-2 max-w-3/4 ${isSent ? "justify-end" : ""}`;

    const img = document.createElement("img");
    img.className = "w-8 h-8 rounded-full";
    img.src = avatarUrl;
    img.alt = username;

    const wrap = document.createElement("div");
    const textDiv = document.createElement("div");
    textDiv.className = isSent
        ? "bg-swamp-600 text-white p-3 rounded-xl shadow-sm"
        : "bg-white text-swamp-900 p-3 rounded-xl shadow-sm";

    const nameSpan = document.createElement("span");
    nameSpan.className = isSent ? "font-semibold text-sm text-swamp-200" : "font-semibold text-sm text-swamp-800";
    nameSpan.textContent = username;
    textDiv.appendChild(nameSpan);

    const p = document.createElement("p");
    p.textContent = message;
    textDiv.appendChild(p);

    wrap.appendChild(textDiv);
    if (isSent) {
        div.appendChild(wrap);
        div.appendChild(img);
    } else {
        div.appendChild(img);
        div.appendChild(wrap);
    }
    return div;
}

function appendMessage(username, avatarUrl, message, isSent) {
    const container = document.getElementById("messages-container");
    const msgDiv = createMessage(username, avatarUrl, message, isSent);
    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;
}

function showTypingIndicator(username) {
    const indicator = document.getElementById("typingIndicator");
    indicator.innerHTML = `<span class="animate-pulse">${username} is typing...</span>`;
    indicator.classList.remove("hidden");
    clearTimeout(window.typingIndicatorTimeout);
    window.typingIndicatorTimeout = setTimeout(() => {
        indicator.classList.add("hidden");
    }, 1500);
}