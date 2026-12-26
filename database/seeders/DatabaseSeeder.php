<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /** Same bcrypt hash as database/cafe_db.sql (plaintext: password). */
    private const PASSWORD_HASH = '$2y$12$pSfbctrHdGi.AyjLKrwb/O6lfENgoKF1kG/YPlUU4MiWoqAaSBTJO';

    /**
     * Seed the initial rows from database/cafe_db.sql.
     * Insert order matches the SQL so auto-increment IDs line up
     * (users 1-2, menu_categories 1-3, event 1, voucher 1).
     */
    public function run(): void
    {
        foreach ([
            ['name' => 'Admin', 'email' => 'admin@cafe.test', 'role' => 'admin'],
            ['name' => 'Customer', 'email' => 'customer@cafe.test', 'role' => 'customer'],
        ] as $user) {
            DB::table('users')->updateOrInsert(
                ['email' => $user['email']],
                [
                    'name' => $user['name'],
                    'password' => self::PASSWORD_HASH,
                    'role' => $user['role'],
                ],
            );
        }

        $customerId = DB::table('users')
            ->where('email', 'customer@cafe.test')
            ->value('id');

        DB::table('memberships')->insertOrIgnore([
            'user_id' => $customerId,
            'name' => 'bronze',
            'points' => 0,
            'lifetime_points' => 0,
        ]);

        foreach (['Coffee', 'Non Coffee', 'Food'] as $category) {
            DB::table('menu_categories')->insertOrIgnore(['name' => $category]);
        }

        $categoryIds = DB::table('menu_categories')->pluck('id', 'name');

        foreach ([
            ['category' => 'Coffee', 'name' => 'Es Kopi Susu', 'price' => 22000, 'stock' => 50],
            ['category' => 'Non Coffee', 'name' => 'Matcha Latte', 'price' => 28000, 'stock' => 40],
            ['category' => 'Food', 'name' => 'Croissant', 'price' => 25000, 'stock' => 20],
        ] as $menu) {
            DB::table('menus')->updateOrInsert(
                [
                    'name' => $menu['name'],
                    'menu_category_id' => $categoryIds[$menu['category']],
                ],
                [
                    'price' => $menu['price'],
                    'stock' => $menu['stock'],
                    'is_available' => true,
                ],
            );
        }

        DB::table('suppliers')->updateOrInsert(
            ['name' => 'CV Sumber Rasa'],
            ['phone' => null, 'address' => null],
        );

        DB::table('events')->updateOrInsert(
            ['title' => 'Live Music Night'],
            [
                'start_at' => '2027-01-09 19:00:00',
                'end_at' => '2027-01-09 22:00:00',
                'is_active' => true,
            ],
        );

        $eventId = DB::table('events')
            ->where('title', 'Live Music Night')
            ->value('id');

        DB::table('vouchers')->updateOrInsert(
            ['code' => 'MUSIC10'],
            [
                'event_id' => $eventId,
                'name' => 'Diskon Live Music',
                'type' => 'percent',
                'value' => 10,
                'max_discount' => 15000,
                'min_purchase' => 50000,
                'quota' => 100,
                'used_count' => 0,
                'start_date' => '2027-01-01',
                'end_date' => '2027-01-31',
                'is_active' => true,
            ],
        );
    }
}
