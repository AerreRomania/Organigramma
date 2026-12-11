/**
 * Organigramma Egito — structured from Organigramma Egito.xlsx
 * Source sheets: Tessitura, Confezione, Lavanderia, Stiro,
 * Struttura GLAES, Amministrazione, Manutenzione, Riepilogo
 */
window.ORG_DATA = {
  siteName: "Egito",
  company: "Egito",
  subtitle: "Struttura organizzativa produttiva",
  note: 'Il conteggio è senza reparto "Sartoria".',
  total: 385,
  departments: [
    {
      id: "tessitura",
      name: "Tessitura",
      headcount: 108,
      accent: "#1a6b5c",
      meta: { retelinee: 140, squadre: ["Squadra 1", "Squadra 2"] },
      description:
        "Reparto tessitura su due squadre, con ruoli di produzione, controllo qualità e supervisione.",
      hierarchy: [
        {
          role: "Supervisione",
          kind: "management",
          children: [
            {
              role: "Capi turno",
              code: "C",
              count: 4,
              note: "Con Responsabile",
              squadre: { s1: 1, s2: 1, resp: 2 },
            },
            {
              role: "Capi squadra",
              code: "C",
              count: 8,
              squadre: { s1: 4, s2: 4 },
            },
          ],
        },
        {
          role: "Produzione",
          kind: "ops",
          children: [
            {
              role: "Programm. Macchine",
              code: "G",
              count: 3,
              squadre: { s1: 1, s2: 1, resp: 1 },
            },
            {
              role: "Magazziniere Filato",
              code: "G",
              count: 4,
              squadre: { s1: 1, s2: 2, resp: 1 },
            },
            { role: "Roccatura", code: "T", count: 4, squadre: { s1: 2, s2: 2 } },
            { role: "Sfilo teli", code: "G", count: 2, squadre: { s1: 1, s2: 1 } },
            {
              role: "Schede tess / campionario",
              code: "G",
              count: 2,
              squadre: { s1: 1, resp: 1 },
            },
            {
              role: "Programm. Shima",
              code: "G",
              count: 9,
              squadre: { s1: 4, s2: 4, resp: 1 },
            },
            {
              role: "Turnisti",
              code: "C",
              count: 38,
              squadre: { s1: 19, s2: 19 },
            },
          ],
        },
        {
          role: "Qualità & finitura",
          kind: "quality",
          children: [
            {
              role: "Controllo Qualità",
              code: "T",
              count: 8,
              squadre: { s1: 3, s2: 3, resp: 2 },
            },
            {
              role: "Controllo tavolo",
              code: "G",
              count: 2,
              squadre: { s1: 1, s2: 1 },
            },
            {
              role: "Rammendo",
              code: "G",
              count: 8,
              squadre: { s1: 3, s2: 4, resp: 1 },
            },
            {
              role: "Pacchi",
              code: "G",
              count: 3,
              squadre: { s1: 1, s2: 1, resp: 1 },
            },
          ],
        },
        {
          role: "Manutenzione & servizi",
          kind: "support",
          children: [
            {
              role: "Meccanico",
              code: "G/T",
              count: 9,
              squadre: { s1: 3, s2: 3, resp: 3 },
            },
            {
              role: "Pulitore",
              code: "G",
              count: 3,
              squadre: { s1: 2, s2: 1, resp: 1 },
              people: [
                { name: "Aleksandar Tanasijević", squadra: "Squadra 1" },
                { name: "Borivoje Zdravković", squadra: "Squadra 2" },
              ],
            },
            { role: "Pulizie ordinarie", count: 1 },
          ],
        },
      ],
    },
    {
      id: "confezione",
      name: "Confezione",
      headcount: 182,
      accent: "#2c4a7c",
      description:
        "Dodici linee di confezione (≈14 persone ciascuna) più ruoli tecnici, rammendo e personale indiretto.",
      hierarchy: [
        {
          role: "Linee di produzione",
          kind: "ops",
          count: 168,
          note: "Totale linee — 12 linee × 14 ruoli",
          children: [
            {
              role: "Modello linea tipo",
              kind: "line-template",
              count: 14,
              phases: [
                { role: "Capolinea", count: 1 },
                { role: "Manichino", count: 1 },
                { role: "T/C", count: 1 },
                { role: "Rimaglio spalle", count: 1 },
                { role: "Rimaglio colli", count: 2 },
                { role: "Rimaglio maniche", count: 4 },
                { role: "O/V", count: 2 },
                { role: "Travetta", count: 1 },
                { role: "Rifinitura", count: 1 },
              ],
              lines: [
                "Linea 1",
                "Linea 2",
                "Linea 3",
                "Linea 4",
                "Linea 5",
                "Linea 6",
                "Linea 7",
                "Linea 8",
                "Linea 9",
                "Linea 10",
                "Linea 11*",
                "Linea 12*",
              ],
            },
          ],
        },
        {
          role: "Altre persone",
          kind: "support",
          count: 4,
          children: [
            { role: "Tecnica", count: 3 },
            { role: "CQ interna", count: 1 },
          ],
        },
        {
          role: "Rammendo",
          kind: "quality",
          count: 4,
          children: [{ role: "Rammendo", count: 4 }],
        },
        {
          role: "Persone indirette",
          kind: "support",
          count: 6,
          children: [
            { role: "Programmazione", count: 1 },
            { role: "UTM", count: 2 },
            { role: "Magazziniere", count: 2 },
            { role: "Pulizia", count: 1 },
          ],
        },
      ],
    },
    {
      id: "lavanderia",
      name: "Lavanderia",
      headcount: 5,
      accent: "#3d6e8c",
      description: "Reparto lavanderia compatto con responsabile e operatori.",
      hierarchy: [
        {
          role: "Organico",
          kind: "ops",
          children: [
            { role: "Responsabile", count: 1, level: "lead" },
            { role: "Meccanico", count: 1 },
            { role: "Operatori", count: 2 },
            { role: "Magazziniere", count: 1 },
          ],
        },
      ],
    },
    {
      id: "stiro",
      name: "Stiro",
      headcount: 69,
      accent: "#8a5a2b",
      description:
        "Due squadre di stiro su cinque linee, con supporto tecnico e qualità.",
      hierarchy: [
        {
          role: "Squadra 1",
          kind: "ops",
          note: "Capolinea + Linee 1–3",
          children: [
            { role: "Capolinea", count: 1, level: "lead" },
            {
              role: "Linea 1",
              count: 16,
              phases: [
                "Et. Copp. ×2",
                "Manichino ×3",
                "Rammendo ×2",
                "Capo linea pressa",
                "Pressa ×2",
                "Cartellini",
                "Piego ×4",
                "Abaco",
              ],
            },
            {
              role: "Linea 2",
              count: 14,
              phases: [
                "Et. Copp. / Et. Comp.",
                "Divisione taglie pressa",
                "Manichino ×3",
                "Rammendo ×2",
                "Pressa ×3",
                "Piego ×2",
              ],
            },
            {
              role: "Linea 3",
              count: 14,
              phases: [
                "Et. Copp. / Et. Comp.",
                "Manichino ×3",
                "Rammendo",
                "Pressa ×3",
                "Cartellini",
                "Piego ×3",
              ],
            },
          ],
        },
        {
          role: "Squadra 2",
          kind: "ops",
          note: "Capolinea + Linee 4–5",
          children: [
            { role: "Capolinea", count: 1, level: "lead" },
            {
              role: "Linea 4",
              count: 16,
              phases: [
                "ET.Copp. / ET. Comp.",
                "Et. Copp.",
                "Divisione taglie",
                "Manichino ×3",
                "Rammendo",
                "Capo linea pressa",
                "Pressa ×3",
                "Cartellini",
                "Piego ×3",
                "Abaco",
              ],
            },
            {
              role: "Linea 5",
              count: 16,
              phases: [
                "Et. Copp. / Et. Comp.",
                "Divisione taglie pressa",
                "Manichino ×3",
                "Rammendo",
                "Pressa ×4",
                "Cartellini",
                "Piego ×3",
              ],
            },
          ],
        },
        {
          role: "Programmazione stiro & supporto",
          kind: "support",
          count: 7,
          children: [
            { role: "Tempi e metodi", count: 1 },
            { role: "Tecnica etichette", count: 1 },
            { role: "Tecnica piego", count: 1 },
            { role: "Controllo qualità", count: 1 },
            { role: "Magazzino e documenti", count: 1 },
            { role: "Meccanico", count: 1 },
            { role: "Pulizia", count: 1 },
          ],
        },
      ],
    },
    {
      id: "glaes",
      name: "Struttura GLAES",
      shortName: "GLAES",
      headcount: 10,
      accent: "#5c3d6e",
      description:
        "Struttura centrale: programmazione, logistica filati/accessori, UTM e controllo qualità.",
      hierarchy: [
        {
          role: "Pianificazione & logistica",
          kind: "management",
          children: [
            { role: "Programmazione", count: 1, level: "lead" },
            { role: "Gestione filati / Lancio commesse", count: 1 },
            { role: "Gestione accessori / logistica trasporti", count: 1 },
            { role: "UTM", count: 2 },
          ],
        },
        {
          role: "Controllo qualità",
          kind: "quality",
          children: [
            { role: "CQ responsabile", count: 1, level: "lead" },
            { role: "CQ schede", count: 2 },
            { role: "CQ controllo commesse (conf + stiro)", count: 2 },
          ],
        },
      ],
    },
    {
      id: "amministrazione",
      name: "Amministrazione",
      headcount: 7,
      accent: "#2f5d4a",
      description: "Funzioni amministrative, HR, contabilità, trade e IT.",
      hierarchy: [
        {
          role: "Funzioni",
          kind: "management",
          children: [
            { role: "HR", count: 2 },
            { role: "Contabilità", count: 2 },
            { role: "Export – import", count: 2 },
            { role: "IT", count: 1 },
          ],
        },
      ],
    },
    {
      id: "manutenzione",
      name: "Manutenzione",
      headcount: 4,
      accent: "#6b4a2f",
      description: "Manutenzione impianti e caldaisti.",
      hierarchy: [
        {
          role: "Organico",
          kind: "support",
          children: [
            { role: "Responsabile", count: 1, level: "lead" },
            { role: "Caldaisti (manutentori)", count: 3 },
          ],
        },
      ],
    },
  ],
};
