import Invitation from "./components/Invitation";
import { coupleNames } from "./data";

export default function Page() {
  return (
    <>
      <h1 className="sr-only">{coupleNames} wedding invitation</h1>
      <Invitation />
    </>
  );
}
