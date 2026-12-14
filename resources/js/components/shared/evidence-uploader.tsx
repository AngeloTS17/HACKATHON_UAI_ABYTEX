import {
    FileText,
    Film,
    Image as ImageIcon,
    Trash2,
    Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatFileSize } from '@/lib/domain';
import { cn } from '@/lib/utils';

export type PendingEvidence = {
    file: File;
    description: string;
};

export function EvidenceUploader({
    items,
    onChange,
    error,
}: {
    items: PendingEvidence[];
    onChange: (items: PendingEvidence[]) => void;
    error?: string;
}) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFiles = (fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) {
            return;
        }
        const added: PendingEvidence[] = Array.from(fileList).map((file) => ({
            file,
            description: '',
        }));
        onChange([...items, ...added]);
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    const removeAt = (index: number) => {
        onChange(items.filter((_, idx) => idx !== index));
    };

    const updateDescription = (index: number, description: string) => {
        onChange(
            items.map((item, idx) =>
                idx === index ? { ...item, description } : item,
            ),
        );
    };

    const renderFileIcon = (file: File) => {
        if (file.type.startsWith('image/')) {
            return (
                <ImageIcon className="size-4 text-primary" aria-hidden="true" />
            );
        }
        if (file.type.startsWith('video/')) {
            return <Film className="size-4 text-primary" aria-hidden="true" />;
        }
        return <FileText className="size-4 text-primary" aria-hidden="true" />;
    };

    return (
        <div className="space-y-3">
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFiles(e.dataTransfer.files);
                }}
                className={cn(
                    'flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition-[background-color,border-color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                    isDragging
                        ? 'border-brand-secondary bg-surface-hover'
                        : 'border-border bg-surface-soft/75 hover:border-primary/45 hover:bg-surface-hover/70',
                )}
            >
                <div className="mb-2 flex size-9 items-center justify-center rounded-lg border border-border-subtle bg-card text-primary">
                    <Upload className="size-4" aria-hidden="true" />
                </div>
                <span className="text-sm font-medium text-ink">
                    Seleccionar o arrastrar evidencias
                </span>
                <span className="mt-1 max-w-[44ch] text-xs leading-relaxed text-muted-foreground">
                    Imágenes (JPG, PNG, WEBP), videos (MP4, WEBM, MOV) o
                    documentos (PDF, DOCX, XLSX, TXT, CSV)
                </span>
            </button>

            <input
                ref={inputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov,.pdf,.docx,.xlsx,.txt,.csv"
                className="sr-only"
                aria-label="Seleccionar archivos de evidencia"
                onChange={(e) => handleFiles(e.target.files)}
            />

            {error && (
                <p
                    role="alert"
                    className="text-xs font-medium text-destructive"
                >
                    {error}
                </p>
            )}

            {items.length > 0 && (
                <div className="space-y-2">
                    {items.map((item, index) => (
                        <div
                            key={`${item.file.name}-${item.file.size}-${index}`}
                            className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3 sm:flex-row sm:items-center"
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-surface-soft">
                                    {renderFileIcon(item.file)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p
                                        className="truncate text-sm font-medium text-ink"
                                        title={item.file.name}
                                    >
                                        {item.file.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground tabular-nums">
                                        {formatFileSize(item.file.size)}
                                    </p>
                                </div>
                            </div>
                            <Input
                                value={item.description}
                                onChange={(e) =>
                                    updateDescription(index, e.target.value)
                                }
                                aria-label={`Descripción para ${item.file.name}`}
                                placeholder="Descripción de la evidencia (opcional)"
                                className="h-9 sm:w-64"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Eliminar ${item.file.name}`}
                                onClick={() => removeAt(index)}
                            >
                                <Trash2
                                    className="size-4 text-destructive"
                                    aria-hidden="true"
                                />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
