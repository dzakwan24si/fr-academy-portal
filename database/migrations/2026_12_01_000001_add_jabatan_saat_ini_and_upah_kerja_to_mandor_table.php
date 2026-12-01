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
            if (! Schema::hasColumn('mandor', 'jabatan_saat_ini')) {
                $table->string('jabatan_saat_ini')->nullable()->after('jabatan');
            }
            if (! Schema::hasColumn('mandor', 'upah_kerja')) {
                $table->decimal('upah_kerja', 15, 2)->nullable()->after('jabatan_saat_ini');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('mandor', function (Blueprint $table) {
            $dropCols = [];
            if (Schema::hasColumn('mandor', 'jabatan_saat_ini')) {
                $dropCols[] = 'jabatan_saat_ini';
            }
            if (Schema::hasColumn('mandor', 'upah_kerja')) {
                $dropCols[] = 'upah_kerja';
            }
            if (! empty($dropCols)) {
                $table->dropColumn($dropCols);
            }
        });
    }
};
