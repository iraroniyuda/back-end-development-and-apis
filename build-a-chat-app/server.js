import http from 'http';
import fs from 'fs';
import WebSocket, { WebSocketServer } from 'ws';

const PORT = 3001;

const server = http.createServer((req, res) => {
    const pathname = new URL(
        req.url,
        'http://localhost'
    ).pathname;

    const routes = {
        '/': {
            file: './public/index.html',
            type: 'text/html'
        },
        '/index.html': {
            file: './public/index.html',
            type: 'text/html'
        },
        '/script.js': {
            file: './public/script.js',
            type: 'application/javascript'
        }
    };

    const route = routes[pathname];

    if (!route) {
        res.writeHead(404, {
            'Content-Type': 'text/plain'
        });
        return res.end('Not Found');
    }

    fs.readFile(route.file, (error, content) => {
        if (error) {
            res.writeHead(500, {
                'Content-Type': 'text/plain'
            });
            return res.end('Internal Server Error');
        }

        res.writeHead(200, {
            'Content-Type': route.type
        });

        res.end(content);
    });
});

const wss = new WebSocketServer({ server });

function broadcast(payload) {
    const message = JSON.stringify(payload);

    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

wss.on('connection', (socket, req) => {
    const username = new URL(
        req.url,
        'http://localhost'
    ).searchParams.get('username') || 'Anonymous';

    broadcast({
        type: 'system',
        text: `${username} joined`
    });

    socket.on('message', (rawMessage) => {
        try {
            const message = JSON.parse(
                rawMessage.toString()
            );

            if (
                typeof message.username !== 'string' ||
                typeof message.text !== 'string'
            ) {
                return;
            }

            broadcast({
                type: 'chat',
                username: message.username,
                text: message.text
            });
        } catch {
            // Ignore malformed JSON messages.
        }
    });

    socket.on('close', () => {
        broadcast({
            type: 'system',
            text: `${username} left`
        });
    });

    socket.on('error', (error) => {
        console.error(
            'WebSocket error:',
            error.message
        );
    });
});

server.listen(PORT, () => {
    console.log(
        'Chat server running at http://localhost:3001'
    );
});
