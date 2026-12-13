// Present the payments first, then earn the admission on the final turn with the landing record.
export async function exhaustWithDeflection(act) {
  await act({ type: "enter-register" });
  const route = [
    ["elias", ["E-Q2"]],
    ["nora", ["E4"]],
    ["june", ["J-Q2", "J-Q1", "J-Q4", "J-F1"]],
    ["elias", ["E-Q1", "E-Q3"]],
    ["nora", ["N-Q1", "N-Q2", "N-Q3", "E3"]],
  ];
  let current;
  for (const [witnessId, exchanges] of route) {
    await act({ type: "select-witness", witnessId });
    for (const id of exchanges) {
      current = await act(id.includes("-") ? { type: "ask", witnessId, questionId: id }
        : { type: "confront", witnessId, evidenceId: id });
    }
  }
  return current;
}
