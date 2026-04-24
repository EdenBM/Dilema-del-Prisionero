API PHP + MySQL para dpi_events (alternativa a Supabase)
=======================================================

1) Base de datos
   - Abre phpMyAdmin y selecciona la base (por ejemplo: dilema-prisionero).
   - Pestaña SQL → pega y ejecuta el contenido de mysql_schema.sql.

2) Configuración PHP
   - Copia config.example.php a config.php (no subas config.php a git si contiene secretos).
   - Rellena db_host, db_port (mira arriba en phpMyAdmin: si dice 127.0.0.1:3307, pon db_port => 3307), db_name, db_user, db_pass y api_secret (una cadena larga aleatoria; no dejes CAMBIA_ESTA_CLAVE_LARGA).

3) Apache (XAMPP)
   - Coloca la carpeta xampp-api donde Apache pueda servirla, o crea un alias.
   - Si tienes otra copia vieja en htdocs sin xampp-api, en este proyecto se usó un junction:
     C:\xampp\htdocs\trust-dpi-xampp-api  →  …\trust-gh-pages\xampp-api
     y TRUST_MYSQL_API_BASE = http://localhost/trust-dpi-xampp-api
   - Otra URL típica: http://localhost/modular/trust-gh-pages/xampp-api (si sirves todo el repo).
   - Prueba en el navegador: no debería dar error 404 en dpi_fetch.php (devolverá JSON de error si falta secret; eso confirma que PHP corre).

4) Front-end (misma carpeta del estudio)
   - Edita js/config/trustMysql.js:
     TRUST_MYSQL_API_BASE = "http://localhost/.../xampp-api"   (sin barra final)
     TRUST_MYSQL_API_SECRET = "la misma cadena que api_secret en config.php"
   - Recarga index.html y admin.html.

5) CORS
   - _bootstrap.php envía Access-Control-Allow-Origin: * para que el front en file:// o otro puerto pueda llamar a la API si abres la página desde ahí. En producción restringe el origen si lo necesitas.

6) Panel admin (admin.html)
   - Si MySQL está activo (BASE + SECRET no vacíos), la lista y los CSV salen de MySQL sin iniciar sesión en Supabase en esa página.

Archivos:
  - dpi_insert.php (POST JSON; opcional display_name para mostrar nombre en el panel)
  - dpi_fetch.php (GET; respuesta incluye "names": { user_id: display_name })
  - dpi_delete_user.php (POST JSON secret + user_id; borra eventos y nombre)

Migración: si ya tenías dpi_events, ejecuta solo el bloque CREATE TABLE dpi_player_names de mysql_schema.sql en phpMyAdmin.
