# Process
1. ![Process 1](image.png)

2. Fetch News Lambda

![Fetching and storing](image-2.png)
3. API Lambda
![Requesting for articles](image-3.png)

# Two triggers used in this project to invoke lambda functions.
1. - EventBridge triggers the Fetch News Lambda every 30 minutes.
2. - API Gateway triggers the API Lambda whenever someone requests news.

# Tasks

1	Fetch RSS feeds and normalize articles
2	Connect Node.js to LocalStack DynamoDB
3	Save articles through Fetch News handler
4	Verify stored articles and implement retrieval
5	Deploy Fetch News as an actual Lambda in LocalStack	
6	Configure EventBridge to trigger it every 30 minutes	
7	Build API Lambda to retrieve news	
8	Configure API Gateway (GET /news, GET /news/{id})	
9	Test the complete application end to end	
10	Review CloudWatch logs and IAM permissions	

# Finished Application will look like this

- Background process: EventBridge → Fetch News Lambda → RSS feeds → DynamoDB.
- User requests: API Gateway → API Lambda → DynamoDB → JSON response.

# Two lambda functions

1. Our project setup:
   1. Node.js and npm — application development.
   2. Docker Desktop — runs LocalStack.
   3. WSL2 with Ubuntu — Docker's Linux environment.
   4. LocalStack CLI (lstk) — manages LocalStack.
   5. LocalStack — emulates AWS services locally.
   6. AWS SDK — lets our Node.js application communicate with LocalStack.
   7. AWS CLI in windows
   
2. Architecture of configuration.
    ![Remote Control setup](image-1.png)   
3. Fetch News Lambda
       Scheduled trigger
       EventBridge → Lambda → RSS feeds → DynamoDB

    Runs automatically every 30 minutes.

4. API Lambda
      HTTP trigger
      API Gateway → Lambda → DynamoDB → JSON response

    Runs whenever an API request arrives.

# Create IAM role and permsissions

Command to create the IAM role in AWS localstack so that Lmabda has the fiven role to access Dynamo db and cloud watch

- Created the trust-ploicy.json and permission-policy.json
   - It means that trust-policy will have Lamnda servcie
   - permission-policy will have that role has what to do.

- Create the role in AWS local stack
   -  aws --profile localstack --endpoint-url http://localhost:4566 iam create-role --role-name FetchNewsLambdaRole --assume-role-policy-document file://trust-policy.json

- Assign permission to that role
   - aws --profile localstack --endpoint-url http://localhost:4566 iam put-role-policy --role-name FetchNewsLambdaRole --policy-name FetchNewsPermissions --policy-document file://permission-policy.json

# Manual Deployment

1.  Create Fetch News Lambda and get news lambda resource

   - # Create the ZIP file from deployment folder and then cd..
     Compress-Archive -Path src, node_modules, package.json, package-lock.json -DestinationPath ..\fetch-news.zip -Force

   - # Create the FetchNewsLambda function and Upload the code on AWS
    aws --profile localstack --endpoint-url http://localhost:4566 lambda create-function --function-name FetchNewsLambda --runtime nodejs22.x --role arn:aws:iam::000000000000:role/FetchNewsLambdaRole --handler src/lambdas/fetchNews.handler --zip-file fileb://fetch-news.zip --timeout 60 --memory-size 256 --no-cli-pager

      # What we're doing:
         - Creating FetchNewsLambda inside LocalStack.
         - Uploading our fetch-news.zip.
         - Connecting it to FetchNewsLambdaRole.
         - Specifying the handler that Lambda should execute.

   - # Create the GetNewsLambda fucntion and Uplaod it in AWS using the same zip file
      aws --profile localstack --endpoint-url http://localhost:4566 lambda create-function --function-name GetNewsLambda --runtime nodejs22.x --role arn:aws:iam::000000000000:role/FetchNewsLambdaRole --handler src/lambdas/getnews.handler --zip-file fileb://fetch-news.zip --timeout 30 --memory-size 256 --no-cli-pager
     
      # What we're doing:
         - Creating GetNewsLambda inside LocalStack.
         - Uploading the fetch-news.zip.
         - Connecting it to same FetchNewsLambdaRole.
         - Specifying the handler that Lambda should execute.

   - # Upload the updated code in AWS from project root that is news-app folder where the fetch-news.zip file exists
    - FetchNewsLambda

      aws --profile localstack --endpoint-url http://localhost:4566 lambda update-function-code --function-name FetchNewsLambda --zip-file fileb://fetch-news.zip --no-cli-pager

    - GetNewsLambda

      aws --profile localstack --endpoint-url http://localhost:4566 lambda update-function-code --function-name GetNewsLambda --zip-file fileb://fetch-news.zip --no-cli-pager

   - # Update the function configuration
   aws --profile localstack --endpoint-url http://localhost:4566 lambda update-function-configuration --function-name FetchNewsLambda --handler src/lambdas/fetchnews.handler --no-cli-pager



