"use client";

import { useCaseCommand } from "@/app/components/use-case-command";

export function EnterRegister({ owner, revision }: { owner: string; revision: number }) {
  const command = useCaseCommand(owner, revision);
  return <>
    <button className="primary-action" type="button" disabled={!command.ready}
      onClick={() => void command.send({ type: "enter-register" })}>Enter interview register</button>
    {command.feedback}
  </>;
}
