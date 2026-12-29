# Serverless News App — Node.js, AWS & LocalStack

## 1. Project Overview

A serverless News Application built using Node.js, AWS services and LocalStack.

The application has two main workflows:

**Background process:**
```text
EventBridge → Fetch News Lambda → RSS Feeds → DynamoDB
```

**User requests:**
```text
API Gateway → API Lambda → DynamoDB → JSON Response
```

### Two Lambda Functions

1. **FetchNewsLambda:** Fetches RSS feeds, normalizes articles and stores them in DynamoDB.
2. **GetNewsLambda:** Retrieves all news articles or a particular article using its ID.

### Two triggers used to invoke Lambda

1. EventBridge triggers FetchNewsLambda every 30 minutes.
2. API Gateway triggers GetNewsLambda whenever someone requests news.

---

### Architecture of configuration.
   ![Remote Control setup](image-6.png)
   
1. Fetch News Lambda
       ![Fetching and storing](image-2.png)
       Scheduled trigger
       EventBridge → Lambda → RSS feeds → DynamoDB

    Runs automatically every 30 minutes.

2. API Lambda
      ![Requesting for articles](image-3.png)
      HTTP trigger
      API Gateway → Lambda → DynamoDB → JSON response

    Runs whenever an API request arrives.

### Finished Application will look like this

- Background process: EventBridge → Fetch News Lambda → RSS feeds → DynamoDB.
- User requests: API Gateway → API Lambda → DynamoDB → JSON response.


## 2. Project Tasks

| # | Task | Status |
|---|---|---|
| 1 | Fetch RSS feeds and normalize articles | Completed |
| 2 | Connect Node.js to LocalStack DynamoDB | Completed |
| 3 | Save articles through Fetch News handler | Completed |
| 4 | Verify stored articles and implement retrieval | Completed |
| 5 | Deploy Fetch News as an actual Lambda in LocalStack | Completed |
| 6 | Configure EventBridge to trigger it every 30 minutes | Configured |
| 7 | Build API Lambda to retrieve news | Completed |
| 8 | Configure API Gateway (GET /news, GET /news/{id}) | Completed |
| 9 | Test the complete application end to end | Completed |
| 10 | Review CloudWatch logs and IAM permissions | Basic verification completed |

---

## 3. Project Setup and Prerequisites

### Tools and technologies

1. Node.js and npm — Application development.
2. Docker Desktop — Runs LocalStack.
3. WSL2 with Ubuntu — Docker's Linux environment.
4. LocalStack CLI (`lstk`) — Manages LocalStack.
5. LocalStack — Emulates AWS services locally.
6. AWS SDK — Lets Node.js communicate with LocalStack services.
7. AWS CLI — Used to create and manage AWS resources from Windows PowerShell.

### Installation and verification

**Node.js and npm**
```powershell
node -v
npm -v
```

**Docker Desktop**
```powershell
docker --version
docker compose version
docker ps
```

**WSL2**
```powershell
wsl --version
wsl -l -v
```

**LocalStack CLI**
```powershell
lstk --version
```

**AWS CLI**
```powershell
aws --version
```

### AWS CLI LocalStack profile

Configure the LocalStack profile:

```powershell
aws configure --profile localstack
```

Use these values:

```text
AWS Access Key ID: test
AWS Secret Access Key: test
Default region name: us-east-1
Default output format: json
```

Verify:

```powershell
aws --profile localstack configure list
```

### Start LocalStack

```powershell
lstk start --persist
```

LocalStack endpoint:

```text
http://localhost:4566
```

LocalStack Console:

```text
https://app.localstack.cloud
```

**Important:** LocalStack runs locally through Docker. Resources created using `--endpoint-url http://localhost:4566` belong to LocalStack, not your actual AWS account.

---

## 4. Architecture and Configuration

### 4.1 Remote Control / LocalStack Setup

LocalStack runs inside Docker, while development and AWS CLI commands are executed from Windows PowerShell.

```text
Windows 11
   |
   |-- Node.js Application
   |
   |-- AWS CLI
   |
   |-- Docker Desktop
          |
          |-- WSL2 / Ubuntu
          |
          |-- LocalStack Container
                  |
                  |-- Lambda
                  |-- DynamoDB
                  |-- EventBridge
                  |-- API Gateway
                  |-- CloudWatch
                  |-- IAM
```

