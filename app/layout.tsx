import "./globals.css";

export const metadata = {
  title: "Øresund Partners",
  description: "Intern portal for Øresund Partners",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="da">
      <body>{children}</body>
    </html>
  );
}
