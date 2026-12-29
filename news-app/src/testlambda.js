// This function is just to test the lambda handler here.
const {handler} = require("./lambdas/fetchnews");

handler()
   .then((result)=>{
          console.log("Lambda Response: ", result);
   })
   .catch(console.error);