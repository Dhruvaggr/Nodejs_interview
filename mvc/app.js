const express = require('express');


const userRoutes = require("./routes/userRoutes");
const app  = express();

// Middleware

app.use(express.json());  // This is used to handle json bodies from request and parses into json object. Without this you will get req.body as undefined.


// Routes
app.use("/users",userRoutes)
module.exports = app;
