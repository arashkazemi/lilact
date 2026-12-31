import { useActionState, Spinner } from "lilact";

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// It receives the previous state and the data of the form, and returns the next state.
async function subscribe(previous, data) {
  const email = data.get("email");
  await wait(1200);

  // The form is reset after its action, so the address is given back to be corrected.
  if (email.endsWith("@example.com")) return { email, error: "Use your real address." };
  return { message: `Thanks, ${email} is subscribed.` };
}

export default function Newsletter() {
  const [state, submit, isPending] = useActionState(subscribe, {});

  return (
    <form action={submit} className="stack">
      <h2>Newsletter</h2>
      <div className="row">
        <input name="email" type="email" required placeholder="you@example.com" aria-label="Email"
          defaultValue={state.email} />
        <button className="primary" disabled={isPending}>subscribe</button>
        {isPending && <Spinner size={18} strokeWidth={2} style={{ width: 18 }} />}
      </div>
      <p className="soft" role="status">
        {isPending ? "Sending..." : state.error ?? state.message ?? "Try an address of example.com, and another one."}
      </p>
    </form>
  );
}
