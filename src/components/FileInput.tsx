"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type DragEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";
import { useFieldProps } from "../field-context.js";

export interface FileInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "children"> {
  /** Text in the drop area. */
  prompt?: ReactNode;
  clearLabel?: string;
  /** The chosen files, after every change. An empty list means they were cleared. */
  onFiles?: (files: File[]) => void;
}

function size(bytes: number) {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1e6) return `${Math.round(bytes / 1000)} kB`;
  return `${(bytes / 1e6).toFixed(1)} MB`;
}

/** Same rules as the native accept attribute, which the browser does not apply to drops. */
function accepted(file: File, accept?: string) {
  if (!accept) return true;
  return accept.toLowerCase().split(",").map((a) => a.trim()).some((a) =>
    a.startsWith(".") ? file.name.toLowerCase().endsWith(a)
      : a.endsWith("/*") ? file.type.startsWith(a.slice(0, -1))
        : file.type === a);
}

/** Choose files or drop them. The real input stays inside, so forms submit as usual. */
export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  { prompt, clearLabel = "Clear", onFiles, onChange, className, ...rest }, ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const props = useFieldProps(rest);
  const { accept, multiple, disabled } = props;
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);

  useEffect(() => {
    const form = input.current?.form;
    const onReset = () => setFiles([]);
    form?.addEventListener("reset", onReset);
    return () => form?.removeEventListener("reset", onReset);
  }, []);

  const put = (list: File[]) => {
    const data = new DataTransfer();
    for (const f of list) data.items.add(f);
    input.current!.files = data.files;
    input.current!.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (disabled) return;
    const list = [...e.dataTransfer.files].filter((f) => accepted(f, accept));
    if (list.length) put(multiple ? list : list.slice(0, 1));
  };

  return (
    <div className={cx(cls("file", over && "file--over"), className)}>
      <label
        className={cls("file__drop")}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <input
          ref={input}
          type="file"
          className={cls("file__input")}
          {...props}
          onChange={(e) => {
            const list = [...(e.target.files ?? [])];
            setFiles(list);
            onChange?.(e);
            onFiles?.(list);
          }}
        />
        <span>{prompt ?? `↑ Choose ${multiple ? "files" : "a file"} or drop ${multiple ? "them" : "it"} here`}</span>
      </label>
      {files.length > 0 && (
        <div className={cls("file__chosen")}>
          <ul className={cls("file__list")}>
            {files.map((f, i) => (
              <li key={i} className={cls("file__item")}><span className={cls("file__name")}>{f.name}</span><span>{size(f.size)}</span></li>
            ))}
          </ul>
          {!disabled && <button type="button" className={cls("file__clear")} onClick={() => { put([]); input.current!.focus(); }}>{clearLabel}</button>}
        </div>
      )}
    </div>
  );
});
