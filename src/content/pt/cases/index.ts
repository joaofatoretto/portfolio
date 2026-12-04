/* The case studies in Portuguese, in the same order as ../../cases/index.ts. Each entry keeps the English entry's data
   (slug, client, model, platforms, images) and replaces its text. Claims must match ../resume/master/career.md. */
import { CASES as EN } from '../../cases';
import type { CaseStudy } from '../../cases/types';
import * as promotions from './promotions-discoverability';
import * as benefits from './benefits-card-app';
import * as photo from './photo-editing';
import * as tempo from './tempo-landing-page';
import * as roofsilo from './roofsilo';
import * as sophia from './sophia-mental-health';
import * as ssrp from './ssrp-dashboards';

const strip = (s: string) => s.replace(/^@/, '').replace(/ @/g, ' ');
const [enTempo, enRoofsilo, enSsrp, enPromotions, enBenefits, enPhoto, enSophia] = EN;

export const CASES: CaseStudy[] = [
  {
    ...enTempo,
    title: tempo.original.title,
    industry: 'SaaS de IA',
    summary: 'Um redesign completo da landing page para reposicionar no mercado a Tempo, uma startup de IA apoiada pela Y Combinator.',
    result: 'Reposicionamento de mercado',
    problem: 'A Tempo estava trocando o foco de desenvolvedores e fundadores para designers, e a landing page precisava contar essa nova história.',
    outcome: 'Uma landing page que muda como as pessoas veem a marca e conta aos designers uma história clara: construa o código você mesmo, sem o handoff.',
    subtitle: tempo.original.subtitle,
    meta: { ...tempo.meta },
    body: tempo.body,
  },
  {
    ...enRoofsilo,
    title: roofsilo.original.title,
    industry: 'Telhados',
    summary: 'A RoofSilo é um CRM para empresas de telhados em que a IA atende e faz ligações em nome da empresa. O cliente chegou à Tempo com um protótipo feito no vibe coding e, com um designer júnior e um desenvolvedor, eu o transformei em um produto completo, em produção.',
    role: 'Product Designer Sênior',
    result: 'De protótipo feito no vibe coding a um CRM com IA em produção',
    problem: 'O protótipo provava a ideia, mas tinha cara de vibe coding, e vários fluxos não eram fáceis de usar. Algumas partes importantes do produto nem existiam.',
    outcome: 'Um CRM completo em produção com design system próprio (shadcn/ui adaptado à marca RoofSilo): dashboard, pipelines, conversas, calendário, relatórios, automações, onboarding e as configurações da IA SiloPilot.',
    subtitle: roofsilo.original.subtitle,
    meta: { ...roofsilo.meta },
    body: roofsilo.body,
  },
  {
    ...enSsrp,
    title: ssrp.original.title,
    industry: 'Estudos clínicos',
    summary: 'Dois dashboards que mostram se um estudo clínico está recrutando pacientes dentro do plano: um para o time que conduz o estudo inteiro, um para cada site de pesquisa. Este case é protegido por senha.',
    role: 'Product Designer Sênior',
    result: 'Dois dashboards por perfil, lançados',
    subtitle: ssrp.original.subtitle,
    meta: { ...ssrp.meta },
    locked: ssrp.locked,
  },
  {
    ...enPromotions,
    title: promotions.original.title,
    summary: 'O CTO pediu um cronômetro de contagem regressiva. Os dados do funil e os tickets de suporte mostraram o problema real: as pessoas não encontravam as promoções. Redesenhei a home, dei ao marketing um backoffice para as listas de promoções e refiz a busca.',
    role: 'UX/UI Designer Sênior',
    result: '+15% de adição ao carrinho · 90% de sucesso na busca',
    problem: 'O CTO pediu um cronômetro para as promoções relâmpago. Conversando com os stakeholders, o objetivo real era ter mais pedidos por dia.',
    outcome: 'Um teste A/B mostrou um aumento de 15% na conversão de adição ao carrinho. A nova busca chegou a 90% de taxa de sucesso.',
    subtitle: promotions.original.subtitle,
    meta: { ...promotions.meta },
    body: promotions.body,
  },
  {
    ...enBenefits,
    title: benefits.original.title,
    summary: 'A Foodpass vendia cestas básicas personalizáveis para empresas como benefício para os funcionários. Liderei o design do seu segundo negócio, um cartão multibenefícios, lançado dentro do mesmo app em cerca de dois meses, para trabalhadores de chão de fábrica que usavam o celular só para ligar e mandar mensagem. Um ano depois, voltei como freelancer para lançar os cartões físicos.',
    role: 'UX/UI Designer Sênior',
    result: 'Abriu as vendas para empresas com 500+ funcionários',
    problem: 'Transformar um app feito para cestas básicas em um produto de fintech, rápido o bastante para pegar os clientes interessados, para pessoas que quase não usam tecnologia.',
    outcome: 'Um MVP lançado para os primeiros clientes enquanto eles ainda estavam interessados, depois levado a funcionários de várias empresas. Abriu as vendas para empresas com 500+ funcionários e deu a um time pequeno uma segunda fonte de receita.',
    subtitle: benefits.original.subtitle,
    meta: { ...benefits.meta, team: strip(benefits.meta.team) },
    body: benefits.body,
  },
  {
    ...enPhoto,
    title: photo.original.title,
    industry: 'Casamentos',
    summary: 'A edição de fotos era a dor número um do criador de sites de casamento e atingia cerca de 5.000 dos 30.000 casais todos os dias. Redesenhei o editor de imagens do criador de sites.',
    result: 'Redesenhei a dor nº 1, sentida por ~16% dos usuários',
    problem: 'Mais de 16% dos casais relatavam dificuldade para editar imagens. Era a maior dor do editor de sites, e o suporte muitas vezes corrigia as fotos à mão.',
    outcome: 'Uma solução enxuta, fácil de implementar com o menor esforço possível: usava só a API de imagens que o time já tinha. Pronta para desenvolver, com protótipos para desktop e celular, um plano de lançamento em fases e um documento de requisitos com critérios de aceite.',
    subtitle: photo.original.subtitle,
    meta: { ...photo.meta },
    body: photo.body,
  },
  {
    ...enSophia,
    title: sophia.original.title,
    industry: 'Saúde mental',
    summary: 'Um projeto de estudo do meu curso de UX, em um grupo de três. Quase 250 respostas de questionário e mais de 20 entrevistas mostraram que o dinheiro não era o que afastava as pessoas da terapia: elas não encontravam um psicólogo em quem confiar. Desenhamos a Sophia, um app que conecta pacientes ao psicólogo certo, e testamos com usuários.',
    result: 'Quase 250 respostas de questionário · 20+ entrevistas · 5 testes de usabilidade',
    problem: 'Segundo a OMS, o Brasil é o país mais ansioso do mundo, e a pandemia piorou o quadro. O que impede os brasileiros de cuidar da saúde mental e seguir em tratamento?',
    outcome: 'A Sophia, um web app pensado primeiro para o celular, que conecta pacientes a um psicólogo em quem possam confiar e oferece atendimento de emergência. Testes de usabilidade com 5 usuários levaram a quatro mudanças antes do protótipo de alta fidelidade.',
    subtitle: sophia.original.subtitle,
    meta: { ...sophia.meta },
    body: sophia.body,
  },
];
