import { handleProblem, slugify } from "@/lib/handles";
import { isHandleTaken } from "@/lib/queries";

export type HandleCheck = {
  handle: string;
  available: boolean;
  message: string;
  suggestion?: string;
};

/** Live check for the address fields: `/api/handles?q=Hania Yousaf`. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";
  const handle = slugify(query.slice(0, 200));
  const reply = (check: Omit<HandleCheck, "handle">) =>
    Response.json({ handle, ...check } satisfies HandleCheck);

  const problem = handleProblem(handle);
  if (problem) return reply({ available: false, message: problem });
  if (!(await isHandleTaken(handle))) {
    return reply({ available: true, message: "This address is free." });
  }

  for (const ending of ["2", "3", "studio", "work", "online"]) {
    const suggestion = `${handle.slice(0, 22)}-${ending}`;
    if (!handleProblem(suggestion) && !(await isHandleTaken(suggestion))) {
      return reply({
        available: false,
        message: "This address is taken.",
        suggestion,
      });
    }
  }
  return reply({ available: false, message: "This address is taken." });
}
