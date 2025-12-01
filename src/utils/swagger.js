import swaggerAutogen from "swagger-autogen";

const doc = {
  info: {
    title: 'API Documentation'
  },
  host: 'localhost:3000'
}

const outputFile = '../../swagger-docs/swagger-autogen-docs.json';

const endpoints = [
  '../app.js',
];

swaggerAutogen()(outputFile, endpoints, doc);