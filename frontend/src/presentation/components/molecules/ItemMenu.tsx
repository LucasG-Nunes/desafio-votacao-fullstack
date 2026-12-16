import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { LinkAnimado } from "@/presentation/components/atoms/LinkAnimado";
import { ICONE_DECORATIVO } from "@/presentation/constants/icones";
import { MOLA } from "@/presentation/utils/movimento";

interface ItemMenuProps {
  to: string;
  rotulo: string;
  Icone: LucideIcon;
  ativo: boolean;
  dica?: ReactNode;
  "data-testid"?: string;
}

export function ItemMenu({
  to,
  rotulo,
  Icone,
  ativo,
  dica,
  ...props
}: ItemMenuProps) {
  return (
    <LinkAnimado
      to={to}
      className="menu-item"
      {...props}
      aria-current={ativo ? "page" : undefined}
    >
      {ativo && (
        <motion.span
          layoutId="menu-destaque"
          className="menu-destaque"
          style={{ borderRadius: 12 }}
          transition={MOLA}
        />
      )}
      <span className="menu-conteudo">
        <Icone {...ICONE_DECORATIVO} />
        {rotulo}
        {dica}
      </span>
    </LinkAnimado>
  );
}
