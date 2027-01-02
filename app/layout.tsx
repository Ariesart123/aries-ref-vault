import "./globals.css";
import "./apple.css";
export const metadata = { title: { default: "Aries Ref Vault", template: "%s | Aries Ref Vault" }, robots: "noindex" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Manrope:wght@500;700;800&display=swap" /></head><body>{children}</body></html>;
}