2. Verify 

 - # TO check all the lambda fucntions
 aws --profile localstack --endpoint-url http://localhost:4566 lambda list-functions --no-cli-pager

 - # To check the particular lambda function
 aws --profile localstack --endpoint-url http://localhost:4566 lambda get-function --function-name FetchNewsLambda --no-cli-pager

 - # To check the Function configuration current
 aws --profile localstack --endpoint-url http://localhost:4566 lambda get-function-configuration --function-name FetchNewsLambda --query Environment.Variables --no-cli-pager

 - # To check the configuration state of the function (GetNewsLambda or FetchNewsLambda)
  aws --profile localstack --endpoint-url http://localhost:4566 lambda get-function --function-name GetNewsLambda --query "Configuration.State" --no-cli-pager


 3. Manual Invoke  and Automation Invoke Structure
 ![Manual and Automatic Invoke](image-4.png)

  - # Command to manually invoking lambda function (FetchNewsLambda, GetNewsLambda)

     - FetchNewsLambda

      aws --profile localstack --endpoint-url http://localhost:4566 lambda invoke --function-name FetchNewsLambda response.json

     - GetNewsLambda

      aws --profile localstack --endpoint-url http://localhost:4566 lambda invoke --function-name GetNewsLambda --payload '{}' --cli-binary-format raw-in-base64-out get-news-response.json

  - # Verify the content that AWS lambda function is executed or not.
     - Get-Content response.json

     - # TO check the logs in AWS cli 
     aws --profile localstack --endpoint-url http://localhost:4566 logs describe-log-groups --log-group-name-prefix /aws/lambda/FetchNewsLambda --no-cli-pager


 4. Automated Invoke (Event Bridge)

      - # Create a scheduled rule

      aws --profile localstack --endpoint-url http://localhost:4566 events put-rule --name FetchNewsSchedule --schedule-expression "rate(30 minutes)" --state ENABLED --description "Fetch news articles every 30 minutes" --no-cli-pager 

      - # Attach this rule to FetchNewsLambda function as EventBridge Target

     aws --profile localstack --endpoint-url http://localhost:4566 events put-targets --rule FetchNewsSchedule --targets "Id=FetchNewsTarget,Arn=arn:aws:lambda:us-east-1:000000000000:function:FetchNewsLambda" --no-cli-pager

      - #Add permission

      aws --profile localstack --endpoint-url http://localhost:4566 lambda add-permission --function-name FetchNewsLambda --statement-id AllowEventBridgeInvoke --action lambda:InvokeFunction --principal events.amazonaws.com --source-arn arn:aws:events:us-east-1:000000000000:rule/FetchNewsSchedule --no-cli-pager

      - Verify connection
      aws --profile localstack --endpoint-url http://localhost:4566 events list-targets-by-rule --rule FetchNewsSchedule --no-cli-pager


