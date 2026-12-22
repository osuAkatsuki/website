import { once } from "node:events";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { text } from "node:stream/consumers";

const toRequest = async (message: IncomingMessage) => {
  const { method = "GET", url = "/", headers } = message;
  return new Request(`http://api.test${url}`, {
    method,
    headers: { cookie: headers.cookie ?? "", "content-type": headers["content-type"] ?? "" },
    ...(method !== "GET" && { body: await text(message) }),
  });
};

/** Answers requests over HTTP. For null, the connection ends without an answer. Without a port, it takes a free one. */
export const listen = async (answer: (request: Request) => Promise<Response | null>, port = 0) => {
  const server = createServer((message, response) => {
    toRequest(message)
      .then(answer)
      .then(async (answered) => {
        if (!answered) {
          message.socket.destroy();
          return;
        }
        // Setting the Connection header keeps Node from sending a Keep-Alive timeout hint, which the services don't
        // send either. Clients that get no hint use their own idle timeout.
        response.writeHead(answered.status, { "content-type": "application/json", connection: "keep-alive" });
        response.end(await answered.text());
      })
      .catch((error: unknown) => {
        response.writeHead(500).end(String(error));
      });
  });
  // Like the services, it keeps idle connections for longer than the website does.
  server.keepAliveTimeout = 2 * 60 * 60 * 1000;
  let openConnections = 0;
  server.on("connection", (connection) => {
    openConnections += 1;
    connection.on("close", () => {
      openConnections -= 1;
    });
  });
  server.listen(port, "127.0.0.1");
  await once(server, "listening");
  return {
    origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    openConnections: () => openConnections,
    stop: () => {
      server.close();
      server.closeAllConnections();
    },
  };
};
