<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

// 👇 MODELOS QUE SÍ EXISTEN
use App\Models\Rol;
use App\Models\Departamento;
use App\Models\Estado;

class Usuarios extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'usuario';
    protected $primaryKey = 'id_usuario';

    // Tu tabla no tiene created_at / updated_at
    public $timestamps = false;

    protected $fillable = [
        'nombre',
        'correo',
        'password',
        'id_rol',
        'id_departamento',
        'id_estado',
    ];

    protected $hidden = [
        'password',
    ];

    /**
     * Relación con rol
     */
    public function rol()
    {
        return $this->belongsTo(Rol::class, 'id_rol');
    }

    /**
     * Relación con departamento
     */
    public function departamento()
    {
        return $this->belongsTo(Departamento::class, 'id_departamento');
    }

    /**
     * Relación con estado
     */
    public function estado()
    {
        return $this->belongsTo(Estado::class, 'id_estado');
    }
}