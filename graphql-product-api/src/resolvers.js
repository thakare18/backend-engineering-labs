import { GraphQLError } from "graphql";
import { products } from "./products.js";

const findProduct = (id) => products.find((product) => product.id === id);

export const resolvers = {
  Query: {
    products: () => products,
    product: (_, { id }) => findProduct(id) ?? null
  },
  Mutation: {
    renameProduct: (_, { id, newName }) => {
      const product = findProduct(id);
      if (!product) throw new GraphQLError("Product not found.");

      const name = newName.trim();
      if (!name) throw new GraphQLError("Product name cannot be blank.");

      product.name = name;
      return product;
    }
  }
};