### 4.2 Fetch News Lambda

**Scheduled trigger**

```text
EventBridge → FetchNewsLambda → RSS Feeds → DynamoDB
```

Runs automatically every 30 minutes, provided LocalStack is running and the rule is enabled.

### 4.3 API Lambda

**HTTP trigger**

```text
API Gateway → GetNewsLambda → DynamoDB → JSON Response
```

Runs whenever an API request arrives.

---

## 5. IAM Role and Permissions

Lambda needs an IAM role to access the required AWS services.

Two JSON files are created:

1. `trust-policy.json`
   - Defines which service can assume the role.
   - In our case, the trusted service is Lambda.

2. `permission-policy.json`
   - Defines what the role is allowed to do.
   - Includes permissions for DynamoDB and CloudWatch Logs.

### Create IAM Role

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 iam create-role --role-name FetchNewsLambdaRole --assume-role-policy-document file://trust-policy.json
```

### Assign Permissions to the Role

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 iam put-role-policy --role-name FetchNewsLambdaRole --policy-name FetchNewsPermissions --policy-document file://permission-policy.json
```

**What we're doing:**
- Creating an IAM role in LocalStack.
- Allowing Lambda to assume that role.
- Giving Lambda permission to access DynamoDB and CloudWatch Logs.

Both Lambda functions currently use the same role.

---

## 6. Manual Lambda Deployment

### 6.1 Prepare Deployment Package

The deployment folder contains the source code and dependencies required by Lambda.

Expected deployment structure:

```text
deployment/
├── src/
│   ├── lambdas/
│   │   ├── fetchnews.js
│   │   └── getnews.js
│   ├── services/
│   │   ├── newsService.js
│   │   └── dynamoService.js
│   └── config/
│       └── dynamodb.js
├── node_modules/
├── package.json
└── package-lock.json
```

Create the ZIP file from inside the `deployment` folder:

```powershell
cd .\deployment

Compress-Archive -Path src, node_modules, package.json, package-lock.json -DestinationPath ..\fetch-news.zip -Force

cd ..
```

The ZIP file is created in the project root.

### 6.2 Create FetchNewsLambda

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda create-function --function-name FetchNewsLambda --runtime nodejs22.x --role arn:aws:iam::000000000000:role/FetchNewsLambdaRole --handler src/lambdas/fetchnews.handler --zip-file fileb://fetch-news.zip --timeout 60 --memory-size 256 --no-cli-pager
```

**What we're doing:**
- Creating FetchNewsLambda inside LocalStack.
- Uploading `fetch-news.zip`.
- Connecting it to `FetchNewsLambdaRole`.
- Specifying the handler Lambda should execute.

### 6.3 Create GetNewsLambda

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda create-function --function-name GetNewsLambda --runtime nodejs22.x --role arn:aws:iam::000000000000:role/FetchNewsLambdaRole --handler src/lambdas/getnews.handler --zip-file fileb://fetch-news.zip --timeout 30 --memory-size 256 --no-cli-pager
```

**What we're doing:**
- Creating GetNewsLambda inside LocalStack.
- Uploading the same ZIP file.
- Connecting it to the same IAM role.
- Specifying the handler Lambda should execute.

### 6.4 Update Lambda Code

Whenever source code changes, rebuild the ZIP and upload the updated package.

**FetchNewsLambda:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda update-function-code --function-name FetchNewsLambda --zip-file fileb://fetch-news.zip --no-cli-pager
```

**GetNewsLambda:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda update-function-code --function-name GetNewsLambda --zip-file fileb://fetch-news.zip --no-cli-pager
```

Both functions can use the same deployment package for consistency. Updating both is optional when only one function's code changes.

### 6.5 Update Function Configuration

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda update-function-configuration --function-name FetchNewsLambda --handler src/lambdas/fetchnews.handler --no-cli-pager
```

---

## 7. Verify Lambda Deployment

### List all Lambda functions

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda list-functions --no-cli-pager
```

### Get a particular Lambda function

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda get-function --function-name FetchNewsLambda --no-cli-pager
```

### Check environment variables

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda get-function-configuration --function-name FetchNewsLambda --query Environment.Variables --no-cli-pager
```

### Check Lambda state

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda get-function --function-name GetNewsLambda --query "Configuration.State" --no-cli-pager
```

### Check deployment update status

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda get-function --function-name GetNewsLambda --query "Configuration.LastUpdateStatus" --no-cli-pager
```

