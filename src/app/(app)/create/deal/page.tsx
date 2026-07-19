import { redirect } from "next/navigation";

export const metadata = {
  title: "Create a deal",
};

/** Deals use the premium product listing flow with Deal pre-selected. */
export default function CreateDealPage() {
  redirect("/create/product?kind=DEAL");
}
