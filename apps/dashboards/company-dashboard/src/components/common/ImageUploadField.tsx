"use client";

import { useState, type DragEvent } from "react";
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

export function ImageUploadField({ label, value, previewAlt, emptyLabel, hint, rounded = false, onChange }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");

  async function applyFile(file?: File) {
    if (!file) return;
    setError("");
    try {
      onChange(await fileToCompressedDataUrl(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to read image");
    }
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragOver(false);
    void applyFile(event.dataTransfer.files[0]);
  }

  return (
    <label
      className={`${FIELD_LABEL_CLASS} upload-dropzone ${dragOver ? "is-dragover" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      {label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={(event) => {
          void applyFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <div className={`upload-preview image-upload-preview ${rounded ? "is-round" : ""}`}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={previewAlt} />
        ) : (
          <span>{emptyLabel}</span>
        )}
      </div>
      <small className="muted">{hint}</small>
      {error ? <p className="form-error">{error}</p> : null}
    </label>
  );
}
