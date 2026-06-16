const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

const PORT = process.env.PORT || 3000;

// 内存保存聊天记录：服务重启后会清空
const roomMessages = new Map();

function getTime() {
  const now = new Date();
  return now.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

function cleanText(value, maxLength = 5000) {
  return String(value || "").trim().slice(0, maxLength);
}

function getRoomMessages(room) {
  if (!roomMessages.has(room)) {
    roomMessages.set(room, []);
  }
  return roomMessages.get(room);
}

function getOnlineCount(room) {
  const clients = io.sockets.adapter.rooms.get(room);
  return clients ? clients.size : 0;
}

app.use(express.static(path.join(__dirname, "public")));

io.on("connection", (socket) => {
  socket.on("join-room", (data) => {
    const name = cleanText(data.name, 30) || "匿名用户";
    const room = cleanText(data.room, 30) || "public";

    socket.data.name = name;
    socket.data.room = room;

    socket.join(room);

    socket.emit("chat-history", getRoomMessages(room));

    io.to(room).emit("system-message", {
      text: `${name} 进入了聊天室`,
      time: getTime()
    });

    io.to(room).emit("online-count", {
      count: getOnlineCount(room)
    });
  });

  socket.on("send-message", (data) => {
    const room = socket.data.room;
    const name = socket.data.name;

    if (!room || !name) return;

    const text = cleanText(data.text, 5000);
    const type = data.type === "code" ? "code" : "text";

    if (!text) return;

    const message = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name,
      text,
      type,
      time: getTime()
    };

    const messages = getRoomMessages(room);
    messages.push(message);

    // 每个房间最多保留最近 200 条
    if (messages.length > 200) {
      messages.splice(0, messages.length - 200);
    }

    io.to(room).emit("new-message", message);
  });

  socket.on("typing", () => {
    const room = socket.data.room;
    const name = socket.data.name;
    if (!room || !name) return;

    socket.to(room).emit("typing", {
      name
    });
  });

  socket.on("disconnect", () => {
    const room = socket.data.room;
    const name = socket.data.name;

    if (room && name) {
      io.to(room).emit("system-message", {
        text: `${name} 离开了聊天室`,
        time: getTime()
      });

      setTimeout(() => {
        io.to(room).emit("online-count", {
          count: getOnlineCount(room)
        });
      }, 100);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Remote web chat is running on port ${PORT}`);
});
