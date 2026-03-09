<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\Usuarios;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'correo'   => 'required|email',
            'password' => 'required|string',
        ]);

        $user = Usuarios::where('correo', $data['correo'])->first();

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json([
                'message' => 'Credenciales incorrectas'
            ], 401);
        }

        $token = $user->createToken('api')->plainTextToken;

        return response()->json([
            'token' => $token,
            'usuario' => [
                'id_usuario'   => $user->id_usuario,
                'nombre'       => $user->nombre,
                'correo'       => $user->correo,
                'rol'          => optional($user->rol)->nombre,
                'estado'       => optional($user->estado)->nombre,
                'departamento' => optional($user->departamento)->nombre,
            ]
        ]);
    }

    public function me(Request $request)
    {
        return response()->json(
            $request->user()->load(['rol', 'estado', 'departamento'])
        );
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Sesión cerrada correctamente'
        ]);
    }
}