<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('mandor', function (Blueprint $table) {
            $table->id();
            $table->integer('no')->nullable();
            $table->string('nama_lengkap');
            $table->string('ttl')->nullable();
            $table->integer('usia')->nullable();
            $table->string('asal_rekrut')->nullable();
            $table->string('penempatan')->nullable();
            $table->string('jabatan')->nullable();
            $table->string('pendidikan')->nullable();
            $table->string('angkatan')->nullable();
            $table->integer('tahun_angkatan')->nullable();
            $table->string('status')->default('Aktif')->nullable();
            $table->string('tanggal_resign')->nullable();
            $table->string('determinate')->nullable();
            $table->string('jb')->nullable();
            $table->string('asal_kampus')->nullable();
            $table->text('keterangan')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('mandor');
    }
};
