"use client";

import { useId, useRef } from "react";

type CatDirectoryProps = {
  /** Where the directory lives, such as /cats. */
  href: string;
  /** Off until the directory is live: the button to go there is greyed out. */
  isOpen: boolean;
  label: string;
  title: string;
  text: string;
};

/** A cat face in the corner of the landing page. Asks first, then goes to the cat directory. */
export function CatDirectory({
  href,
  isOpen,
  label,
  title,
  text,
}: CatDirectoryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={label}
        className="cat-button"
        onClick={() => dialogRef.current?.showModal()}
      >
        <span aria-hidden="true" className="cat-button-label">
          {label}
        </span>
        <CatFace />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        aria-describedby={text ? `${id}-text` : undefined}
        className="cat-dialog"
        // A click on the dialog itself is a click on the backdrop. The content has its own box.
        onClick={(event) => event.target === event.currentTarget && close()}
      >
        <div className="cat-dialog-content">
          <CatFace />
          <h2
            id={`${id}-title`}
            className="text-heading mt-4 text-xl font-semibold tracking-tight text-balance"
          >
            {title}
          </h2>
          {text && (
            <p
              id={`${id}-text`}
              className="mt-2 text-sm leading-relaxed text-pretty whitespace-pre-line"
            >
              {text}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {isOpen ? (
              // A plain link, because the directory is a separate project.
              <a href={href} className="key-button" onClick={close}>
                Take me there
              </a>
            ) : (
              <button type="button" disabled className="key-button">
                Coming soon
              </button>
            )}
            <button
              type="button"
              data-secondary
              className="key-button"
              onClick={close}
            >
              Stay here
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function CatFace() {
  return (
    <svg viewBox="4 2 40 41" aria-hidden="true" className="cat-face">
      <path d="M7 25 6.5 6.6c0-1.6 1.8-2.5 3-1.5l8.7 6.6a25 25 0 0 1 11.6 0l8.7-6.6c1.2-1 3-.1 3 1.5L41 25c0 9.5-7.6 15.5-17 15.5S7 34.5 7 25Z" />
      <path className="cat-face-eyes" d="M17 21.5v3.5M31 21.5v3.5" />
      <path className="cat-face-nose" d="M22.2 29h3.6L24 31.2Z" />
    </svg>
  );
}
