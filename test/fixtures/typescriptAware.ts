// Reported by ESLint 8 only, see `differences.noLongerReported`
export class ParameterProperty {
  constructor(private readonly value: string) {}

  read() {
    return this.value;
  }
}

// Reported by both
type UsesLater = { later: Later };
type Later = { value: UsesLater | null };

export const poll = (next: () => Later) => {
  while (true) {
    if (next().value === null) return;
  }
};
