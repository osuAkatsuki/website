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
        response.writeHead(answered.status, { "content-type": "application/json" });
        response.end(await answered.text());
      })
      .catch((error: unknown) => {
        response.writeHead(500).end(String(error));
      });
  });
  server.listen(port, "127.0.0.1");
  await once(server, "listening");
  return {
    origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    stop: () => {
      server.close();
      server.closeAllConnections();
    },
  };
};
