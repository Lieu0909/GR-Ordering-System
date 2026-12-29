
"use client";

import { useRef, useState, type DragEvent } from "react";
import { fileToCompressedDataUrl } from "@/utils/image";
import { FIELD_LABEL_CLASS } from "@/styles/formStyles";

type Props = {
  label: string;
  value: string;
  previewAlt: string;
  emptyLabel: string;
  hint: string;
  rounded?: boolean;
  onChange: (next: string) => void;
};

export function ImageUploadField({
  label,
  value,
  previewAlt,
  emptyLabel,
  hint,
  rounded = false,
  onChange,
}: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function applyFile(file?: File) {
    if (!file) return;

    setError("");

    try {
      const compressed = await fileToCompressedDataUrl(file);
      onChange(compressed);
      setFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to read image");
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    void applyFile(event.dataTransfer.files[0]);
  }

  return (
    <div className={FIELD_LABEL_CLASS}>
      <span className="image-upload-label">{label}</span>

      <input
        ref={inputRef}
        className="image-upload-input-hidden"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={(event) => {
          void applyFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      <div
        className={`upload-dropzone image-upload-clickable ${dragOver ? "is-dragover" : ""}`}
        role="button"
        tabIndex={0}
        aria-label={`${label}: upload or change image`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <div className={`upload-preview image-upload-preview ${rounded ? "is-round" : ""}`}>
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={previewAlt} />
          ) : (
            <span>{emptyLabel}</span>
          )}
        </div>

        <div className="image-upload-click-hint">
          <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
            <path
              d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{value ? "Click anywhere to change image" : "Click anywhere to upload image"}</span>
        </div>

        {fileName && (
          <small className="image-upload-filename">{fileName}</small>
        )}

        <small className="muted">{hint}</small>
      </div>

      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}
