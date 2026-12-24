from pathlib import Path

PAGE = Path(__file__).with_name('index.html').read_bytes()

def app(environ, start_response):
    path = environ.get('PATH_INFO', '/')
    method = environ.get('REQUEST_METHOD', 'GET')
    if method not in ('GET', 'HEAD'):
        status, content, mime = '405 Method Not Allowed', b'', 'text/plain'
    elif path in ('/', '/index.html'):
        status, content, mime = '200 OK', PAGE, 'text/html; charset=utf-8'
    elif path == '/health':
        status, content, mime = '200 OK', b'{"ok":true}', 'application/json'
    else:
        status, content, mime = '404 Not Found', b'', 'text/plain'
    start_response(status, [('Content-Type', mime), ('Content-Length', str(len(content))),
                            ('Cache-Control', 'no-cache'), ('Referrer-Policy', 'no-referrer'),
                            ('X-Content-Type-Options', 'nosniff'), ('X-Frame-Options', 'DENY')])
    return [] if method == 'HEAD' else [content]
