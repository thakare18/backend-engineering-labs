import { createServer } from "node:http";
import { createSchema, createYoga } from "graphql-yoga";
import { typeDefs } from "./typeDefs.js";
import { resolvers } from "./resolvers.js";

const schema = createSchema({ typeDefs, resolvers });
const server = createServer(createYoga({ schema }));
const port = Number(process.env.PORT ?? 4000);

server.listen(port, () => {
  console.log(`GraphQL API running at http://localhost:${server.address().port}/graphql`);
});
