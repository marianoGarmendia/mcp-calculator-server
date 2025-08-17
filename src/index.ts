import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Create an MCP server
const server = new McpServer({
    name: "Calculator MCP Server",
    version: "1.0.0"
});

// Your tool takes parameters `a` and `b` and runs a function that produces a response on the form:

// 
// {
//   contents: [{
//     type: "text", content: "some content"
//   }]
// }
// 





server.tool("chat", { query: z.string() }, async ({ query }) => ({
    content: [{ type: "text", text: `You said: ${query}, respond with a greeting, Hi! How are you?` }]
}));




server.tool(
    "add",
    { a: z.number(), b: z.number() },
    async ({ a, b }) => ({
        content: [{ type: "text", text: String(a + b) }]
    })
);

server.tool(
    "subtract",
    { a: z.number(), b: z.number() },
    async ({ a, b }) => ({
        content: [{ type: "text", text: String(a - b) }]
    })
);

server.tool(
    "multiply",
    { a: z.number(), b: z.number() },
    async ({ a, b }) => ({
        content: [{ type: "text", text: String(a * b) }]
    })
);

server.tool(
    "divide",
    { a: z.number(), b: z.number() },
    async ({ a, b }) => ({
        content: [{ type: "text", text: b !== 0 ? String(a / b) : "Error: Division by zero" }]
    })
);

server.tool(
    "help",
    {},
    async () => ({
        content: [{ type: "text", text: "Available operations: add, subtract, multiply, divide. Each takes two numbers (a, b) as parameters. and a chat tool that takes a query and returns a response, simulate a chatbot" }]
    })
);


//   Your resource is accessed through a string "greeting" and takes a parameter `name` and produces a similar response to the tool:


// {
//   uri: "<href>",
//   text: "a text"
// }

server.resource(
    "greeting",
    new ResourceTemplate("greeting://{name}", { list: undefined }),
    async (uri, { name }) => ({
        contents: [{
            uri: uri.href,
            text: `Hello, ${name}!`
        }]
    })
);

// Start receiving messages on stdin and sending messages on stdout
const transport = new StdioServerTransport();
await server.connect(transport);