5. API Gateway (For GetNewsLambda function to be get called we will expose the http endpoints for GET /news, GET /news/{id})

   # Check whether API Gateway already has an API created.
    
    aws --profile localstack --endpoint-url http://localhost:4566 apigateway get-rest-apis --no-cli-pager

   # Create REST API
   aws --profile localstack --endpoint-url http://localhost:4566 apigateway create-rest-api --name NewsAppAPI --description "REST API for News App" --endpoint-configuration types=REGIONAL --no-cli-pager

     - It's is just an API Gateway REST API, not a complete API with GET methods.
     - Think of it as a Empty API Container
     - You will get these:

         - API ID: 8vea5clnt9
         - Root Resource ID: b8ptuqnmqp  (It tells the parent path like '/')
             - When we created NewsAppAPI, API Gateway automatically created this root resource.

   # We need to configure:

      1. Resources (paths):
         - /news
           aws --profile localstack --endpoint-url http://localhost:4566 apigateway create-resource --rest-api-id 8vea5clnt9 --parent-id b8ptuqnmqp --path-part news --no-cli-pager

           Reponse: {
               "id": "cnbsqei8cc",  // This is resource id of /news
               "parentId": "b8ptuqnmqp",
               "pathPart": "news",
               "path": "/news"
           }

         - /news/{id}   (cnbsqei8cc --> This id is the resource id of /news and /news{id} is child resource of that)
 
           aws --profile localstack --endpoint-url http://localhost:4566 apigateway create-resource --rest-api-id 8vea5clnt9 --parent-id cnbsqei8cc --path-part '{id}' --no-cli-pager


           Response:{
               "id": "nru1olf4fv",
               "parentId": "cnbsqei8cc",
               "pathPart": "{id}",
               "path": "/news/{id}"
            }
      2. HTTP methods:
         - GET /news (We'll tell API Gateway to accept HTTP GET requests on /news.)

           aws --profile localstack --endpoint-url http://localhost:4566 apigateway put-method --rest-api-id 8vea5clnt9 --resource-id cnbsqei8cc --http-method GET --authorization-type NONE --no-cli-pager

           Response: {
               "httpMethod": "GET",
               "authorizationType": "NONE",
               "apiKeyRequired": false
           }

         - GET /news/{id} (Run this command to allow GET requests on the new resource:)

           aws --profile localstack --endpoint-url http://localhost:4566 apigateway put-method --rest-api-id 8vea5clnt9 --resource-id nru1olf4fv --http-method GET --authorization-type NONE --no-cli-pager

            Response:{
               "httpMethod": "GET",
               "authorizationType": "NONE",
               "apiKeyRequired": false
            }

      3. Lambda integration:
           # Connect /news GET method to GetNewsLambda.

           aws --profile localstack --endpoint-url http://localhost:4566 apigateway put-integration --rest-api-id 8vea5clnt9 --resource-id cnbsqei8cc --http-method GET --type AWS_PROXY --integration-http-method POST --uri arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:000000000000:function:GetNewsLambda/invocations --no-cli-pager

           # Connect /news/{id} to GetNewsLambda

           aws --profile localstack --endpoint-url http://localhost:4566 apigateway put-integration --rest-api-id 8vea5clnt9 --resource-id nru1olf4fv --http-method GET --type AWS_PROXY --integration-http-method POST --uri arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:000000000000:function:GetNewsLambda/invocations --no-cli-pager

           Response:{
               "type": "AWS_PROXY",
               "httpMethod": "POST",
               "uri": "arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:000000000000:function:GetNewsLambda/invocations",
               "passthroughBehavior": "WHEN_NO_MATCH",
               "timeoutInMillis": 29000,
               "cacheNamespace": "nru1olf4fv",
               "cacheKeyParameters": [],
               "responseTransferMode": "BUFFERED"
            }

           # Give API Gateway permission to invoke Lambda GetNewsLambda (/news)

            aws --profile localstack --endpoint-url http://localhost:4566 lambda add-permission --function-name GetNewsLambda --statement-id AllowAPIGatewayInvokeNews --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn arn:aws:execute-api:us-east-1:000000000000:8vea5clnt9/*/GET/news --no-cli-pager
            
            
            Response:{
               "Statement": "{\"Sid\": \"AllowAPIGatewayInvokeNews\", \"Effect\": \"Allow\", \"Action\": \"lambda:InvokeFunction\", \"Resource\": \"arn:aws:lambda:us-east-1:000000000000:function:GetNewsLambda\", \"Principal\": {\"Service\": \"apigateway.amazonaws.com\"}, \"Condition\": {\"ArnLike\": {\"AWS:SourceArn\": \"arn:aws:execute-api:us-east-1:000000000000:8vea5clnt9/*/GET/news\"}}}"
            }

            # Give API Gateway permission to invoke Lambda GetNewsLambda (/news/{id})

              aws --profile localstack --endpoint-url http://localhost:4566 lambda add-permission --function-name GetNewsLambda --statement-id AllowAPIGatewayInvokeNewsById --action lambda:InvokeFunction --principal apigateway.amazonaws.com --source-arn arn:aws:execute-api:us-east-1:000000000000:8vea5clnt9/*/GET/news/* --no-cli-pager
            
            
               Response:{
               "Statement": "{\"Sid\": \"AllowAPIGatewayInvokeNewsById\", \"Effect\": \"Allow\", \"Action\": \"lambda:InvokeFunction\", \"Resource\": \"arn:aws:lambda:us-east-1:000000000000:function:GetNewsLambda\", \"Principal\": {\"Service\": \"apigateway.amazonaws.com\"}, \"Condition\": {\"ArnLike\": {\"AWS:SourceArn\": \"arn:aws:execute-api:us-east-1:000000000000:8vea5clnt9/*/GET/news/*\"}}}"
            }



           # What are we configuring?
            - AWS_PROXY: API Gateway passes the HTTP request to Lambda using Lambda proxy integration.
            - integration-http-method POST: API Gateway invokes Lambda using POST internally, even though the user's HTTP method is GET.
            - GetNewsLambda: The Lambda function that will execute.

           # Flow becomes

           User → GET /news → API Gateway → GetNewsLambda → DynamoDB 


      4. Deployment:
         - Deploy the API to a stage (for example, dev) to get an executable URL.

         aws --profile localstack --endpoint-url http://localhost:4566 apigateway create-deployment --rest-api-id 8vea5clnt9 --stage-name dev --description "Initial News API deployment" --no-cli-pager

        - Note: You can also redeploy as many times as you want using the same command. 

         Response:{
            "id": "pduw0i",
            "description": "Initial News API deployment",
            "createdDate": "2026-12-29T13:24:45.086118+05:30"
         }

      5. Test GET /news

         Invoke-RestMethod -Method GET -Uri "http://localhost:4566/restapis/8vea5clnt9/dev/_user_request_/news"


      6. Test GET /news{id}
          
         Invoke-RestMethod -Method GET -Uri "http://localhost:4566/restapis/8vea5clnt9/dev/_user_request_/news/016205fa9eb9c52337a6d9c664276f4016e932430587c98ca0734682506946ab"



