
const dynamoDB = require("../config/dynamodb");

const {
    PutCommand,
    ScanCommand,
    GetCommand
} = require("@aws-sdk/lib-dynamodb");

const TABLE_NAME = "NewsArticles";

const saveArticles = async (articles) => {
    for (const article of articles) {
        await dynamoDB.send(
            new PutCommand({
                TableName: TABLE_NAME,
                Item: article
            })
        );
    }

    return articles.length;
};

const getAllArticles = async () => {
    const result = await dynamoDB.send(
        new ScanCommand({
            TableName: TABLE_NAME
        })
    );

    return result.Items;
};

// Retrieve a single article using its ID
const getArticleById = async (id) => {
    const result = await dynamoDB.send(
        new GetCommand({
            TableName: TABLE_NAME,
            Key: { id }
        })
    );

    return result.Item;
};

module.exports = {
    saveArticles,
    getAllArticles,
    getArticleById
};
