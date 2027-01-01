"use client";

import { useCallback, useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { ModalBackdrop } from "@/components/modals/ModalBackdrop";
import { cropImageToDataUrl, IMAGE_TOO_LARGE_CODE, imageErrorCode } from "@/utils/image";

type Translate = (path: string, vars?: Record<string, string | number>) => string;

type Props = {
  open: boolean;
  imageSrc: string;
  aspect: number;
  cropShape?: "rect" | "round";
  translate: Translate;
  onCancel: () => void;
  onConfirm: (dataUrl: string) => void;
};

export function ImageCropModal({
  open,
  imageSrc,
  aspect,
  cropShape = "rect",
  translate,
  onCancel,
  onConfirm,
}: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixels, setPixels] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setPixels(null);
    setSaving(false);
    setError("");
  }, [open, imageSrc]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onCancel]);

  const onCropComplete = useCallback((_area: Area, cropped: Area) => {
    setPixels(cropped);
  }, []);

  if (!open) return null;

  async function confirm() {
    if (!pixels) return;
    setSaving(true);
    setError("");
    try {
      const dataUrl = await cropImageToDataUrl(imageSrc, pixels);
      onConfirm(dataUrl);
    } catch (err) {
      const code = imageErrorCode(err);
      setError(
        code === IMAGE_TOO_LARGE_CODE
          ? translate("image.tooLarge")
          : err instanceof Error
            ? err.message
            : translate("image.processFailed"),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalBackdrop className="image-crop-backdrop" onClose={onCancel}>
      <div
        className="image-crop-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="image-crop-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="image-crop-head">
          <h2 id="image-crop-title">{translate("image.cropTitle")}</h2>
          <p>{translate("image.cropHint")}</p>
        </header>
        <div className={`image-crop-stage ${cropShape === "round" ? "is-round" : ""}`}>
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            cropShape={cropShape}
            showGrid={cropShape !== "round"}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>
        <label className="image-crop-zoom">
          {translate("image.zoom")}
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
          />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <footer className="image-crop-actions">
          <ButtonSecondary type="button" onClick={onCancel}>
            {translate("common.cancel")}
          </ButtonSecondary>
          <ButtonPrimary type="button" loading={saving} onClick={() => void confirm()}>
            {translate("image.useImage")}
          </ButtonPrimary>
        </footer>
      </div>
    </ModalBackdrop>
  );
}
