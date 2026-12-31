"use client";

import { useState, useTransition } from "react";

export type FormState = { error?: string; ok?: boolean; message?: string; resetLink?: string };

export function useActionForm(action: (formData: FormData) => Promise<FormState | void>) {
  const [state, setState] = useState<FormState | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await action(formData);
      if (result) setState(result);
    });
  }

  return { state, pending, handleSubmit };
}
