// "Le test Vitrine", édition fêtes: 10 Instagram carousel posts, 3 yes/no questions each.
// Text only lives here; index.html lays it out, render.mjs exports the PNGs.
// In titles, *word* becomes the amber accent (colour only, no italics: charte « Affiche »).
// French spacing: use a narrow no-break space (\u202f) before ? ! : and inside « ».
window.POSTS = [
  {
    slug: "01-on-vous-trouve",
    fete: "Le Père Noël trouve toutes les adresses. Et vos clients\u202f?",
    title: "Un client peut-il *vous trouver*\u202f?",
    questions: [
      ["Quand on tape le nom de votre entreprise sur Google, votre site arrive-t-il en premier\u202f?",
       "Sinon, c'est un annuaire ou un concurrent qui récupère le clic."],
      ["Vos horaires, téléphone et adresse sont-ils identiques partout\u202f?",
       "Site, fiche Google, réseaux\u202f: une seule info fausse et le client hésite."],
      ["Peut-on vous contacter en moins de 30\u00a0secondes depuis un téléphone\u202f?",
       "Chronométrez-vous. Pour de vrai."],
    ],
  },
  {
    slug: "02-votre-site-parle-de-vous",
    fete: "On redécore le sapin chaque année. Et votre page d'accueil\u202f?",
    title: "Votre site parle-t-il *encore* de vous\u202f?",
    questions: [
      ["Le texte de votre page d'accueil a-t-il été revu depuis un an\u202f?",
       "Vos offres, vos prix et votre équipe ont changé. Votre site aussi\u202f?"],
      ["La première phrase dit-elle ce que vous faites, et pour qui\u202f?",
       "Sans jargon. Un visiteur décide en quelques secondes."],
      ["Enverriez-vous votre site à votre meilleur client, aujourd'hui, sans hésiter\u202f?",
       "Si vous hésitez, vos prospects le sentent aussi."],
    ],
  },
  {
    slug: "03-clients-qui-filent",
    fete: "Ne laissez pas vos clients finir sous le sapin d'un concurrent.",
    title: "Laissez-vous *filer* des clients\u202f?",
    questions: [
      ["Savez-vous combien de personnes ont visité votre site le mois dernier\u202f?",
       "Ce qu'on ne mesure pas, on ne peut pas l'améliorer."],
      ["Répondez-vous aux demandes reçues par le site le jour même\u202f?",
       "Le premier qui répond remporte souvent le client."],
      ["Vos avis clients récents sont-ils visibles sur votre site\u202f?",
       "Vos meilleurs vendeurs, ce sont vos clients contents."],
    ],
  },
  {
    slug: "04-test-du-telephone",
    fete: "Pendant les fêtes, on fait ses recherches depuis le canapé.",
    title: "Le test du *téléphone*",
    questions: [
      ["Votre site se lit-il sur mobile sans zoomer ni faire défiler sur le côté\u202f?",
       "La majorité de vos visiteurs arrivent avec un téléphone en main."],
      ["Votre numéro est-il cliquable pour appeler en un geste\u202f?",
       "Personne ne recopie un numéro à la main."],
      ["Vos boutons sont-ils assez grands pour un pouce\u202f?",
       "Testez d'une seule main, dans la rue, pressé."],
    ],
  },
  {
    slug: "05-vitesse",
    fete: "Les cadeaux, on aime les attendre. Votre site, personne ne l'attend.",
    title: "Votre site est-il *assez rapide*\u202f?",
    questions: [
      ["Votre site s'ouvre-t-il en moins de 3\u00a0secondes sur un téléphone en 4G\u202f?",
       "Au-delà, une bonne partie des visiteurs repart sans attendre."],
      ["Avez-vous déjà mesuré sa vitesse avec un outil comme PageSpeed Insights\u202f?",
       "C'est gratuit, et le résultat surprend souvent."],
      ["Vos photos sont-elles allégées avant d'être mises en ligne\u202f?",
       "Une photo de 5\u00a0Mo peut ralentir toute une page."],
    ],
  },
  {
    slug: "06-fiche-google",
    fete: "Horaires des fêtes\u202f: votre fiche Google est-elle à l'heure\u202f?",
    title: "Votre fiche Google *travaille-t-elle* pour\u00a0vous\u202f?",
    questions: [
      ["Votre fiche d'établissement Google est-elle revendiquée, à votre nom\u202f?",
       "Sinon, n'importe qui peut proposer des modifications."],
      ["Avez-vous ajouté de nouvelles photos ces 6\u00a0derniers mois\u202f?",
       "Une fiche vivante inspire plus confiance qu'une fiche figée."],
      ["Répondez-vous à tous les avis, même aux mauvais\u202f?",
       "Vos futurs clients lisent surtout vos réponses."],
    ],
  },
  {
    slug: "07-confiance",
    fete: "On ne commande pas ses cadeaux sur un site qui inquiète.",
    title: "Votre site inspire-t-il *confiance*\u202f?",
    questions: [
      ["Un inconnu voit-il en 5\u00a0secondes que vous êtes une vraie entreprise\u202f?",
       "Visages, adresse, réalisations\u202f: du concret, tout de suite."],
      ["Vos photos sont-elles les vôtres, et non des images de banque\u202f?",
       "Le client veut voir votre travail, pas celui d'un mannequin."],
      ["Votre site s'ouvre-t-il sans l'alerte «\u202fNon sécurisé\u202f»\u202f?",
       "Ce petit message suffit à faire fuir un visiteur."],
    ],
  },
  {
    slug: "08-apres-le-clic",
    fete: "Un visiteur intéressé, c'est un cadeau. Encore faut-il l'ouvrir.",
    title: "Que se passe-t-il *après le clic*\u202f?",
    questions: [
      ["Chaque page dit-elle clairement au visiteur quoi faire ensuite\u202f?",
       "Appeler, réserver, demander un devis\u202f: un seul bouton évident."],
      ["Votre formulaire de contact tient-il en 5\u00a0champs ou moins\u202f?",
       "Chaque champ en plus, c'est un client en moins."],
      ["Avez-vous testé votre propre formulaire ce mois-ci\u202f?",
       "Un formulaire en panne, c'est un téléphone qui ne sonne plus."],
    ],
  },
  {
    slug: "09-reseaux-et-site",
    fete: "À Noël, la déco est la même dehors et dedans. Et en ligne\u202f?",
    title: "Vos réseaux et votre site *vont-ils ensemble*\u202f?",
    questions: [
      ["Logo, couleurs et ton sont-ils les mêmes sur votre site et vos réseaux\u202f?",
       "Une marque cohérente se reconnaît au premier coup d'œil."],
      ["Depuis le lien en bio, peut-on réserver ou vous écrire en 2\u00a0clics\u202f?",
       "Chaque détour fait perdre un abonné prêt à acheter."],
      ["Votre dernière publication date-t-elle de moins d'un mois\u202f?",
       "Un compte endormi fait douter que vous soyez ouvert."],
    ],
  },
  {
    slug: "10-maitre-chez-vous",
    fete: "La bonne résolution 2027\u00a0: reprendre les clés de votre site.",
    title: "Êtes-vous *maître* de votre site\u202f?",
    questions: [
      ["Savez-vous qui détient votre nom de domaine, et quand il expire\u202f?",
       "S'il expire, votre site et vos e-mails disparaissent avec."],
      ["Pouvez-vous changer un prix ou un horaire sans attendre personne\u202f?",
       "Votre site doit suivre votre activité, pas l'inverse."],
      ["Votre site est-il sauvegardé, et sauriez-vous le restaurer\u202f?",
       "On y pense rarement… jusqu'au jour où il disparaît."],
    ],
  },
];

window.SCORE = {
  title: "Combien de *oui*\u202f?",
  rows: [
    ["3", "Bravo, votre site est prêt."],
    ["2", "Bonne base. Un détail vous coûte sans doute des clients."],
    ["0–1", "C'est exactement ce qu'on répare."],
  ],
  cta: "Audit express gratuit sur thevitrine.fr",
  dm: "ou écrivez «\u202fVITRINE\u202f» en message privé",
  wish: "Joyeuses fêtes de la part d'Antony et Julien",
};
