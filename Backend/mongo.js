const { MongoClient } = require("mongodb");

// Replace with your MongoDB connection string
// const uri = "mongodb://localhost:27017"; 
const uri = "mongodb+srv://nn9331949_db_user:6QLWwPwcLS8TYHhA@share.qxfyzc2.mongodb.net/ShareDb?retryWrites=true&w=majority&appName=share"; 
// const client = new MongoClient(uri);
const client = new MongoClient(uri);

async function store_key(key , url) {
  try {
    await client.connect(); // connect to MongoDB
    console.log("Connected to MongoDB");

    const db = client.db("ShareDb");
    const collection = db.collection("Codes");

    // Example insert
    await collection.insertOne({ key:key, url:url });
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
  } finally {
    // await client.close();
  }
}
async function data(){
  try {
    
 return client.db("ShareDb").collection("Codes").find().toArray();
  } catch (error) {
    
  }
}

module.exports={store_key,data}