Expected:

```text
"Successful"
```

---

## 8. Manual and Automated Lambda Invocation

### 8.1 Manual Invocation

Manual invocation is used to test Lambda directly without waiting for an automated trigger.

**FetchNewsLambda:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda invoke --function-name FetchNewsLambda response.json
```

**GetNewsLambda:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda invoke --function-name GetNewsLambda --payload '{}' --cli-binary-format raw-in-base64-out get-news-response.json
```

### Verify Lambda Response

```powershell
Get-Content .\response.json
```

```powershell
Get-Content .\get-news-response.json
```

### 8.2 Automated Invocation — EventBridge

EventBridge is used to invoke FetchNewsLambda automatically on a schedule.

**Create a scheduled rule:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 events put-rule --name FetchNewsSchedule --schedule-expression "rate(30 minutes)" --state ENABLED --description "Fetch news articles every 30 minutes" --no-cli-pager
```

**Attach FetchNewsLambda as the target:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 events put-targets --rule FetchNewsSchedule --targets "Id=FetchNewsTarget,Arn=arn:aws:lambda:us-east-1:000000000000:function:FetchNewsLambda" --no-cli-pager
```

**Add Lambda permission for EventBridge:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda add-permission --function-name FetchNewsLambda --statement-id AllowEventBridgeInvoke --action lambda:InvokeFunction --principal events.amazonaws.com --source-arn arn:aws:events:us-east-1:000000000000:rule/FetchNewsSchedule --no-cli-pager
```

**Verify the scheduled rule:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 events describe-rule --name FetchNewsSchedule --no-cli-pager
```

**Verify its target:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 events list-targets-by-rule --rule FetchNewsSchedule --no-cli-pager
```

Expected schedule:

```text
rate(30 minutes)
```

---

## 9. API Gateway Configuration

API Gateway exposes HTTP endpoints so that users can retrieve news through:

```text
GET /news
GET /news/{id}
```

### 9.1 Check Existing APIs

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 apigateway get-rest-apis --no-cli-pager
```

### 9.2 Create REST API

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 apigateway create-rest-api --name NewsAppAPI --description "REST API for News App" --endpoint-configuration types=REGIONAL --no-cli-pager
```

Created API details:

```text
API ID: 8vea5clnt9
Root Resource ID: b8ptuqnmqp
```

The root resource represents `/`.

**Important:** Creating a REST API only creates an empty API container. We still need to create resources, HTTP methods and Lambda integrations.

### 9.3 Create Resources (Paths)

**Resource 1: `/news`**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 apigateway create-resource --rest-api-id 8vea5clnt9 --parent-id b8ptuqnmqp --path-part news --no-cli-pager
```

Response:

```json
{
  "id": "cnbsqei8cc",
  "parentId": "b8ptuqnmqp",
  "pathPart": "news",
  "path": "/news"
}
```

**Resource 2: `/news/{id}`**

The `/news` resource ID becomes the parent ID of the `{id}` resource.

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 apigateway create-resource --rest-api-id 8vea5clnt9 --parent-id cnbsqei8cc --path-part '{id}' --no-cli-pager
```

Response:

```json
{
  "id": "nru1olf4fv",
  "parentId": "cnbsqei8cc",
  "pathPart": "{id}",
  "path": "/news/{id}"
}
```

### 9.4 Create HTTP Methods

**GET /news**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 apigateway put-method --rest-api-id 8vea5clnt9 --resource-id cnbsqei8cc --http-method GET --authorization-type NONE --no-cli-pager
```

**GET /news/{id}**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 apigateway put-method --rest-api-id 8vea5clnt9 --resource-id nru1olf4fv --http-method GET --authorization-type NONE --no-cli-pager
```

### 9.5 Configure Lambda Integration

Both routes use the same GetNewsLambda function.

**Connect GET /news:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 apigateway put-integration --rest-api-id 8vea5clnt9 --resource-id cnbsqei8cc --http-method GET --type AWS_PROXY --integration-http-method POST --uri arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:000000000000:function:GetNewsLambda/invocations --no-cli-pager
```

