const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

let users = {};
let chatHistory = [];

io.on("connection", socket => {

    socket.on("join", (username, room) => {
        users[socket.id] = { username, room };
        socket.join(room);

        socket.emit("history", chatHistory);
        io.to(room).emit("message", "System", `${username} joined`);
        io.to(room).emit("users", getUsers(room));
    });

    socket.on("chat", msg => {
        const user = users[socket.id];
        if (!user) return;

        const data = {
            user: user.username,
            text: msg
        };

        chatHistory.push(data);
        io.to(user.room).emit("message", data.user, data.text);
    });

    socket.on("private", ({toUser, text}) => {
        for (let id in users) {
            if (users[id].username === toUser) {
                io.to(id).emit("message", "(Private)", text);
            }
        }
    });

    socket.on("disconnect", () => {
        const user = users[socket.id];
        if (user) {
            io.to(user.room).emit("message", "System", `${user.username} left`);
            delete users[socket.id];
            io.to(user.room).emit("users", getUsers(user.room));
        }
    });
});

function getUsers(room) {
    return Object.values(users)
        .filter(u => u.room === room)
        .map(u => u.username);
}

http.listen(3000, () => console.log("Server running on port 3000"));