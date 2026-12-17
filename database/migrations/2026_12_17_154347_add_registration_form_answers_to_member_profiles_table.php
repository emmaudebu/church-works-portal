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
        Schema::table('member_profiles', function (Blueprint $table) {
            $table->boolean('has_technical_experience')->nullable()->after('technical_skills');
            $table->boolean('born_again')->nullable()->after('marital_status');
            $table->date('born_again_on')->nullable()->after('born_again');
            $table->boolean('baptized')->nullable()->after('born_again_on');
            $table->date('baptized_on')->nullable()->after('baptized');
            $table->date('foundation_class_on')->nullable()->after('baptized_on');
            $table->json('wofbi_levels')->nullable()->after('foundation_class_on');
            $table->string('guarantor_name')->nullable()->after('wofbi_levels');
            $table->string('guarantor_phone', 20)->nullable()->after('guarantor_name');
            $table->string('guarantor_address')->nullable()->after('guarantor_phone');
            $table->timestamp('declared_at')->nullable()->after('guarantor_address');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('member_profiles', function (Blueprint $table) {
            $table->dropColumn([
                'has_technical_experience', 'born_again', 'born_again_on', 'baptized', 'baptized_on',
                'foundation_class_on', 'wofbi_levels', 'guarantor_name', 'guarantor_phone',
                'guarantor_address', 'declared_at',
            ]);
        });
    }
};
