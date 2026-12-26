const http=require("http"), fs=require("fs"), path=require("path");
const root=__dirname;
http.createServer((req,res)=>{
 const name=req.url==="/"?"index.html":req.url.split("?")[0].slice(1);
 if(!["index.html","app.js","style.css"].includes(name)){res.writeHead(404);return res.end("Not found");}
 fs.readFile(path.join(root,name),(e,data)=>{if(e){res.writeHead(500);return res.end("File error");}res.setHeader("Content-Type",name.endsWith(".html")?"text/html":name.endsWith(".css")?"text/css":"text/javascript");res.end(data);});
}).listen(3000,"127.0.0.1",()=>console.log("TokenWise running at http://localhost:3000"));
