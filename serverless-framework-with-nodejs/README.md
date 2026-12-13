# Serverless Framework with Node.js — Revise and Practice


This project follows the video's workflow: write functions locally, describe them in `serverless.yml`, and deploy them to AWS. It includes the two functions demonstrated in the video.

**Version note:** The video uses Serverless Framework 3 and `nodejs18.x`. These files retain that setup for revision. Before deploying today, check the [AWS supported runtimes]

## 1. Why use Serverless Framework?

Writing one small function in the AWS console is manageable. A larger application can have many functions, each with its own code and settings.

The framework lets us:

- Write code in a local editor such as Visual Studio Code.
- Keep function settings in one configuration file.
- Deploy functions and their HTTP triggers with a command.
- Add or remove functions by changing the configuration and deploying again.

Serverless Framework is the deployment tool. AWS Lambda is the service that runs the functions in this example. The video also shows that the framework has integrations for other cloud providers.

## 2. Install the framework

You need Node.js and npm on your computer.

The video installs the Serverless command-line tool. To select the same major version used in the video:

```bash
npm install -g serverless@3
```

Open a terminal in the project folder. The commands below use Bash, which is also available through Git Bash on Windows.

## 3. Create a project

The instructor first creates an empty folder and opens it in Visual Studio Code:

```bash
mkdir my-apis
cd my-apis
code .
```

Running the following command opens the framework's interactive setup:

```bash
serverless
```

In the video, the instructor selects **AWS - Node.js - HTTP API**, names the generated project, and declines immediate deployment. The generated files help explain the structure.

The instructor then writes the configuration and handlers manually. The files in this folder follow that manual example, so you do not need to generate another template to read them.

## 4. Files in this folder

```text
serverless-framework-with-nodejs/
├── README.md       # Notes, commands and explanations
├── serverless.yml  # AWS settings, functions and HTTP routes
├── hello.js        # Function used by GET /hello
├── bye.js          # Function used by GET /bye
└── .gitignore      # Keeps generated files and local credentials out of Git
```

Read `hello.js` first, then `serverless.yml`, and finally `bye.js`.

## 5. Write a Lambda handler

The instructor creates `hello.js` and exports a function named `handler`:

```javascript
module.exports.handler = async (event) => {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message: "Hello from Youtube Demo API" }),
  };
};
```

| Part | Simple meaning |
| --- | --- |
| `module.exports.handler` | Makes this function available for Lambda to call. |
| `async` | Defines an asynchronous function. |
| `event` | Contains information about the request, such as headers and body. This example does not need to read it. |
| `return` | Sends the response back to the caller. |
| `statusCode: 200` | Says the request succeeded. |
| `Content-Type` | Says the response body contains JSON. |
| `JSON.stringify(...)` | Converts the JavaScript object into the response body string. |

The complete file has simple comments explaining these parts: [hello.js](./hello.js).

## 6. Describe the service in YAML

The first function's configuration is:

```yaml
service: youtube-api
frameworkVersion: '3'

provider:
  name: aws
  runtime: nodejs18.x
  region: ap-south-1

functions:
  youtubeHelloFn:
    handler: hello.handler
    events:
      - httpApi:
          path: /hello
          method: GET
```

| Setting | What it means |
| --- | --- |
| `service` | Name of this application/service. |
| `frameworkVersion` | Framework major version used by this project. |
| `provider.name` | Cloud provider: AWS in this example. |
| `provider.runtime` | Node.js runtime selected for the functions. |
| `provider.region` | AWS region. `ap-south-1` is Mumbai. |
| `functions` | Functions the framework should deploy. |
| `youtubeHelloFn` | Name used for this function in the configuration. |
| `handler: hello.handler` | Load `hello.js` and call its exported `handler` function. |
| `events` | Events that can start the function. |
| `httpApi` | Configure an HTTP API trigger through API Gateway. |
| `path` | URL path that starts this function. |
| `method` | HTTP method accepted by the route. |

For `hello.handler`, the part before the dot is the filename without `.js`. The part after the dot is the exported function name. If the export were named `abc`, this value would be `hello.abc`.

YAML indentation matters. Both function names must be at the same indentation level under `functions`. The instructor encounters and corrects an indentation error when adding the second function.

## 7. Give the deployment tool AWS access

The video opens AWS IAM, creates a user, and generates an access key and secret access key. These credentials let the framework make changes in the AWS account.

For the demonstration, the instructor attaches `AdministratorAccess`. He also notes that more specific access would be appropriate for the services being used. That broad demo permission is not a required property of the framework.

The video sets these two environment variables in the terminal:

```bash
export AWS_ACCESS_KEY_ID="YOUR_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="YOUR_SECRET_ACCESS_KEY"
```

The values above are placeholders. Enter your own credentials locally; do not put real keys in the source files or README.

## 8. Deploy the first function

With the first-function configuration and AWS access set up, the video runs:

```bash
serverless deploy
```

The shorter command shown in the video is:

```bash
sls deploy
```

These are two forms of the same deployment command; you do not need to run both.

During deployment, the framework:

1. Packages the application into a ZIP under `.serverless/`.
2. Generates a CloudFormation template.
3. Uses CloudFormation to create or update the AWS resources.
4. Deploys the Lambda function and its API Gateway trigger.
5. Prints the HTTP endpoint after deployment succeeds.

Open the printed `/hello` URL. The demonstrated response is:

```json
{
  "message": "Hello from Youtube Demo API"
}
```

In the AWS Lambda console, the instructor checks the deployed function, its API Gateway trigger, and the uploaded code. The function name combines the service name, stage and configured function name, such as `youtube-api-dev-youtubeHelloFn`.

## 9. Add a second function

The instructor creates `bye.js` with the same response structure and changes the message to a goodbye response.

Add this second entry under `functions`, aligned with `youtubeHelloFn`:

```yaml
  youtubeByeFn:
    handler: bye.handler
    events:
      - httpApi:
          path: /bye
          method: GET
```

The included [serverless.yml](./serverless.yml) already contains both function entries, and [bye.js](./bye.js) contains the second handler.

Deploy again:

```bash
serverless deploy
```

The deployment now has two routes:

| Request | Function | Response message |
| --- | --- | --- |
| `GET /hello` | `hello.handler` | `Hello from Youtube Demo API` |
| `GET /bye` | `bye.handler` | `Bye from Youtube Demo App` |

The instructor opens the `/bye` URL and checks that the second Lambda function appears in AWS.

## 10. Remove a function through configuration

The final demonstration removes the `youtubeHelloFn` entry from `serverless.yml` and deploys again:

```bash
serverless deploy
```

The framework updates the CloudFormation stack. The `/hello` function and its route are removed, while `/bye` remains. Refreshing the old `/hello` URL returns a not-found response.

For revision, this folder retains both functions. To repeat the video's removal step, remove the entire `youtubeHelloFn` block from your configuration before redeploying. Deleting only the JavaScript file is not the step demonstrated.

## 11. Main takeaway

Write function code locally, connect it to routes in `serverless.yml`, and deploy the configuration. Adding or removing a configured function changes the deployed application on the next deployment.

The video ends by showing the framework's examples, cloud-provider integrations and YAML reference. Profiles and deeper stage configuration are mentioned as later topics rather than implemented in this lesson.

