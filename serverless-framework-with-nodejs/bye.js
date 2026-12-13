// This second handler follows the same structure as hello.js.
// serverless.yml connects this function to GET /bye.
module.exports.handler = async (event) => {
  // The request event is available here, but this fixed response does not use it.
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
    },
    // Send the goodbye message as a JSON response body.
    body: JSON.stringify({ message: "Bye from Youtube Demo App" }),
  };
};
