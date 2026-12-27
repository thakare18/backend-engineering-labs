export const typeDefs = `
  type Product {
    id: ID!
    name: String!
    price: Int!
  }

  type Query {
    products: [Product!]!
    product(id: ID!): Product
  }

  type Mutation {
    renameProduct(id: ID!, newName: String!): Product!
  }
`;
