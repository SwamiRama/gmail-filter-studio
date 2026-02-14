import { useState, useCallback, type DragEvent, type ReactNode } from 'react';
import { Upload } from 'lucide-react';

interface DropZoneProps {
  onFile: (content: string) => void;
  children?: ReactNode;
}

export function DropZone({ onFile, children }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.xml')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result;
        if (typeof text === 'string') onFile(text);
      };
      reader.readAsText(file);
    }
  }, [onFile]);

  const handleClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xml';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const text = ev.target?.result;
          if (typeof text === 'string') onFile(text);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }, [onFile]);

  return (
    <div
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 transition-colors cursor-pointer ${
        isDragging
          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
          : 'border-surface-300 hover:border-primary-400 dark:border-surface-600 dark:hover:border-primary-500'
      }`}
    >
      {children ?? (
        <>
          <Upload className="h-8 w-8 text-surface-400" />
          <div className="text-center">
            <p className="text-sm font-medium text-surface-700 dark:text-surface-300">
              Drop Gmail filter XML here or click to browse
            </p>
            <p className="mt-1 text-xs text-surface-500">
              Export from Gmail: Settings &gt; Filters &gt; Export
            </p>
          </div>
        </>
      )}
    </div>
  );
}
