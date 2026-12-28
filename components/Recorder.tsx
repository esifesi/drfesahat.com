import { useRef, useState, useEffect } from "react";
import { Mic, Upload } from "lucide-react";
import { seconds, bytes } from "@/lib/types";
import { UI } from "@/lib/client";
export const mime = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  webm: "audio/webm",
  m4a: "audio/mp4",
};
export default function Recorder({
  u,
  file,
  set,
}: {
  u: UI;
  file: File | null;
  set: (v: File | null) => void;
}) {
  const { d } = u;
  const rec = useRef<MediaRecorder | null>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [state, S] = useState("inactive"),
    [time, T] = useState(0),
    [url, U] = useState("");
  const cleanup = useRef(() => {});
  useEffect(() => () => cleanup.current(), []);
  useEffect(() => {
    const v = file ? URL.createObjectURL(file) : "";
    U(v);
    return () => URL.revokeObjectURL(v);
  }, [file]);
  function accept(v: File) {
    const ext = v.name.split(".").pop()!.toLowerCase() as keyof typeof mime;
    if (
      !Object.hasOwn(mime, ext) ||
      !v.size ||
      v.size > bytes ||
      !["", mime[ext], "audio/x-m4a", "audio/x-wav", "audio/mp3"].includes(
        v.type,
      )
    )
      throw Error("audioError");
    set(new File([v], v.name, { type: mime[ext] }));
  }
  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      cleanup.current = () => stream.getTracks().forEach((t) => t.stop());
      const type = ["audio/webm;codecs=opus", "audio/mp4"].find((t) =>
        MediaRecorder.isTypeSupported(t),
      );
      if (!type) throw Error();
      const r = (rec.current = new MediaRecorder(stream, {
        mimeType: type,
        audioBitsPerSecond: 64000,
      }));
      const ctx = new AudioContext(),
        a = ctx.createAnalyser();
      ctx.createMediaStreamSource(stream).connect(a);
      a.fftSize = 256;
      const data = new Uint8Array(256),
        chunks: Blob[] = [];
      let elapsed = 0,
        prev = performance.now();
      r.ondataavailable = (e) => chunks.push(e.data);
      const timer = setInterval(() => {
        const now = performance.now();
        if (r.state === "recording") {
          elapsed += now - prev;
          T(Math.floor(elapsed / 1000));
          a.getByteTimeDomainData(data);
          const g = canvas.current?.getContext("2d");
          if (g) {
            g.clearRect(0, 0, 300, 64);
            g.strokeStyle = "#1855de";
            g.beginPath();
            data.forEach((v, i) => g.lineTo((i * 300) / 256, v / 4));
            g.stroke();
          }
          if (elapsed >= seconds * 1000) r.stop();
        }
        prev = now;
      }, 50);
      cleanup.current = () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
        r.onstop = null;
      };
      r.onstop = async () => {
        cleanup.current();
        S("inactive");
        try {
          const web = type.includes("webm");
          let blob = new Blob(chunks, { type: web ? mime.webm : mime.m4a });
          if (web)
            blob = await (
              await import("fix-webm-duration")
            ).default(blob, elapsed, { logger: false });
          accept(
            new File([blob], web ? "voice.webm" : "voice.m4a", {
              type: blob.type,
            }),
          );
        } catch {
          alert(d.audioError);
        }
      };
      r.start();
      S("recording");
    } catch {
      cleanup.current();
      throw Error("audioError");
    }
  }
  return (
    <div className="stack">
      <small dir="ltr">
        MP3 · WAV · WEBM · M4A · {seconds} / {bytes / 1048576} {d.limit}
      </small>
      {file ? (
        <>
          <audio
            controls
            src={url}
            onLoadedMetadata={(e) => {
              if (e.currentTarget.duration > seconds + 0.25) {
                set(null);
                alert(d.audioError);
              }
            }}
          />
          <button onClick={() => set(null)}>{d.remove}</button>
        </>
      ) : state === "inactive" ? (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => u.run(start)}>
            <Mic />
            {d.record}
          </button>
          <label className="btn">
            <Upload />
            {d.upload}
            <input
              className="sr-only"
              type="file"
              accept=".wav,.mp3,.m4a,.webm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) u.run(async () => accept(f));
                e.target.value = "";
              }}
            />
          </label>
        </div>
      ) : (
        <>
          <canvas width="300" height="64" ref={canvas} />
          <span>
            {Math.floor(time / 60)}:{String(time % 60).padStart(2, "0")}
          </span>
          <button
            onClick={() => {
              const r = rec.current!;
              if (r.state === "paused") r.resume();
              else r.pause();
              S(r.state);
            }}
          >
            {state === "paused" ? d.resume : d.pause}
          </button>
          <button onClick={() => rec.current?.stop()}>{d.stop}</button>
        </>
      )}
    </div>
  );
}
