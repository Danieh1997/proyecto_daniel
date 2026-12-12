import json
from django.conf import settings
from django.contrib.auth import authenticate
from django.core.exceptions import ValidationError
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Producto

CAMPOS = ['nombre', 'descripcion', 'precio', 'stock', 'disponible']


def producto_a_dict(p):
    """Convierte un Producto en un diccionario para devolverlo como JSON."""
    return {
        'id': p.id,
        'nombre': p.nombre,
        'descripcion': p.descripcion,
        'precio': str(p.precio),
        'stock': p.stock,
        'disponible': p.disponible,
        'fecha_creacion': p.fecha_creacion.isoformat(),
    }


def leer_json(request):
    """Lee el cuerpo de la petición. Devuelve None si no es un JSON válido."""
    try:
        datos = json.loads(request.body)
    except json.JSONDecodeError:
        return None
    return datos if isinstance(datos, dict) else None


# ---------- Página HTML ----------
def pagina_productos(request):
    productos = Producto.objects.all().order_by('id')
    return render(request, 'productos/lista.html', {'productos': productos})


# ---------- API REST ----------
@csrf_exempt
@require_http_methods(['GET', 'POST'])
def lista_productos(request):
    # GET -> listar todos
    if request.method == 'GET':
        productos = Producto.objects.all().order_by('id')
        return JsonResponse([producto_a_dict(p) for p in productos], safe=False)

    # POST -> crear uno nuevo
    datos = leer_json(request)
    if datos is None:
        return JsonResponse({'error': 'JSON no válido'}, status=400)

    producto = Producto(**{k: v for k, v in datos.items() if k in CAMPOS})
    try:
        producto.full_clean()          # valida con las reglas del modelo
    except ValidationError as e:
        return JsonResponse({'errores': e.message_dict}, status=400)
    producto.save()
    return JsonResponse(producto_a_dict(producto), status=201)


@csrf_exempt
@require_http_methods(['GET', 'PUT', 'PATCH', 'DELETE'])
def detalle_producto(request, id):
    try:
        producto = Producto.objects.get(pk=id)
    except Producto.DoesNotExist:
        return JsonResponse({'error': 'Producto no encontrado'}, status=404)

    # GET -> ver uno
    if request.method == 'GET':
        return JsonResponse(producto_a_dict(producto))

    # DELETE -> eliminar
    if request.method == 'DELETE':
        producto.delete()
        return JsonResponse({'mensaje': f'Producto {id} eliminado'})

    # PUT / PATCH -> actualizar
    datos = leer_json(request)
    if datos is None:
        return JsonResponse({'error': 'JSON no válido'}, status=400)

    for campo, valor in datos.items():
        if campo in CAMPOS:
            setattr(producto, campo, valor)
    try:
        producto.full_clean()
    except ValidationError as e:
        return JsonResponse({'errores': e.message_dict}, status=400)
    producto.save()
    return JsonResponse(producto_a_dict(producto))
@csrf_exempt
@require_http_methods(['POST'])
def login_api(request):
    datos = leer_json(request)
    if datos is None:
        return JsonResponse({'error': 'JSON no válido'}, status=400)

    usuario = authenticate(username=datos.get('username'),
                           password=datos.get('password'))
    if usuario is None:
        return JsonResponse({'error': 'Usuario o contraseña incorrectos'}, status=401)

    return JsonResponse({'token': settings.API_TOKEN, 'usuario': usuario.username})