import { useLayoutEffect, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import Elias from './ui/elias-author-hero'
import type { EliasBook } from './ui/elias-author-hero'

const projects: EliasBook[] = [
  {
    label: 'Projet Data & BI',
    title: 'Suivi de l’appétence au risque',
    coverLines: ['Suivi du', 'risque'],
    topics: ['ETL', 'Reporting'],
    art: 'sunrise',
    colors: { cover: '#f9deed', type: '#551738', spine: '#d67ca8' },
    chapter: 'Attijariwafa Bank',
    chapterTitle: 'Indicateurs de risque',
    text: 'Conception d’un tableau de bord décisionnel, de la préparation des données aux rapports SAP BusinessObjects.'
  },
  {
    label: 'Application web',
    title: 'Gestion des congés',
    coverLines: ['Gestion', 'des congés'],
    topics: ['Vue.js', 'MongoDB'],
    art: 'lamp',
    colors: { cover: '#f4d7e7', type: '#551738', spine: '#bd6b96' },
    chapter: 'Agence Urbaine de Casablanca',
    chapterTitle: 'Gestion des demandes',
    text: 'Développement d’une application de gestion des congés avec Vue.js, Express.js et MongoDB.'
  },
  {
    label: 'Application web',
    title: 'Application e-commerce',
    coverLines: ['Application', 'e-commerce'],
    topics: ['Django', 'Bootstrap'],
    art: 'path',
    colors: { cover: '#fbedf5', type: '#551738', spine: '#d599bb' },
    chapter: 'CBI',
    chapterTitle: 'Boutique en ligne',
    text: 'Développement d’une application e-commerce avec Django et Bootstrap.'
  }
]

function subscribeToMotion(callback: () => void) {
  const observer = new MutationObserver(callback)
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-motion'] })
  return () => observer.disconnect()
}

const initialHash = window.location.hash
const linkedSection = initialHash && initialHash !== '#accueil'
  ? document.getElementById(initialHash.slice(1))
  : null

function PortfolioHero() {
  useLayoutEffect(() => {
    linkedSection?.scrollIntoView({ behavior: 'instant' })
  }, [])

  const reduced = useSyncExternalStore(subscribeToMotion, () => document.body.dataset.motion === 'reduced')

  return (
    <Elias
      reducedMotion={reduced}
      skipSplash={Boolean(linkedSection)}
      brand={{ name: 'Marya', href: '#accueil' }}
      navLinks={{
        left: [{ label: 'Projets', href: '#projets' }, { label: 'Compétences', href: '#expertise' }],
        right: [{ label: 'Parcours', href: '#parcours' }, { label: 'Certifications', href: '#certificats' }]
      }}
      navCta={{ label: 'Contact', href: '#contact' }}
      navStatus={{ label: 'Basée à', detail: 'Casablanca' }}
      name={{ first: 'Marya', last: 'Esseqally' }}
      intro={{
        roles: ['Data Analytics', 'Business Intelligence'],
        headline: ['Des données', 'au tableau de bord.'],
        description: 'Ingénieure en informatique, option MIAGE. Je prépare les données et conçois des tableaux de bord pour suivre les indicateurs métier.'
      }}
      portrait={{ src: './assets/marya-cv-portrait-transparent.webp', width: 1000, height: 1000, alt: 'Portrait de Marya Esseqally extrait de son CV' }}
      books={projects}
      bookCard={{ href: '#projets', open: 'Ouvrir', close: 'Fermer et passer au projet suivant', folio: '1' }}
      letter={{
        eyebrow: 'Carnet de travail',
        greeting: 'De la donnée à la décision',
        stamp: 'Carnet',
        postmark: 'Marya',
        seal: 'M',
        sealing: 'Page terminée',
        counter: 'Page',
        messages: [
          'Préparer les données de différentes sources et en contrôler la qualité avec SQL.',
          'Construire des traitements ETL pour alimenter les entrepôts de données.',
          'Concevoir des tableaux de bord pour suivre les indicateurs métier.'
        ]
      }}
      socialLinks={[
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/marya-esseqally-686690281/' },
        { label: 'GitHub', href: 'https://github.com/MaryaEsseqally' },
        { label: 'E-mail', href: 'mailto:maryaesseqally@gmail.com' }
      ]}
    />
  )
}

const mount = document.getElementById('portfolio-hero')
if (!mount) throw new Error('Missing portfolio hero container')
createRoot(mount).render(<PortfolioHero />)
