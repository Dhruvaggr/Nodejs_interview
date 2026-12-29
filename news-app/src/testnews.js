// This function is just to fetch the news from newsservice

const {fetchNews} = require("./services/newsservice"); // object destructuring to extract object directly
//const newservice = require("./services/newsservice"); // entire object
// newservice.fetchNews(); // THis is how we should call if we are fetching the entire object 

const test = async()=>{
       try{
              const articles = await fetchNews();
              console.log(`Fetched ${articles.length} articles`)
              console.log(articles.slice(0, 2));
       }
       catch(error){
               console.error("News fetching failed:", error.message);

       }
}

test();