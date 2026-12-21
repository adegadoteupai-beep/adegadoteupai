import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Adega do Teu Pai | Vinhos, frios e bons momentos",
  description:
    "Escolha vinhos, frios e combinações para compartilhar. Conheça a vitrine da Adega do Teu Pai e faça seu pedido direto com a adega.",
  applicationName: "Adega do Teu Pai",
  openGraph: {
    title: "Adega do Teu Pai | Vinhos, frios e bons momentos",
    description: "Um bom vinho, uma mesa gostosa e a companhia certa.",
    type: "website",
    locale: "pt_BR",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
