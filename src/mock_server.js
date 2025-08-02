#!/usr/bin/env node

const http = require('http');
const url = require('url');
const { mockChatHistory } = require('./mock_data');

const PORT = process.env.PORT || 3000;

// モックサーバー
const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json');
    
    console.log(`${req.method} ${pathname}`);
    
    // ルーティング
    if (req.method === 'GET') {
        switch (pathname) {
            case '/':
                res.writeHead(200);
                res.end(JSON.stringify({
                    service: 'pptr-gpt mock server',
                    version: '1.0.0',
                    endpoints: ['/chat.history', '/history', '/ask']
                }));
                break;
                
            case '/chat.history':
            case '/history':
                res.writeHead(200);
                res.end(JSON.stringify(mockChatHistory));
                break;
                
            case '/ask':
                res.writeHead(200);
                res.end(JSON.stringify({
                    message: 'This endpoint requires POST method',
                    example: {
                        method: 'POST',
                        body: { question: 'Your question here' }
                    }
                }));
                break;
                
            default:
                res.writeHead(404);
                res.end(JSON.stringify({ error: 'Not found' }));
        }
    } else if (req.method === 'POST' && pathname === '/ask') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                res.writeHead(200);
                res.end(JSON.stringify({
                    question: data.question || data.message,
                    answer: 'This is a mock response from pptr-gpt',
                    timestamp: new Date().toISOString()
                }));
            } catch (error) {
                res.writeHead(400);
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
    } else if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
    } else {
        res.writeHead(405);
        res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
});

server.listen(PORT, () => {
    console.log(`
=================================
pptr-gpt Mock Server
=================================
Server running at http://localhost:${PORT}

Available endpoints:
- GET  /                 Server info
- GET  /chat.history     Get chat history
- GET  /history          Get chat history (alias)
- POST /ask              Ask a question

This is a mock server for testing ThreadVault.
=================================
    `);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});