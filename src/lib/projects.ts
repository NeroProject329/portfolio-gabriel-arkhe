export const projectCategories = [
  "SaaS",
  "Landing Page",
  "Loja",
  "Dashboard",
  "Sistema",
] as const;

type Project = {
  slug: string;
  title: string;
  category: (typeof projectCategories)[number];
  image: string;
  description: string;
  featured?: boolean;
  liveUrl?: string;
};

export function projectPath(slug: string) {
  return `/portfolio/${slug}`;
}

export const projects: readonly Project[] = [
  {
    slug: "saas-marcenaria",
    title: "SaaS Marcenaria",
    category: "SaaS",
    image: "/images/projetos-em-destaque/Projeto1.png",
    description: "Gestão para marcenarias, com uma interface que reúne orçamentos, projetos, clientes e indicadores financeiros.",
    featured: true,
  },
  {
    slug: "saas-de-investimentos",
    title: "SaaS de Investimentos",
    category: "SaaS",
    image: "/images/projetos-em-destaque/Projeto2.png",
    description: "Plataforma para acompanhar o patrimônio, visualizar o desempenho dos investimentos e entender a distribuição da carteira.",
    featured: true,
  },
  {
    slug: "landing-page-premium",
    title: "Landing Page Premium",
    category: "Landing Page",
    image: "/images/projetos-em-destaque/Projeto3.png",
    description: "Página de lançamento com foco no produto, imagens de alto contraste e acesso direto à prévia e à compra.",
  },
  {
    slug: "loja-virtual",
    title: "Loja Virtual",
    category: "Loja",
    image: "/images/projetos-em-destaque/Projeto4.png",
    description: "Vitrine de moda com navegação por coleção, destaque para as peças e informações de compra no primeiro contato com o catálogo.",
  },
  {
    slug: "dashboard-analytics",
    title: "Dashboard Analytics",
    category: "Dashboard",
    image: "/images/projetos-em-destaque/projeto5.png",
    description: "Painel que reúne métricas de audiência, conversão e receita com gráficos de evolução e distribuição por dispositivo.",
  },
  {
    slug: "checkout-e-pagamento",
    title: "Checkout & Pagamento",
    category: "Sistema",
    image: "/images/projetos-em-destaque/projeto6.png",
    description: "Fluxo de checkout com revisão do pedido, escolha do meio de pagamento e confirmação de compra.",
  },
];
