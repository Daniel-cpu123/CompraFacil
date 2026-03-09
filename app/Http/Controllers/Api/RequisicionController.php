<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Requisicion;

class RequisicionController extends Controller
{
    public function index()
    {
        return Requisicion::with('usuario.departamento')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'motivo'        => 'required|string|max:255',
            'estado'        => 'nullable|in:pendiente,aprobada,rechazada,completada',
            'fecha'         => 'nullable|date',
        ]);

        $data['id_usuario'] = $request->user()->id_usuario;
        if (empty($data['fecha'])) {
            $data['fecha'] = now()->toDateString();
        }

        $requisicion = Requisicion::create($data);

        // Generar folio automático: SC-0001, SC-0002, etc.
        $requisicion->folio = 'SC-' . str_pad($requisicion->id_solicitud, 4, '0', STR_PAD_LEFT);
        $requisicion->save();

        return response()->json($requisicion->load('usuario.departamento'), 201);
    }

    public function show(Requisicion $requisicion)
    {
        return response()->json($requisicion->load('usuario.departamento'));
    }

    public function update(Request $request, Requisicion $requisicion)
    {
        $data = $request->validate([
            'motivo'        => 'sometimes|required|string|max:255',
            'estado'        => 'nullable|in:pendiente,aprobada,rechazada,completada',
            'fecha'         => 'nullable|date',
        ]);

        $requisicion->update($data);

        return response()->json($requisicion->load('usuario.departamento'));
    }

    public function destroy(Requisicion $requisicion)
    {
        $requisicion->delete();
        return response()->json(['message' => 'Requisición eliminada correctamente']);
    }
}
