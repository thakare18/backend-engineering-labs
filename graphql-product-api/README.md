# GraphQL Product API

A small marketplace API built with Node.js and GraphQL Yoga. List products, look up one product by ID, or rename it. Products live in memory and reset when the server restarts.

## Run locally

From this folder, with Node.js 22 or later installed, run:

```sh
npm ci
npm start
```

Open [GraphiQL](http://localhost:4000/graphql). Paste and run each example separately. To see the change, run the query again after the mutation.

```graphql
query ReadMouse {
  product(id: "p2") {
    name
    price
  }
}
```

```graphql
mutation RenameMouse {
  renameProduct(id: "p2", newName: "Wireless Mouse") {
    id
    name
  }
}
```

## Files

| File | Purpose |
| --- | --- |
| `src/typeDefs.js` | Defines product fields and available operations. |
| `src/resolvers.js` | Looks up products and validates name changes. |
| `src/products.js` | Holds the sample catalog with prices in INR. |
| `src/server.js` | Connects the schema and resolvers to the HTTP server. |
