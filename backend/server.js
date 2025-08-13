const app =require('./src/app');
require('dotenv').config();

const { createServer } = require("http");
const { Server } = require("socket.io");
 const genrateResponse = require('./src/service/ai.service');



const httpServer = createServer(app);
const io = new Server(httpServer, { /* options */
  cors: {
    origin: "http://localhost:5173",
  
  }
 });

const chatHistory = [];




io.on("connection", (socket) => {
  console.log("A user connected");

  socket.on("disconnect", () => {
    console.log("A user disconnected"); 
  });
 
socket.on('ai-message', async (data) => {
console.log("Received message from client:", data);

chatHistory.push({
  role: "user",
  parts: [{text: data}]
});



const response = await genrateResponse(chatHistory);
console.log("AI response:", response);
chatHistory.push({
  role: "model",
  parts: [{text: response}]
});

socket.emit('ai-response', response);

})




  

})

















httpServer.listen(3000, () => {
    console.log("Server is running on port 3000");
}); 