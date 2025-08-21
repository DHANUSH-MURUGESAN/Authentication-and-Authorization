const express = require('express')  // Import Express framework
const http = require('http')
const router = require('./routes/routes')

const app = express();

app.use(express.json());
// express.json() parses incoming JSON requests. Converts JSON string from client into a JavaScript object and stores it in req.body
app.use(router);
const server = http.createServer(app); // Create an HTTP server using the express()

module.exports = server;