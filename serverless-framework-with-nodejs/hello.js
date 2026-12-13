// AWS calls the exported function named "handler".
// The event contains request details such as headers and body.
// This small example returns a fixed message, so it does not read the event.
module.exports.handler = async (event) => {
  // Return the HTTP response that API Gateway sends to the caller.
  return {
    // 200 means the request succeeded.
    statusCode: 200,
    headers: {
      // Tell the caller that the response body is JSON.
      "Content-Type": "application/json",
    },
    // Convert the message object into a JSON string for the response body.
    body: JSON.stringify({ message: "Hello from Youtube Demo API" }),
  };
};
