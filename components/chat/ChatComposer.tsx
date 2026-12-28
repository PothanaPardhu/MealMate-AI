"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";

export function ChatComposer({
  disabled,
  streaming,
  onSend,
  onStop,
}: {
  disabled: boolean;
  streaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [text, setText] = useState("");

  function submit() {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    submit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      data-chat-composer
      className="sticky bottom-[calc(96px+env(safe-area-inset-bottom))] z-20 mx-3 mb-3 w-[calc(100%-1.5rem)] rounded-[28px] border border-[#e7d8c9] bg-white/95 p-2 shadow-[0_10px_30px_rgba(120,60,20,.12)] backdrop-blur-xl sm:mx-5 sm:w-[calc(100%-2.5rem)] md:bottom-4 md:mx-auto md:w-full md:max-w-[1050px]"
    >
      <div className="mx-auto flex max-w-[1050px] items-end gap-2">
        <label htmlFor="chat-message" className="sr-only">
          Message Twiggy Genie
        </label>
        <textarea
          id="chat-message"
          rows={1}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={4_000}
          placeholder="Ask Twiggy what you are craving..."
          className="tg-input max-h-32 min-h-12 flex-1 resize-none border-0 bg-[#f5f2ec] px-4 py-3 text-sm leading-6"
        />
        {streaming ? (
          <button
            type="button"
            onClick={onStop}
            className="tg-button-secondary min-h-12 shrink-0 px-4 text-sm text-red-700"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={disabled || !text.trim()}
            className="tg-button-primary min-h-12 shrink-0 px-5 text-sm"
          >
            Send
          </button>
        )}
      </div>
    </form>
  );
}
