<?php

namespace App\Models;

use Illuminate\Notifications\DatabaseNotification;

/**
 * @property string $id
 * @property string $type
 * @property string $notifiable_type
 * @property int $notifiable_id
 * @property array<string, mixed> $data
 */
class Notification extends DatabaseNotification
{
    protected $table = 'notifications';
}
