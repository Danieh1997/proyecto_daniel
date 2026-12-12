from django.urls import path
from . import views

urlpatterns = [
    path('productos/', views.pagina_productos, name='pagina_productos'),
    path('api/productos/', views.lista_productos, name='api_lista'),
    path('api/productos/<int:id>/', views.detalle_producto, name='api_detalle'),
    path('api/login/', views.login_api, name='api_login'),
]