import { Camera, CameraOff, X } from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";

type Props = {
  onClose: () => void;
};

const CameraOverlay: React.FC<Props> = ({ onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let mounted = true;
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: false })
      .then((stream) => {
        if (!mounted) {
          for (const t of stream.getTracks()) t.stop();
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setError((err as Error).message || "Camera access denied");
        setIsLoading(false);
      });

    return () => {
      mounted = false;
      if (streamRef.current) {
        for (const t of streamRef.current.getTracks()) t.stop();
      }
    };
  }, []);

  const handleClose = () => {
    if (streamRef.current) {
      for (const t of streamRef.current.getTracks()) t.stop();
    }
    onClose();
  };

  return (
    <div
      className="overlay-backdrop"
      onClick={handleClose}
      onKeyDown={(e) => e.key === "Escape" && handleClose()}
    >
      <div
        className="overlay-panel"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        style={{ maxWidth: "560px" }}
      >
        <div className="overlay-header">
          <div className="flex items-center gap-2">
            <Camera size={18} style={{ color: "var(--brand-pink)" }} />
            <span className="overlay-title">Camera</span>
          </div>
          <button
            type="button"
            className="overlay-close"
            onClick={handleClose}
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="overlay-content">
          {isLoading && (
            <div
              style={{
                height: "300px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "rgba(255,255,255,0.4)",
                fontSize: "14px",
                gap: "8px",
              }}
            >
              <Camera size={20} style={{ color: "var(--brand-red)" }} />
              Requesting camera access...
            </div>
          )}

          {error && (
            <div
              style={{
                height: "200px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
              }}
            >
              <CameraOff size={32} style={{ color: "var(--brand-red)" }} />
              <p
                style={{
                  color: "rgba(255,255,255,0.6)",
                  fontSize: "14px",
                  textAlign: "center",
                }}
              >
                Camera access was denied or unavailable.
                <br />
                <span style={{ fontSize: "12px", opacity: 0.7 }}>{error}</span>
              </p>
            </div>
          )}

          {!error && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="camera-video"
              style={{ display: isLoading ? "none" : "block" }}
            />
          )}
        </div>

        <div className="overlay-footer">
          <button type="button" className="btn-gradient" onClick={handleClose}>
            Close Camera
          </button>
        </div>
      </div>
    </div>
  );
};

export default CameraOverlay;
