// Iskalnik in klepet odpre več gumbov na različnih mestih, zato gre signal
// prek dogodka in ne prek lastnosti komponent.
function signal(name: string) {
  return {
    send: () => {
      dispatchEvent(new Event(name));
    },
    on: (run: () => void) => {
      addEventListener(name, run);
      return () => removeEventListener(name, run);
    },
  };
}

export const palette = signal("dc-palette");
export const chat = signal("dc-chat");
