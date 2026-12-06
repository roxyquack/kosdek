'use client';

import { createContext, startTransition, useActionState, useContext, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { X } from 'lucide-react';

const ActionPending = createContext(false);

export function ActionForm({ action, children, reset = false, className = 'form-stack' }) {
  const form = useRef(null);
  const [state, submit, pending] = useActionState(async (previous, data) => {
    const result = await action(previous, data);
    if (reset && result?.notice) form.current?.reset();
    return result;
  }, null);

  // Keep uncontrolled form inputs when validation fails.
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget, event.nativeEvent.submitter);
    startTransition(() => submit(data));
  }

  return <form method="post" className={className} ref={form} onSubmit={handleSubmit}>
    <ActionPending.Provider value={pending}>
      <fieldset className="form-fieldset" disabled={pending}>{children}</fieldset>
    </ActionPending.Provider>
    {state?.error && <p className="form-error" role="alert">{state.error}</p>}
    {state?.notice && <p className="form-notice" role="status">{state.notice}</p>}
  </form>;
}

export function SubmitButton({ children, pendingLabel = 'Saving…', variant = 'dark' }) {
  const actionPending = useContext(ActionPending);
  const pending = useFormStatus().pending || actionPending;
  return <button className={'button ' + variant} disabled={pending} type="submit">{pending ? pendingLabel : children}</button>;
}

export function ConfirmAction({ action, button, title, description, danger = false }) {
  const modal = useRef(null);
  return <>
    <button className={'button outline ' + (danger ? 'danger-text' : '')} type="button" onClick={() => modal.current?.showModal()}>{button}</button>
    <dialog ref={modal} className="modal" aria-label={title}>
      <div className="modal-heading"><h2>{title}</h2><button className="icon-button" aria-label="Close" onClick={() => modal.current?.close()}><X size={20} /></button></div>
      <p>{description}</p>
      <form action={action} className="button-row">
        <button className="button outline" type="button" onClick={() => modal.current?.close()}>Cancel</button>
        <ConfirmButton danger={danger} />
      </form>
    </dialog>
  </>;
}

function ConfirmButton({ danger }) {
  const { pending } = useFormStatus();
  return <button className={'button ' + (danger ? 'danger' : 'dark')} type="submit" disabled={pending}>{pending ? 'Working…' : 'Confirm'}</button>;
}
