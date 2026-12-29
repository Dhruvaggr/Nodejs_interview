const {getAllArticles} = require("./services/dynamoService");

const testRead = async () => {
    try {
        const articles = await getAllArticles();

        console.log("Articles retrieved:", articles.length);

        console.log("\nFirst article:");
        console.log(articles[0]);

    } catch (error) {
        console.error("Failed to retrieve articles:", error);
    }
};

testRead();