/** Route for a discovery detail surface based on type. */
export function discoveryDetailHref(input: { id: string; type: string }) {
  if (input.type === "PRODUCT" || input.type === "DEAL") {
    return `/product/${input.id}`;
  }
  if (input.type === "EVENT") {
    return `/event/${input.id}`;
  }
  if (input.type === "JOB") {
    return `/job/${input.id}`;
  }
  if (input.type === "PROPERTY") {
    return `/property/${input.id}`;
  }
  return `/discoveries/${input.id}`;
}
