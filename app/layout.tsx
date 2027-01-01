import "./globals.css";
export const metadata = { title: "Aries Ref Vault", robots: "noindex" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