**Connect GET /news/{id}:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 apigateway put-integration --rest-api-id 8vea5clnt9 --resource-id nru1olf4fv --http-method GET --type AWS_PROXY --integration-http-method POST --uri arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:000000000000:function:GetNewsLambda/invocations --no-cli-pager
```

### What are we configuring?

- `AWS_PROXY`: API Gateway passes the HTTP request and its context to Lambda.
- `integration-http-method POST`: API Gateway internally uses POST to invoke Lambda, even though the user's HTTP method is GET.
- `GetNewsLambda`: The Lambda function that executes the request.

With proxy integration, the requested article ID is available in:

```javascript
event.pathParameters.id
```

### 9.6 Give API Gateway Permission to Invoke Lambda

**For GET /news:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda add-permission --function-name GetNewsLambda --statement-id AllowAPIGatewayInvokeNews --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn arn:aws:execute-api:us-east-1:000000000000:8vea5clnt9/*/GET/news --no-cli-pager
```

**For GET /news/{id}:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 lambda add-permission --function-name GetNewsLambda --statement-id AllowAPIGatewayInvokeNewsById --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn arn:aws:execute-api:us-east-1:000000000000:8vea5clnt9/*/GET/news/* --no-cli-pager
```

These permissions allow API Gateway to invoke GetNewsLambda for the respective routes.

### 9.7 Deploy API to a Stage

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 apigateway create-deployment --rest-api-id 8vea5clnt9 --stage-name dev --description "Initial News API deployment" --no-cli-pager
```

Whenever you change API Gateway resources, methods or integrations, create another deployment to publish the changes to the stage.

---

## 10. API Lambda Implementation

### 10.1 DynamoDB Service

File: `src/services/dynamoService.js`

The service provides three operations:

1. `saveArticles()` — inserts or updates articles.
2. `getAllArticles()` — retrieves all articles using `ScanCommand`.
3. `getArticleById()` — retrieves one article using `GetCommand`.

```javascript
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
```

### 10.2 Get News Lambda

File: `src/lambdas/getnews.js`

The Lambda handles both endpoints.

- If an ID exists in `event.pathParameters.id`, it retrieves one article.
- If no ID exists, it retrieves all articles.

```javascript
const {
    getAllArticles,
    getArticleById
} = require("../services/dynamoService");

const handler = async (event) => {
    try {
        const id = event.pathParameters?.id;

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
```

---

## 11. Test the Complete Application

### 11.1 Test GET /news

PowerShell command:

```powershell
Invoke-RestMethod -Method GET -Uri "http://localhost:4566/restapis/8vea5clnt9/dev/_user_request_/news"
```

Expected response structure:

```json
{
  "success": true,
  "count": 196,
  "articles": [
    {
      "id": "article-id",
      "title": "News title",
      "source": "BBC Technology"
    }
  ]
}
```

The actual article count may change as new articles are fetched.

### 11.2 Test GET /news/{id}

```powershell
Invoke-RestMethod -Method GET -Uri "http://localhost:4566/restapis/8vea5clnt9/dev/_user_request_/news/016205fa9eb9c52337a6d9c664276f4016e932430587c98ca0734682506946ab"
```

Expected response structure:

```json
{
  "success": true,
  "article": {
    "id": "016205fa9eb9c52337a6d9c664276f4016e932430587c98ca0734682506946ab",
    "title": "Tech Life",
    "source": "BBC Technology"
  }
}
```

### 11.3 Test Non-Existing Article ID

```powershell
Invoke-RestMethod -Method GET -Uri "http://localhost:4566/restapis/8vea5clnt9/dev/_user_request_/news/non-existing-id"
```

Expected HTTP status:

```text
404 Not Found
```

Expected response body:

```json
{
  "success": false,
  "message": "Article not found"
}
```

---

## 12. DynamoDB Verification

### Check existing tables

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 dynamodb list-tables --no-cli-pager
```

### Check table description

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 dynamodb describe-table --table-name NewsArticles --no-cli-pager
```

### Check number of stored articles

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 dynamodb scan --table-name NewsArticles --select COUNT --no-cli-pager
```

### Retrieve stored articles

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 dynamodb scan --table-name NewsArticles --no-cli-pager
```

---

## 13. CloudWatch Logs

CloudWatch is used to monitor Lambda execution, errors and performance.

### Check log groups

**FetchNewsLambda:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 logs describe-log-groups --log-group-name-prefix /aws/lambda/FetchNewsLambda --no-cli-pager
```

**GetNewsLambda:**

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 logs describe-log-groups --log-group-name-prefix /aws/lambda/GetNewsLambda --no-cli-pager
```

### Check log streams

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 logs describe-log-streams --log-group-name "/aws/lambda/GetNewsLambda" --order-by LastEventTime --descending --no-cli-pager
```

### Retrieve log events

```powershell
aws --profile localstack --endpoint-url http://localhost:4566 logs get-log-events --log-group-name "/aws/lambda/GetNewsLambda" --log-stream-name "YOUR_LOG_STREAM_NAME" --no-cli-pager
```

Replace `YOUR_LOG_STREAM_NAME` with an actual stream name returned by `describe-log-streams`.

Important log entries:

- `START RequestId` — Lambda invocation started.
- `END RequestId` — Lambda invocation ended.
- `REPORT RequestId` — Execution duration and memory information.
- `INIT_START` — Lambda execution environment initialization.

---

## 14. Important Concepts Learned

### LocalStack vs Actual AWS

LocalStack emulates AWS services locally.

Commands using:

```powershell
--endpoint-url http://localhost:4566
```

communicate with LocalStack instead of actual AWS.

The current application is deployed and working inside LocalStack. It is not yet deployed to an actual AWS account.

### AWS CLI vs AWS SDK

**AWS CLI:**
- Used from the terminal.
- Creates and manages resources.
- Used to create Lambda functions, IAM roles, EventBridge rules and API Gateway resources.

**AWS SDK:**
- Used inside Node.js application code.
- Allows application code to communicate with AWS services.
- Used here to interact with DynamoDB.

### EventBridge vs API Gateway

**EventBridge:**
- Time-based trigger.
- Invokes FetchNewsLambda automatically.
- Does not fetch RSS feeds itself.

**API Gateway:**
- HTTP-based trigger.
- Invokes GetNewsLambda when a user makes an API request.
- Exposes endpoints to retrieve news.

### ScanCommand vs GetCommand

**ScanCommand:**
- Retrieves multiple items from a DynamoDB table.
- Used for `GET /news`.

**GetCommand:**
- Retrieves one item using its primary key.
- Used for `GET /news/{id}`.

### Lambda Handler

The handler is the entry point of a Lambda function.

For example:

```text
src/lambdas/getnews.handler
```

Means:
- File: `getnews.js`
- Exported function: `handler`

### Lambda ZIP Deployment

Lambda executes the code packaged in its deployment ZIP.

Therefore, whenever application code changes:

1. Update the source code.
2. Copy updated files into the deployment folder.
3. Rebuild the ZIP.
4. Upload the ZIP to the relevant Lambda function.
5. Verify `LastUpdateStatus` is `Successful`.

---

## 15. Final Application Architecture

### Background Process

```text
EventBridge
     |
     | Every 30 minutes
     v
FetchNewsLambda
     |
     v
Fetch RSS Feeds
     |
     v
Normalize Articles
     |
     v
DynamoDB (NewsArticles)
```

### User Requests

```text
User / Client
     |
     v
API Gateway
     |
     v
GetNewsLambda
     |
     v
DynamoDB
     |
     v
JSON Response
```

### API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/news` | Retrieve all articles |
| GET | `/news/{id}` | Retrieve one article by ID |

### Current LocalStack API URLs

**All news:**

```text
http://localhost:4566/restapis/8vea5clnt9/dev/_user_request_/news
```

**Particular article:**

```text
http://localhost:4566/restapis/8vea5clnt9/dev/_user_request_/news/ARTICLE_ID
```

---

## 16. Remaining Improvements / Future Work

The core application is working in LocalStack. These are optional improvements for a more production-ready application:

1. Deploy the same architecture to an actual AWS account so other users can access the public API.
2. Add pagination to `GET /news` instead of returning all articles through a DynamoDB Scan.
3. Add API validation and better error handling.
4. Add authentication and authorization if required.
5. Improve CloudWatch logging and monitoring.
6. Add automated tests for Lambda handlers and API endpoints.
7. Consider infrastructure as code (AWS SAM, Serverless Framework or Terraform) instead of manually creating every AWS resource.

**Current project status:** The two Lambda functions, EventBridge schedule, DynamoDB storage and both API Gateway GET endpoints have been configured and tested successfully in LocalStack.