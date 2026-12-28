import { useRef, useState, type FormEvent } from 'react';
import { switchExperience } from '../../experience';

/** A quiet footer button. With the right code it swaps the home page in this browser. */
export function SwitchVersion() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);

  const open = () => {
    setCode('');
    setWrong(false);
    dialog.current?.showModal();
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (await switchExperience(code)) window.scrollTo({ top: 0, behavior: 'instant' });
    else setWrong(true);
  };

  return (
    <>
      <button type="button" className="switch-open" onClick={open}>Switch version</button>
      <dialog ref={dialog} className="switch" aria-labelledby="switch-title">
        <form onSubmit={submit}>
          <h3 id="switch-title">Enter your code</h3>
          <input
            type="text" inputMode="numeric" autoComplete="off" maxLength={10} autoFocus
            aria-label="10-digit code" aria-invalid={wrong} aria-describedby="switch-note"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ''));
              setWrong(false);
            }}
          />
          <p id="switch-note" role="status" className={wrong ? 'warn' : undefined}>
            {wrong ? 'That code isn’t right.' : '10 digits'}
          </p>
          <div>
            <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
            <button type="submit" disabled={code.length !== 10}>Switch</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
