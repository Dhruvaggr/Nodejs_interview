// lambda Entry Point - > It means lambda will execute this function (This is lambda handler)

const {fetchNews} = require("../services/newsservice");
const {saveArticles} = require("../services/dynamoService")

const handler = async(event)=>{
    try{
        // Fetch articles from RSS feeds
         const articles = await fetchNews();
         // Save articles into DynamoDB
         const savedCount  = await saveArticles(articles); 

         // Return executation result
         return {
            statusCode: 200,
            fetchedCount: articles.length,
            savedCount,
            message: "News articles fetched and saved successfully"

            // body: JSON.stringify({
            //     success:true,
            //     count: articles.length,
            //     articles

            // })

         };
    
    }
    catch(error)
    {
        console.error("Fetch News Lambda failed:", error);
        // return{
        //     statusCode: 500,
        //     body: JSON.stringify({
        //         success: false,
        //         message: "Failed to fetch"
        //     })
        // };
        return {
            success: false,
            message: "Failed to fetch and save news articles"
        };
       
    }
};
module.exports = {handler}