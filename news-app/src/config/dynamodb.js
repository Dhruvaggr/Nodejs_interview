const {DynamoDBClient}  = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");
const client = new DynamoDBClient({
    region: "us-east-1",
    // endpoint: "http://localhost:4566",
    endpoint: process.env.AWS_ENDPOINT_URL || "http://localhost:4566",
    credentials: {
        accessKeyId: "test",
        secretAccessKey: "test"
    }
});
const dynamoDB = DynamoDBDocumentClient.from(client);
module.exports = dynamoDB;