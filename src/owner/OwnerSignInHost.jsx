import { ownerSignIn } from "./ownerSignIn";
import { SignInDialog } from "./SignInDialog";

// The /owner sign-in dialog, opened in place from the footer of the installed app (Footer.jsx
// imports this file only when the link is tapped). Supabase loads only when the form is
// submitted (session.js). A confirmed owner gets the view set to Private and the home page
// reloads, so the YTD section picks up the session and shows the money tiles.
export default function OwnerSignInHost({ onClose }) {
  const onSignIn = async (email, password) => {
    const result = await ownerSignIn(email, password);
    if (result.ok) window.location.replace("/");
    return result;
  };

  return <SignInDialog onSignIn={onSignIn} onClose={onClose} />;
}
