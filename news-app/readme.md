# Process
![Process 1](image.png)


# Two triggers used in this project to invoke lambda functions.
1. - EventBridge triggers the Fetch News Lambda every 30 minutes.
2. - API Gateway triggers the API Lambda whenever someone requests news.

# Two lambda functions

1. Fetch News Lambda
       Scheduled trigger
       EventBridge → Lambda → RSS feeds → DynamoDB

    Runs automatically every 30 minutes.

2. API Lambda
       HTTP trigger
       API Gateway → Lambda → DynamoDB → JSON response

    Runs whenever an API request arrives.