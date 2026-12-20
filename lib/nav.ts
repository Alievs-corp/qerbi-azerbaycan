export type NavLink = { label: string; href: string };
export type NavGroup = { label: string; children: NavLink[] };
export type NavItem = NavLink | NavGroup;

export const NAV: NavItem[] = [
  { label: "Tariximiz", href: "/tariximiz/" },
  { label: "Mahallar və kəndlər", href: "/mahallar/" },
  { label: "Şəxsiyyətlər", href: "/sexsiyyetler/" },
  { label: "Mədəni irsimiz", href: "/medeni-irs/" },
  {
    label: "Arxiv",
    children: [
      { label: "Tarixi xəritələr", href: "/xeriteler/" },
      { label: "Sənədlər və arxiv", href: "/senedler/" },
      { label: "Araşdırmalar", href: "/arasdirmalar/" },
      { label: "Foto və video", href: "/foto-video/" },
      { label: "Xatirələr", href: "/xatireler/" },
    ],
  },
  {
    label: "Layihə",
    children: [
      { label: "Layihə haqqında", href: "/layihe-haqqinda/" },
      { label: "Haqqımızda", href: "/haqqimizda/" },
      { label: "Məqsəd və missiya", href: "/meqsed/" },
      { label: "Mənbələr və istinadlar", href: "/menbeler/" },
      { label: "Əlaqə", href: "/elaqe/" },
    ],
  },
];

export const CTA: NavLink = { label: "Material göndər", href: "/material-gonder/" };
export const PHONE = { display: "050 228 29 31", tel: "+994502282931", whatsapp: "https://wa.me/994502282931" };

export const isGroup = (i: NavItem): i is NavGroup => "children" in i;
