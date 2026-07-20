import React, { useRef, useState } from 'react';
import Button from '../ui/Button';

interface SignatureUploadProps {
  value: string; // Raw base64 string
  onChange: (base64: string) => void;
  disabled?: boolean;
}

export default function SignatureUpload({
  value,
  onChange,
  disabled = false,
}: SignatureUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setError('');

    if (!file) return;

    if (file.type !== 'image/png') {
      setError('Only PNG files with transparent backgrounds are accepted.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('File size must be less than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        // Strip the data:image/png;base64, prefix
        const rawBase64 = dataUrl.split(',')[1];
        onChange(rawBase64);
      }
    };
    reader.onerror = () => {
      setError('Error reading signature file.');
    };
    reader.readAsDataURL(file);
  };

  const handleClear = () => {
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-semibold text-gray-700">Teacher Signature</label>
      
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <input
          type="file"
          accept="image/png"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
          disabled={disabled}
        />
        
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={triggerUpload}
            disabled={disabled}
          >
            Upload PNG Signature
          </Button>
          
          {value && (
            <Button
              type="button"
              variant="outline"
              className="text-red-500 hover:bg-red-50 border-red-200"
              onClick={handleClear}
              disabled={disabled}
            >
              Clear
            </Button>
          )}
        </div>

        <div className="text-xs text-gray-500">
          Upload a transparent PNG signature. Re-used in PDFs.
        </div>
      </div>

      {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}

      {value && (
        <div className="mt-2 inline-block border border-gray-200 bg-gray-50/50 rounded-xl p-4 shadow-sm">
          <p className="text-[10px] text-gray-500 uppercase font-bold mb-2">Signature Preview</p>
          <div className="bg-white border border-dashed border-gray-200 rounded-lg p-2 flex justify-center items-center h-[70px] w-[200px]">
            <img
              src={`data:image/png;base64,${value}`}
              alt="Signature preview"
              className="max-h-[50px] max-w-[180px] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
