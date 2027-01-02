export default function Privacy() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return <main className="max-w-2xl! space-y-4"><h1>Privacy and terms</h1>
    <p>Aries Ref Vault is run by Aries.</p>
    <h2>What we store</h2><p>When you sign in with Google, Firebase keeps your account details such as name, email and profile photo. We store the videos, groups and access requests you create. Favorites and notes stay in your browser.</p>
    <h2>Who can see it</h2><p>Group content and member emails are visible to that group’s members. The site admin can see accounts and groups and can remove them.</p>
    <h2>Services used</h2><p>Google Firebase, Google Sheets, YouTube and Vercel. Playing a video is also covered by YouTube’s own terms and privacy policy.</p>
    <h2>Rules</h2><p>Only add content you are allowed to share. Accounts that misuse the service can be blocked.</p>
    <h2>Your data</h2><p>{contact ? <>To delete your account or data, write to {contact}.</> : "To delete your account or data, contact the person who invited you."}</p>
    <a href="/login">Back to sign in</a></main>;
}
