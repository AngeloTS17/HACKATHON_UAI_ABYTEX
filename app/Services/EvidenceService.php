<?php

namespace App\Services;

use App\Enums\EvidenceType;
use App\Models\Evidence;
use App\Models\RequirementUpdate;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EvidenceService
{
    private const PRIVATE_DISK = 'local';

    /** @var array<string, list<string>> */
    public const ALLOWED_MIME_TYPES = [
        'image' => [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/gif',
        ],
        'video' => [
            'video/mp4',
            'video/webm',
            'video/quicktime',
        ],
        'document' => [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/plain',
            'text/csv',
        ],
    ];

    /** @var list<string> */
    public const ALLOWED_EXTENSIONS = [
        'jpg', 'jpeg', 'png', 'webp', 'gif',
        'mp4', 'webm', 'mov',
        'pdf', 'docx', 'xlsx', 'txt', 'csv',
    ];

    /**
     * Prepare and persist uploaded files to private storage before or during a transaction.
     * Returns metadata needed to insert Evidence records and clean up on rollback.
     *
     * @param  list<UploadedFile>  $files
     * @param  list<string|null>  $descriptions
     * @return list<array{
     *     original_name: string,
     *     file_path: string,
     *     disk: string,
     *     mime_type: string,
     *     file_size: int,
     *     type: EvidenceType,
     *     description: string|null,
     *     checksum: string|null
     * }>
     */
    public function storeUploadedFiles(int $projectId, int $requirementId, array $files, array $descriptions = []): array
    {
        $prepared = [];
        $storedPaths = [];

        try {
            foreach ($files as $index => $file) {
                $mimeType = (string) ($file->getMimeType() ?? $file->getClientMimeType());
                $type = $this->resolveEvidenceType($mimeType);

                if ($type === null) {
                    throw ValidationException::withMessages([
                        "evidences.{$index}" => ["Tipo de archivo no permitido ({$mimeType})."],
                    ]);
                }

                $extension = strtolower($file->getClientOriginalExtension() ?: ($file->guessExtension() ?? 'bin'));
                if (! in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
                    throw ValidationException::withMessages([
                        "evidences.{$index}" => ["Extensión de archivo no permitida (.{$extension})."],
                    ]);
                }

                $directory = "evidences/project-{$projectId}/requirement-{$requirementId}";
                $filename = Str::uuid()->toString().'.'.$extension;
                $storedPath = $file->storeAs($directory, $filename, self::PRIVATE_DISK);

                if ($storedPath === false) {
                    throw ValidationException::withMessages([
                        "evidences.{$index}" => ['No se pudo almacenar el archivo de evidencia.'],
                    ]);
                }

                $storedPaths[] = $storedPath;
                $realPath = $file->getRealPath();
                $checksum = is_string($realPath) && is_file($realPath)
                    ? hash_file('sha256', $realPath)
                    : null;

                $prepared[] = [
                    'original_name' => Str::limit($file->getClientOriginalName(), 255, ''),
                    'file_path' => $storedPath,
                    'disk' => self::PRIVATE_DISK,
                    'mime_type' => $mimeType,
                    'file_size' => (int) $file->getSize(),
                    'type' => $type,
                    'description' => $descriptions[$index] ?? null,
                    'checksum' => is_string($checksum) ? $checksum : null,
                ];
            }
        } catch (\Throwable $exception) {
            $this->cleanupStoredFiles($storedPaths);

            throw $exception;
        }

        return $prepared;
    }

    /**
     * @param  list<array{
     *     original_name: string,
     *     file_path: string,
     *     disk: string,
     *     mime_type: string,
     *     file_size: int,
     *     type: EvidenceType,
     *     description: string|null,
     *     checksum: string|null
     * }>  $preparedFiles
     * @return list<Evidence>
     */
    public function attachPreparedFiles(RequirementUpdate $update, User $uploader, array $preparedFiles): array
    {
        $evidences = [];

        foreach ($preparedFiles as $fileData) {
            $evidences[] = Evidence::query()->create([
                'requirement_update_id' => $update->id,
                'uploaded_by' => $uploader->id,
                'original_name' => $fileData['original_name'],
                'file_path' => $fileData['file_path'],
                'disk' => $fileData['disk'],
                'mime_type' => $fileData['mime_type'],
                'file_size' => $fileData['file_size'],
                'type' => $fileData['type'],
                'description' => $fileData['description'],
                'checksum' => $fileData['checksum'],
                'created_at' => now(),
            ]);
        }

        return $evidences;
    }

    /**
     * @param  list<string>  $paths
     */
    public function cleanupStoredFiles(array $paths, string $disk = self::PRIVATE_DISK): void
    {
        foreach ($paths as $path) {
            if (Storage::disk($disk)->exists($path)) {
                Storage::disk($disk)->delete($path);
            }
        }
    }

    public function download(Evidence $evidence): StreamedResponse
    {
        abort_unless(Storage::disk($evidence->disk)->exists($evidence->file_path), 404);

        return Storage::disk($evidence->disk)->download(
            $evidence->file_path,
            $evidence->original_name,
            [
                'X-Content-Type-Options' => 'nosniff',
            ],
        );
    }

    public function resolveEvidenceType(string $mimeType): ?EvidenceType
    {
        if (in_array($mimeType, self::ALLOWED_MIME_TYPES['image'], true)) {
            return EvidenceType::Image;
        }

        if (in_array($mimeType, self::ALLOWED_MIME_TYPES['video'], true)) {
            return EvidenceType::Video;
        }

        if (in_array($mimeType, self::ALLOWED_MIME_TYPES['document'], true)) {
            return EvidenceType::Document;
        }

        return null;
    }
}
