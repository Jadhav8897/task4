const socket = io();

function join() {
    const user = username.value;
    const room = room.value;

    socket.emit("join", user, room);

    loginBox.style.display = "none";
    chatBox.style.display = "block";
}

function send() {
    socket.emit("chat", msg.value);
    msg.value = "";
}

socket.on("message", (user, text) => {
    messages.innerHTML += `<p><b>${user}:</b> ${text}</p>`;
});

socket.on("history", hist => {
    hist.forEach(m => {
        messages.innerHTML += `<p><b>${m.user}:</b> ${m.text}</p>`;
    });
});

socket.on("users", list => {
    userList.innerHTML = "";
    list.forEach(u => {
        userList.innerHTML += `<li>${u}</li>`;
    });
});