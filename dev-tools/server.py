"""Loopback-only static server with information editing and CoolProp endpoints."""

import json
import os
import re
import secrets
import tempfile
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
INFORMATION = ROOT / 'information.md'
ORIGIN = 'http://127.0.0.1:8000'
TOKEN = secrets.token_urlsafe(32)


class DevelopmentHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.headers.get('Host') != urlsplit(ORIGIN).netloc:
            self.send_error(403)
            return
        if urlsplit(self.path).path in ('/', '/index.html'):
            html = (ROOT / 'index.html').read_text(encoding='utf-8')
            assets = (f'<meta name="scubagas-dev-token" content="{TOKEN}">'
                      '<link rel="stylesheet" href="/dev-tools/editor.css">'
                      '<script src="/dev-tools/editor.js" defer></script>'
                      '<link rel="stylesheet" href="/dev-tools/coolprop/model.css">'
                      '<script src="/dev-tools/coolprop/model.js" defer></script>')
            data = html.replace('</head>', assets + '\n</head>', 1).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        else:
            super().do_GET()

    def do_POST(self):
        if (self.path not in ('/__dev/information', '/__dev/coolprop', '/__dev/coolprop-density') or
                self.headers.get('Host') != urlsplit(ORIGIN).netloc or
                self.headers.get('Origin') != ORIGIN or
                self.headers.get('X-Scubagas-Dev-Token') != TOKEN or
                self.headers.get('Content-Type') != 'application/json'):
            self.send_error(403)
            return
        if self.path in ('/__dev/coolprop', '/__dev/coolprop-density'):
            self.coolprop_properties()
            return
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 1_000_000:
                raise ValueError('Invalid request size.')
            payload = json.loads(self.rfile.read(size))
            topic, original, body = (payload[key] for key in ('topic', 'original', 'body'))
            if not all(isinstance(value, str) for value in (topic, original, body)):
                raise ValueError('Invalid Markdown edit.')
            if re.search(r'^## ', body, re.MULTILINE):
                raise ValueError('Use subheadings (###) within a topic.')
            text = INFORMATION.read_text(encoding='utf-8')
            headings = list(re.finditer(r'^## (.+)$', text, re.MULTILINE))
            matches = [index for index, heading in enumerate(headings) if heading.group(1) == topic]
            if len(matches) != 1:
                raise ValueError('Topic not found or duplicated.')
            index = matches[0]
            start = headings[index].end()
            end = headings[index + 1].start() if index + 1 < len(headings) else len(text)
            if text[start:end].strip() != original:
                self.send_json(409, {'error': 'This topic changed on disk. Reopen it before editing again.'})
                return
            updated = text[:start] + '\n\n' + body.strip() + ('\n\n' if end < len(text) else '\n') + text[end:]
            # Replace atomically so a failed write cannot truncate the source.
            with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=ROOT, delete=False) as handle:
                temporary = Path(handle.name)
                handle.write(updated)
            try:
                os.chmod(temporary, INFORMATION.stat().st_mode & 0o777)
                os.replace(temporary, INFORMATION)
            finally:
                temporary.unlink(missing_ok=True)
            self.send_json(200, {'saved': True})
        except (ValueError, KeyError, TypeError) as error:
            self.send_json(400, {'error': str(error)})
        except OSError:
            self.send_json(500, {'error': 'Could not save information.md.'})

    def coolprop_properties(self):
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 16_384:
                raise ValueError('Invalid request size.')
            payload = json.loads(self.rfile.read(size))
            if not isinstance(payload, dict):
                raise ValueError('Invalid property request.')
            if self.path == '/__dev/coolprop-density':
                from coolprop.calculator import calculate_density_model
                self.send_json(200, calculate_density_model(**payload))
                return
            if not isinstance(payload.get('pressures_pa'), list):
                raise ValueError('Invalid property request.')
            if not 1 <= len(payload['pressures_pa']) <= 100:
                raise ValueError('Provide between 1 and 100 pressure samples.')
            from coolprop.calculator import calculate_properties
            self.send_json(200, calculate_properties(**payload))
        except ImportError:
            self.send_json(503, {'error': 'CoolProp is unavailable. Start the server using the CoolProp virtual environment.'})
        except (ValueError, KeyError, TypeError, RuntimeError) as error:
            self.send_json(400, {'error': str(error)})

    def send_json(self, status, payload):
        data = json.dumps(payload).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    print(f'ScubaGas development server: {ORIGIN}/', flush=True)
    HTTPServer(('127.0.0.1', 8000), DevelopmentHandler).serve_forever()
