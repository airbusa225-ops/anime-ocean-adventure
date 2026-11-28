const express=require("express");const http=require("http");const {Server}=require("socket.io");
const app=express(),server=http.createServer(app),io=new Server(server);
app.use(express.static(__dirname));
const players=new Map();
io.on("connection",s=>{
 s.on("join",d=>{const p={id:s.id,name:String(d?.name||"Player").slice(0,20),x:0,y:0,z:0,rot:0};players.set(s.id,p);s.emit("init",{id:s.id,players:[...players.values()]});s.broadcast.emit("playerJoined",p);io.emit("count",players.size)});
 s.on("move",d=>{const p=players.get(s.id);if(!p)return;p.x=Math.max(-23,Math.min(23,Number(d.x)||0));p.y=Math.max(0,Math.min(12,Number(d.y)||0));p.z=Math.max(-23,Math.min(23,Number(d.z)||0));p.rot=Number(d.rot)||0;s.broadcast.emit("playerMoved",p)});
 s.on("chat",t=>{const p=players.get(s.id),text=String(t||"").trim().slice(0,160);if(p&&text)io.emit("chat",{name:p.name,text})});
 s.on("disconnect",()=>{players.delete(s.id);s.broadcast.emit("playerLeft",s.id);io.emit("count",players.size)});
});
server.listen(process.env.PORT||3000,()=>console.log("Anime Ocean Adventure online"));