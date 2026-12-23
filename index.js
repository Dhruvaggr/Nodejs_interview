
const express = require('express');
const app = express();
app.listen(3200);

const myMiddleware = (req,res,next)=>{
    
    res.send("Interview")
}

app.use('/example',myMiddleware); // Route level middleware

// Middleeware generating error
app.use((req,res,next)=>{
  next(new Error("Error"));
});

// Error handling middleware
app.use((err,req,res,next)=>{
    res.status(500).send("Something went wrong");
})

// Built in middlewareS
// app.use(express.static("public"))

// Third party middleware
// helmet, bidy-PerformanceServerTiming, comoression