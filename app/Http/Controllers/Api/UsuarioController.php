<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\Usuarios;

class UsuarioController extends Controller
{
    public function index()
    {
        return Usuarios::with(['rol', 'estado', 'departamento'])->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre'          => 'required|string|max:100',
            'correo'          => 'required|email|unique:usuario,correo',
            'password'        => 'required|string|min:6',
            'id_rol'          => 'required|exists:rol,id_rol',
            'id_estado'       => 'required|exists:estado_usuario,id_estado',
            'id_departamento' => 'required|exists:departamento,id_departamento',
        ]);

    
        $data['password'] = $data['password'];

        $user = Usuarios::create($data);

        return response()->json(
            $user->load(['rol', 'estado', 'departamento']),
            201
        );
    }

    public function show(Usuarios $usuario)
    {
        return response()->json(
            $usuario->load(['rol', 'estado', 'departamento'])
        );
    }

    public function update(Request $request, Usuarios $usuario)
    {
        $data = $request->validate([
            'nombre'          => 'sometimes|required|string|max:100',
            'correo'          => 'sometimes|required|email|unique:usuario,correo,' . $usuario->id_usuario . ',id_usuario',
            'password'        => 'sometimes|required|string|min:6',
            'id_rol'          => 'sometimes|required|exists:rol,id_rol',
            'id_estado'       => 'sometimes|required|exists:estado_usuario,id_estado',
            'id_departamento' => 'sometimes|required|exists:departamento,id_departamento',
        ]);

        if (isset($data['password'])) {
           
            $data['password'] = $data['password'];
        }

        $usuario->update($data);

        return response()->json(
            $usuario->load(['rol', 'estado', 'departamento'])
        );
    }

    public function destroy(Usuarios $usuario)
    {
        $usuario->delete();
        return response()->noContent();
    }

    public function rehashPassword(Request $request, Usuarios $usuario)
    {
        $data = $request->validate([
            'password' => 'required|string|min:6',
        ]);

       
        $usuario->password = $data['password'];
        $usuario->save();
        return response()->json([
            'message' => 'Contraseña rehasheada correctamente',
            'id_usuario' => $usuario->id_usuario,
            'nombre' => $usuario->nombre,
        ]);
    }
}