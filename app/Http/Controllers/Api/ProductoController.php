<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Producto;

class ProductoController extends Controller
{
    public function index()
    {
        
        return Producto::all();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'id_categoria' => 'nullable|integer',
            'id_unidad' => 'nullable|integer',
            'precio_referencia' => 'nullable|numeric',
        ]);

        $producto = Producto::create($data);

        return response()->json($producto, 201);
    }

    public function show(Producto $producto)
    {
        return response()->json($producto);
    }

    public function update(Request $request, Producto $producto)
    {
        $data = $request->validate([
            'nombre' => 'sometimes|required|string|max:255',
            'descripcion' => 'nullable|string',
            'id_categoria' => 'nullable|integer',
            'id_unidad' => 'nullable|integer',
            'precio_referencia' => 'nullable|numeric',
        ]);

        $producto->update($data);

        return response()->json($producto);
    }

    public function destroy(Producto $producto)
    {
        try {
            $producto->delete();
            return response()->json(['message' => 'Producto eliminado correctamente'], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error al eliminar producto', 'error' => $e->getMessage()], 500);
        }
    }
}
