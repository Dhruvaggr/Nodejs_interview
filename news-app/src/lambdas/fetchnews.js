// lambda Entry Point - > It means lambda will execute this function 

const {fetchNews} = require("../services/newsservice");

const handler = async(event)=>{
    try{
         const articles = await fetchNews();
         return {
            statusCode: 200,
            body: JSON.stringify({
                success:true,
                count: articles.length,
                articles

            })

         }
    
    }
    catch(error)
    {
        return{
            statusCode: 500,
            body: JSON.stringify({
                success: false,
                message: "Failed to fetch"
            })
        };
       
    }
};
module.exports = {handler}