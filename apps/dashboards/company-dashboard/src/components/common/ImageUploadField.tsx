"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { ImageCropModal } from "@/components/common/ImageCropModal";
import { useApp } from "@/context/AppContext";
import { FIELD_LABEL_CLASS } from "@/styles/formStyles";
import {
  assertImageFile,
  IMAGE_ACCEPT,
  IMAGE_TOO_LARGE_CODE,
  IMAGE_TYPE_INVALID_CODE,
  imageErrorCode,
  SQUARE_IMAGE_ASPECT,
} from "@/utils/image";

type Props = {
  label: string;
  value: string;
  previewAlt: string;
  emptyLabel: string;
  hint: string;
  rounded?: boolean;
  aspect?: number;
  cropShape?: "rect" | "round";
  onChange: (next: string) => void;
};

export function ImageUploadField({
  label,
  value,
  previewAlt,
  emptyLabel,
  hint,
  rounded = false,
  aspect = SQUARE_IMAGE_ASPECT,
  cropShape,
  onChange,
}: Props) {
  const { translate } = useApp();
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [cropSrc, setCropSrc] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const shape = cropShape ?? (rounded ? "round" : "rect");

  useEffect(() => {
    return () => {
      if (cropSrc) URL.revokeObjectURL(cropSrc);
    };
  }, [cropSrc]);

  function closeCrop() {
    setCropSrc((current) => {
      if (current) URL.revokeObjectURL(current);
      return "";
    });
  }

  function applyFile(file?: File) {
    if (!file) return;
    setError("");
    try {
      assertImageFile(file);
      setFileName(file.name);
      setCropSrc((current) => {
        if (current) URL.revokeObjectURL(current);
        return URL.createObjectURL(file);
      });
    } catch (err) {
      const code = imageErrorCode(err);
      setError(
        code === IMAGE_TOO_LARGE_CODE
          ? translate("image.tooLarge")
          : code === IMAGE_TYPE_INVALID_CODE
            ? translate("image.invalidType")
            : err instanceof Error
              ? err.message
              : translate("image.processFailed"),
      );
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    applyFile(event.dataTransfer.files[0]);
  }

  return (
    <div className={FIELD_LABEL_CLASS}>
      <span className="image-upload-label">{label}</span>

      <input
        ref={inputRef}
        className="image-upload-input-hidden"
        type="file"
        accept={IMAGE_ACCEPT}
        onChange={(event) => {
          applyFile(event.target.files?.[0]);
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
          <span>{value ? translate("image.change") : translate("image.upload")}</span>
        </div>

        {fileName ? <small className="image-upload-filename">{fileName}</small> : null}

        <small className="muted">{hint}</small>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <ImageCropModal
        open={Boolean(cropSrc)}
        imageSrc={cropSrc}
        aspect={aspect}
        cropShape={shape}
        translate={translate}
        onCancel={closeCrop}
        onConfirm={(dataUrl) => {
          onChange(dataUrl);
          closeCrop();
        }}
      />
    </div>
  );
}
