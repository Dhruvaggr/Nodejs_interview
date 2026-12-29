
// Testing getnews lamda handler
const { handler } = require("./lambdas/getnews");

const testGetNews = async () => {
    try {
        const response = await handler({});

        console.log("Lambda Status:", response.statusCode);
        console.log("Lambda Response:", JSON.parse(response.body));

    } catch (error) {
        console.error("Test failed:", error);
    }
};

testGetNews();