<script setup lang="ts">
/**
 * Page with trees: papers beside the one that people have chosen, which changes without opening another page, and
 * files to download, one of these trees with triangles.
 */
useHead({ title: 'Dateien' })

/**
 * Paper of the association.
 */
interface Paper {
  /** Name of the paper in the address. */
  id: string
  /** Title of the paper. */
  title: string
}

/**
 * Folder with papers.
 */
interface Folder {
  /** Title of the folder. */
  title: string
  /** Papers of the folder. */
  papers: Paper[]
  /** Folders inside the folder. */
  folders?: Folder[]
}

/**
 * All folders.
 */
const FOLDERS: Folder[] = [
  {
    title: 'Verein',
    papers: [
      { id: 'statute', title: 'Satzung' },
      { id: 'fees', title: 'Beitragsordnung' },
    ],
    folders: [
      {
        title: 'Datenschutz',
        papers: [
          { id: 'deletion', title: 'Löschkonzept für alte Daten' },
          { id: 'impact', title: 'Datenschutz-Folgenabschätzung für die Mitgliederverwaltung' },
        ],
      },
    ],
  },
  {
    title: 'Presse',
    papers: [
      { id: 'release', title: 'Mitteilung zum Start' },
      { id: 'facts', title: 'Zahlen für die Presse' },
    ],
    folders: [
      {
        title: 'Texte über uns',
        papers: [
          { id: 'short', title: 'Kurzer Text über uns' },
          { id: 'long', title: 'Langer Text über uns' },
        ],
      },
    ],
  },
]

/**
 * Address of the page, which names the chosen paper.
 */
const route = useRoute()

/**
 * Paper that people have chosen.
 */
const chosenPaper = computed(() =>
  FOLDERS.flatMap(({ papers, folders = [] }) => [papers, ...folders.map((inner) => inner.papers)])
    .flat()
    .find(({ id }) => id === route.query.paper),
)

/**
 * Whether the branch with the motifs is open.
 */
const areMotifsOpen = ref(false)

/**
 * Writes the address of a paper.
 *
 * @param paper - Paper of a folder.
 * @returns The address.
 */
function addressOf(paper: Paper): string {
  return `/files?paper=${paper.id}`
}
</script>

<template>
  <h1>Dateien</h1>
  <h2>Unterlagen</h2>
  <div class="split">
    <DbfTree id="papers" aria-label="Unterlagen">
      <DbfTreeLink to="/files">Alle Unterlagen</DbfTreeLink>
      <DbfTreeBranch v-for="{ title, papers, folders } in FOLDERS" :key="title" :title>
        <DbfTreeLink v-for="paper in papers" :key="paper.id" :to="addressOf(paper)">
          {{ paper.title }}
        </DbfTreeLink>
        <DbfTreeBranch v-for="inner in folders" :key="inner.title" :title="inner.title">
          <DbfTreeLink v-for="paper in inner.papers" :key="paper.id" :to="addressOf(paper)">
            {{ paper.title }}
          </DbfTreeLink>
        </DbfTreeBranch>
      </DbfTreeBranch>
    </DbfTree>
    <div class="stack">
      <h3>{{ chosenPaper?.title ?? 'Alle Unterlagen' }}</h3>
      <p v-if="chosenPaper">Hier siehst du „{{ chosenPaper.title }}“.</p>
      <p v-else>Wähl links aus, was du lesen möchtest.</p>
    </div>
  </div>
  <h2>Logo</h2>
  <p>
    Für den Druck mit einer Farbe gibt es
    <DbfLink to="#one-color">einfarbige Fassungen</DbfLink>.
  </p>
  <DbfTree id="logos" aria-label="Logo">
    <DbfTreeBranch title="Logo mit Namen">
      <DbfTreeLink to="/logo-wordmark.svg" :file="{ format: 'SVG', bytes: 16_384 }">
        Logo mit Namen für helle Flächen
      </DbfTreeLink>
      <DbfTreeLink to="https://www.w3.org/Graphics/SVG/">Das Format SVG</DbfTreeLink>
    </DbfTreeBranch>
    <DbfTreeBranch title="Bildmarke">
      <DbfTreeLink to="/logo.svg" :file="{ format: 'SVG', bytes: 5616 }">
        Bildmarke für helle Flächen
      </DbfTreeLink>
      <DbfTreeBranch id="one-color" title="Einfarbige Fassungen">
        <DbfTreeLink to="/logo-blue.svg" :file="{ format: 'SVG', bytes: 5851 }">
          Bildmarke in Blau
        </DbfTreeLink>
        <DbfTreeLink to="/logo-black.svg" :file="{ format: 'SVG', bytes: 5851 }">
          Bildmarke in Schwarz
        </DbfTreeLink>
      </DbfTreeBranch>
    </DbfTreeBranch>
    <DbfTreeLink to="/settings" sign-in-required>Eigene Dateien</DbfTreeLink>
  </DbfTree>
  <h2>Motive</h2>
  <DbfTree id="motifs" triangles aria-label="Motive">
    <DbfTreeBranch v-model:open="areMotifsOpen" title="Aus der Bildmarke">
      <DbfTreeLink to="/bubble.svg" :file="{ format: 'SVG', bytes: 2048 }">Sprechblase</DbfTreeLink>
      <DbfTreeLink to="/dots.svg" :file="{ format: 'SVG', bytes: 1024 }">Drei Punkte</DbfTreeLink>
    </DbfTreeBranch>
    <DbfTreeBranch title="Fotos" open>
      <DbfTreeLink to="/team.jpg" :file="{ format: 'JPG', bytes: 912_000 }">
        Foto vom Team
      </DbfTreeLink>
      <DbfTreeLink to="/office.jpg" :file="{ format: 'JPG', bytes: 854_000 }">
        Foto vom Büro
      </DbfTreeLink>
    </DbfTreeBranch>
  </DbfTree>
  <p v-if="areMotifsOpen">Du darfst alle Motive frei verwenden.</p>
</template>
