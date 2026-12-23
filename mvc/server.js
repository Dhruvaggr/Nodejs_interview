require('dotenv').config();
const app = require("./app")
const connectDB = require("./config/database");
const port = process.env.PORT || 3000;

const startServer = async()=>{
    await connectDB();
    app.listen(port,()=>{
     console.log(`Server running on port ${port}`)
    });
};
startServer();