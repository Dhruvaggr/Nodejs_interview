
const { getAllArticles, getArticleById } = require("../services/dynamoService");

const handler = async (event) => {
    try {
        const id = event.pathParameters?.id;

        // If ID exists, retrieve one article
        if (id) {
            const article = await getArticleById(id);

            if (!article) {
                return {
                    statusCode: 404,
                    body: JSON.stringify({
                        success: false,
                        message: "Article not found"
                    })
                };
            }

            return {
                statusCode: 200,
                body: JSON.stringify({
                    success: true,
                    article
                })
            };
        }

        // Otherwise, retrieve all articles
        const articles = await getAllArticles();

        return {
            statusCode: 200,
            body: JSON.stringify({
                success: true,
                count: articles.length,
                articles
            })
        };

    } catch (error) {
        console.error("GetNewsLambda error:", error);

        return {
            statusCode: 500,
            body: JSON.stringify({
                success: false,
                message: "Failed to retrieve news"
            })
        };
    }
};

module.exports = { handler };
