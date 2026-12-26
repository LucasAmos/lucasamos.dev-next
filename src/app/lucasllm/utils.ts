import { HttpError } from "@/lib/HttpError";

export async function initiateConversation(
  prompt: string,
  token: string,
  messageHistory: any
): Promise<ReadableStreamDefaultReader<Uint8Array<ArrayBuffer>>> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_LUCAS_LLM_URL}/production_stage/sme_assistant`,
    {
      method: "POST",
      headers: {
        "x-api-key": token || "",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt, messageHistory })
    }
  );

  if (response.status === 403) {
    throw new HttpError("Unauthorized", 401);
  }
  if (!response.ok) {
    throw new HttpError("The request did not succeed!", 500);
  }
  if (!response.body) {
    throw new HttpError("An invalid response was returned!", 500);
  }
  return response.body.getReader();
}
