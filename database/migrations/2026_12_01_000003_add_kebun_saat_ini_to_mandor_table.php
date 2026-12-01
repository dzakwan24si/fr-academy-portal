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
        Schema::table('mandor', function (Blueprint $table) {
            if (! Schema::hasColumn('mandor', 'kebun_saat_ini')) {
                $table->string('kebun_saat_ini')->nullable()->after('penempatan');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('mandor', function (Blueprint $table) {
            if (Schema::hasColumn('mandor', 'kebun_saat_ini')) {
                $table->dropColumn('kebun_saat_ini');
            }
        });
    }
};
