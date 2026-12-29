// This is just to test the AWS service DynamoDB connection with node js.

const dynamoDB = require("./config/dynamodb");
const { ListTablesCommand } = require("@aws-sdk/client-dynamodb");

const testConnection = async () => {
    try {
        const result = await dynamoDB.send(new ListTablesCommand({}));

        console.log("Connected to DynamoDB successfully!");
        console.log("Available tables:", result.TableNames);
    } catch (error) {
        console.error("DynamoDB connection failed:", error);
    }
};

testConnection();
