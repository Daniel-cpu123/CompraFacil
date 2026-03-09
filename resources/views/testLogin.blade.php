<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Login API</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" href="/css/testLogin.css">
</head>
<body>

<h2>Login (API)</h2>

<form id="loginForm">

    <label>Usuario</label>
    <input
        id="correo"
        type="email"
        placeholder="user1@mail.com"
        required
    >

    <label>Contraseña</label>
    <input
        id="password"
        type="password"
        placeholder="123"
        required
    >

    <button type="submit">Iniciar sesión</button>
</form>

<h3>Respuesta (JSON)</h3>
<pre id="output"></pre>

<hr>

<h3>Probar /api/me</h3>
<button id="meBtn" type="button">Consultar</button>
<pre id="meOut"></pre>

<script src="/js/testLogin.js"></script>
</body>
</html>