import time

from django.conf import settings
from django.http import JsonResponse


class RegistroPeticionesMiddleware:
    """Escribe en la terminal cada petición: método, ruta, código y tiempo."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        inicio = time.time()
        response = self.get_response(request)
        ms = (time.time() - inicio) * 1000
        print(f'[REGISTRO] {request.method} {request.path} -> '
              f'{response.status_code} ({ms:.1f} ms)')
        return response


class TokenApiMiddleware:
    """Protege la API: para crear, modificar o borrar hace falta el token."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith('/api/') and request.path != '/api/login/' and request.method != 'GET':
            token = request.headers.get('Authorization')
            if token != f'Token {settings.API_TOKEN}':
                return JsonResponse({'error': 'No autorizado'}, status=401)
        return self.get_response(request)