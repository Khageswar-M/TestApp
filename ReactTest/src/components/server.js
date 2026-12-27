import express from "express";
import React from "react";
import { renderToString } from "react-dom/server";
import ServerSideRendering from "./SSR/ServerSideRendering";
const app = express();

app.get("/ssr", async (req, res) => {
  try {
    const response = await fetch(
      "http://localhost:8089/api/v1/test"
    );

    const products = await response.json();

    const html = renderToString(
      <ServerSideRendering products={products} />
    );

    res.send(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />
          <title>SSR Products</title>
        </head>

        <body>
          <div id="root">${html}</div>
        </body>
      </html>
    `);

  } catch (error) {
    console.error(error);

    res.status(500).send(
      "Failed to render products"
    );
  }
});

app.listen(3000, () => {
  console.log("SSR server running on http://localhost:3000");
});