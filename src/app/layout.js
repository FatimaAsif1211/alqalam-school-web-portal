import "./globals.css";

export const metadata = {
  title: "Al-Qalam Grammar School — Muhammadi Town, Arifwala Campus",
  description:
    "Official website for Al-Qalam Grammar School Arifwala. Providing quality education, moral values, and academic excellence from Montessori to Matriculation.",
  keywords: [
    "Al-Qalam Grammar School",
    "Arifwala School",
    "Muhammadi Town Arifwala",
    "Best School in Arifwala",
    "Matriculation BISE Sahiwal",
    "Montessori Education"
  ],
  authors: [{ name: "Al-Qalam Grammar School Administration" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body>{children}</body>
    </html>
  );
}
