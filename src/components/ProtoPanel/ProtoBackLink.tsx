"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { ProtoIcon } from "@/components/ProtoPanel/ProtoIcon";

// A página anterior é do portal: volta para ela. Sem histórico do portal (link
// aberto direto), o href leva a "Explorar dados". WHY não só o referrer: a
// navegação interna do Next não o atualiza; `canGoBack` só conta a mesma origem.
const cameFromPortal = (): boolean => {
  const { navigation } = window as { navigation?: { canGoBack: boolean } };

  if (navigation) return navigation.canGoBack;

  // Navegador sem a Navigation API.
  return (
    !!document.referrer &&
    new URL(document.referrer).origin === window.location.origin
  );
};

/**
 * Botão "Voltar" da capa (`.backbtn` do protótipo).
 *
 * @example <ProtoBackLink />
 */
export const ProtoBackLink = () => {
  const router = useRouter();
  const goBack = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!cameFromPortal()) return;
    event.preventDefault();
    router.back();
  };

  return (
    <Link
      href="/explore"
      onClick={goBack}
      className="inline-flex items-center gap-2.5 rounded-[6px] py-1.5 pr-2 text-sm font-semibold text-inherit no-underline hover:underline hover:underline-offset-3 focus-visible:outline-[2.5px] focus-visible:outline-offset-2 focus-visible:outline-(--proto-accent-strong)"
    >
      <ProtoIcon name="back" size={20} stroke={2.2} />
      Voltar
    </Link>
  );
};
