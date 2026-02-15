// server.js
const express = require("express");
const multer = require("multer");
const { customAlphabet } = require("nanoid");
const { uploadFile, getDownloadUrl } = require("./s3.js");
const {store_key , data}=require("./mongo.js")

const app = express();
const upload = multer(); // for parsing multipart/form-data
const nanoid = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 6);


const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:3001',
// Your Vite dev server URL
}));

// let memoryMap ={};
// { code: key } (temporary since no DB in v1)
// let file_keys = await data();
// let memoryMap = file_keys.map(user=>({
//   key:user.key,
//   url:user.url
// }))

async function loadmemory() {
  let file_keys = await data();
let memoryMap = file_keys.map(user=>({
  key:user.key,
  url:user.url
}))
return memoryMap
}
let memoryMap2;
loadmemory().then(r=>{
  memoryMap2=r;
   console.log(r);
   
})
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded" });

    const code = nanoid();
    const key = await uploadFile(file.buffer, file.originalname, file.mimetype, code);
    const url = await getDownloadUrl(key);

     try{
    await store_key(code,url);
  }catch(e){
    console.log("error with storing the key in  mongoDb");    
  }
    
  //  memoryMap[code] = key;
  //  console.log(code);
  loadmemory().then(r=>{
  memoryMap2=r;
   console.log(r);
   
})
  console.log(memoryMap2);
  
   console.log("succes");
  //  console.log( memoryMap[code] );

  
    res.json({ code });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Upload failed" });
  }
});

app.get("/download/:code", async (req, res) => {
  try {
    const { code } = req.params;
    // const key = memoryMap[code]; //v1
    const d = memoryMap2.find(u => u.key === code);
    // if (!key) return res.status(404).json({ error: "Invalid code" });
    if (!d) return res.status(404).json({ error: "Invalid code" });

    // const url = await getDownloadUrl(key); //v1
     
    res.json({ url:d.url });
    console.log(d.url);
    
  } catch (error) {
    console.error("Download error:", error);
    res.status(500).json({ error: "Download failed" });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server running on ${port}`));