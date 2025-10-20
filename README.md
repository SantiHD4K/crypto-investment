# Crypto Investment Project

Este es un proyecto Laravel para seguimiento de criptomonedas favoritas.

## Requisitos previos

- PHP 8.1 o superior
- Composer
- MySQL

## Configuración inicial

1. Clonar el repositorio
2. Instalar dependencias:
```bash
composer install
```
3. Copiar el archivo .env.example a .env y configurar la base de datos
4. Generar clave de aplicación:
```bash
php artisan key:generate
```

## Migraciones

Para configurar la base de datos y almacenar las criptomonedas favoritas, ejecutar:

```bash
php artisan migrate
```

Esto creará las siguientes tablas:
- `favorite_cryptocurrencies`: Almacena las criptomonedas marcadas como favoritas
- `users`: Gestión de usuarios
- `user_favorites`: Relación entre usuarios y sus criptomonedas favoritas