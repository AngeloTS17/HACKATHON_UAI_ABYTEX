import { FileText, Film, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatFileSize } from '@/lib/domain';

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
            return <ImageIcon className="size-4 text-primary" />;
        }
        if (file.type.startsWith('video/')) {
            return <Film className="size-4 text-primary" />;
        }
        return <FileText className="size-4 text-primary" />;
    };

    return (
        <div className="space-y-3">
            <div
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inputRef.current?.click();
                    }
                }}
                role="button"
                tabIndex={0}
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/50 px-4 py-6 text-center transition-colors hover:bg-accent/50"
            >
                <Upload className="mb-2 size-5 text-primary" />
                <p className="text-sm font-medium text-foreground">
                    Haz clic para seleccionar evidencias
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                    Imágenes (JPG, PNG, WEBP), videos (MP4, WEBM, MOV) o
                    documentos (PDF, DOCX, XLSX, TXT, CSV)
                </p>
                <input
                    ref={inputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov,.pdf,.docx,.xlsx,.txt,.csv"
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                />
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            {items.length > 0 && (
                <div className="space-y-2">
                    {items.map((item, index) => (
                        <div
                            key={`${item.file.name}-${index}`}
                            className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3 sm:flex-row sm:items-center"
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent">
                                    {renderFileIcon(item.file)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-foreground">
                                        {item.file.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatFileSize(item.file.size)}
                                    </p>
                                </div>
                            </div>
                            <Input
                                value={item.description}
                                onChange={(e) =>
                                    updateDescription(index, e.target.value)
                                }
                                placeholder="Descripción de la evidencia (opcional)"
                                className="h-9 sm:w-64"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Eliminar archivo"
                                onClick={() => removeAt(index)}
                            >
                                <Trash2 className="size-4 text-destructive" />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
