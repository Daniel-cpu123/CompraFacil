<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Requisicion extends Model
{
    protected $table = 'solicitud_compra';
    protected $primaryKey = 'id_solicitud';
    public $timestamps = false;

    protected $fillable = [
        'folio',
        'fecha',
        'id_usuario',
        'motivo',
        'estado',
    ];

    public function getRouteKeyName()
    {
        return 'id_solicitud';
    }

    public function usuario()
    {
        return $this->belongsTo(Usuarios::class, 'id_usuario', 'id_usuario');
    }
}
