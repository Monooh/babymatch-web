import type { Locale } from './config'

// The gift page (/en/gift) and the screens of the app that go with it: one of the two pays Premium once and sends
// the other a link. Kept out of the dictionaries because the sitemaps read those to date every page of the site.
// What it promises is what the server does: Premium belongs to whoever pays and to the person their list is joined
// with, so this is a gift for one's own partner and never for another couple.
export type GiftWords = {
  nav: string; title: string; desc: string
  h1: string; lead: string
  cta: string; busy: string; error: string; secure: string; have: string; haveCta: string
  cardTo: string; cardToWho: string; cardFrom: string; cardPh: string; cardWhat: string; cardLine: string; nameLabel: string
  howH: string; how: [string, string][]
  msgH: string; msg: string; msgAnon: string
  getH: string; get: [string, string][]
  faqH: string; faq: [string, string][]
  closeH: string
  // in the app: what the buyer sees after paying, and what their partner sees on opening the link
  readyH: string; readyP: string; ready: string; later: string; make: string; bothH: string; bothP: string
  openH: string; openHAnon: string; openP: string; open: string
}
export const GIFT_UPDATED = '2026-12-27'

export const GIFT: Record<Locale, GiftWords> = {
  es: {
    nav: 'Regalar BabyMatch',
    title: 'Un regalo para quien espera un bebé contigo',
    desc: 'Regala BabyMatch Premium a tu pareja y elegid juntos el nombre del bebé. Un solo pago, sin suscripción, y vale para los dos.',
    h1: 'Regálale elegir el nombre del bebé contigo',
    lead: 'Cada uno desliza nombres en su móvil y aparecen los que os gustan a los dos.',
    cta: 'Regalar por {price}', busy: 'Abriendo el pago…', error: 'No se ha podido abrir el pago. Inténtalo de nuevo.', secure: 'Pago seguro con Stripe.',
    have: 'Ya tienes Premium, y vale para los dos.', haveCta: 'Enviar el regalo',
    cardTo: 'Para', cardToWho: 'ti y nuestro bebé', cardFrom: 'De', cardPh: 'Tu nombre', cardWhat: 'BabyMatch Premium', cardLine: 'Vale por elegir juntos el nombre', nameLabel: 'Firma tu regalo',
    howH: 'Cómo se regala',
    how: [
      ['Lo pagas una vez', 'Sin suscripción y sin crear una cuenta antes.'],
      ['Le mandas el enlace', 'Te lo damos al pagar. Envíalo ya o guárdalo para el día.'],
      ['Lo estrenáis juntos', 'Al abrirlo, Premium queda activo en los dos móviles.'],
    ],
    msgH: 'Así le llega',
    msg: '{name} te ha hecho un regalo: elegir juntos el nombre del bebé. Ábrelo aquí:', msgAnon: 'Tengo un regalo para ti: elegir juntos el nombre del bebé. Ábrelo aquí:',
    getH: 'Lo que vais a hacer juntos',
    get: [
      ['Deslizar sin límite', 'Nombres con su significado y su origen, todos los que queráis cada día.'],
      ['Descubrir en cuáles coincidís', 'Cuando a los dos os gusta el mismo, salta el match en los dos móviles.'],
    ],
    faqH: 'Antes de regalarlo',
    faq: [
      ['¿Qué recibe mi pareja?', 'BabyMatch Premium: «me gusta» y superlikes sin límite. Como vale para los dos, tú también lo tienes.'],
      ['¿Puedo comprarlo hoy y dárselo otro día?', 'Sí. Al pagar te damos un enlace que puedes enviar cuando quieras. Lo encontrarás siempre en la pestaña Matches de la app.'],
      ['¿Tiene que instalar algo o registrarse?', 'No. Abre el enlace en el navegador del móvil y empieza a deslizar.'],
      ['¿Y si ya usamos BabyMatch?', 'Compra el regalo desde el móvil en el que usas la app. Premium se activa en tu lista y en la de tu pareja, y no se pierde ningún nombre.'],
      ['¿Es una suscripción?', 'No. Es un solo pago y no se renueva. El acceso se activa al momento, así que después de pagar no se aplica el derecho de desistimiento.'],
      ['¿Puedo regalárselo a una amiga embarazada?', 'Todavía no. Premium es para quien lo paga y su pareja. A otra pareja puedes mandarle babymatch.app, que es gratis para empezar.'],
    ],
    closeH: 'El nombre lo elegís los dos',
    readyH: 'Tu regalo está listo', readyP: 'Premium ya es vuestro. Envíale este enlace a tu pareja ahora o guárdalo para el día: lo tendrás siempre en Matches.', ready: 'Tu enlace de regalo', later: 'Lo envío más tarde', make: 'Preparar el regalo',
    bothH: 'Premium ya es de los dos', bothP: '{partner} también lo tiene desde ahora. Díselo: ya podéis deslizar sin límites.',
    openH: '{partner} te ha hecho un regalo', openHAnon: 'Tu pareja te ha hecho un regalo', openP: 'BabyMatch Premium para los dos. Desliza nombres en tu móvil, sin límites: cuando a los dos os guste el mismo, aparece un match.', open: 'Abrir el regalo',
  },
  en: {
    nav: 'Give it as a gift',
    title: 'A gift for your partner before the baby comes',
    desc: 'Give your partner BabyMatch Premium and pick your baby’s name together. One payment, no subscription, and it covers both of you.',
    h1: 'Give them the fun of naming the baby with you',
    lead: 'You each swipe names on your own phone, and the ones you both like show up.',
    cta: 'Give the gift · {price}', busy: 'Opening the payment…', error: 'The payment could not be opened. Please try again.', secure: 'Secure payment with Stripe.',
    have: 'You already have Premium, and it covers both of you.', haveCta: 'Send the gift',
    cardTo: 'To', cardToWho: 'you and our baby', cardFrom: 'From', cardPh: 'Your name', cardWhat: 'BabyMatch Premium', cardLine: 'Good for one baby name you both love', nameLabel: 'Sign your gift',
    howH: 'How it works',
    how: [
      ['You pay once', 'No subscription, and no account to create first.'],
      ['You send the link', 'You get it as soon as you pay. Send it now or save it for the big day.'],
      ['You start swiping together', 'Once it’s opened, Premium is on for both phones.'],
    ],
    msgH: 'What your partner gets',
    msg: '{name} has a gift for you: picking our baby’s name together. Open it here:', msgAnon: 'I have a gift for you: picking our baby’s name together. Open it here:',
    getH: 'What you’ll do together',
    get: [
      ['Swipe with no limits', 'Names with their meaning and origin, as many as you want every day.'],
      ['Find out which names you both love', 'When you both like the same name, the match pops up on both phones.'],
    ],
    faqH: 'Before you give it',
    faq: [
      ['What does my partner get?', 'BabyMatch Premium: unlimited likes and superlikes. It covers both of you, so you get it too.'],
      ['Can I buy it today and give it later?', 'Yes. When you pay you get a link you can send whenever you want. It’s always in the Matches tab of the app.'],
      ['Do they have to download anything or sign up?', 'No. They open the link in their phone’s browser and start swiping.'],
      ['What if we already use BabyMatch?', 'Buy the gift from the phone you use the app on. Premium turns on for your list and your partner’s, and you don’t lose any names.'],
      ['Is it a subscription?', 'No. It’s a one-time payment that never renews, and access starts right away. If you paid and Premium isn’t on, email hello@babymatch.app and we’ll fix it or refund you.'],
      ['Can I give it to a pregnant friend?', 'Not yet. Premium is for whoever pays and their partner. You can send your friend to babymatch.app, where it’s free to start.'],
    ],
    closeH: 'One name you both love',
    readyH: 'Your gift is ready', readyP: 'Premium is on for both of you. Send your partner this link now or save it for the big day: it will always be in Matches.', ready: 'Your gift link', later: 'I’ll send it later', make: 'Get the gift ready',
    bothH: 'You both have Premium now', bothP: '{partner} has it too, starting now. Let them know: you can both swipe with no limits.',
    openH: '{partner} has a gift for you', openHAnon: 'Your partner has a gift for you', openP: 'BabyMatch Premium for both of you. Swipe names on your phone, with no limits: when you both like the same one, it’s a match.', open: 'Open the gift',
  },
  fr: {
    nav: 'Offrir BabyMatch',
    title: 'Un cadeau pour la personne qui attend un bébé avec toi',
    desc: 'Offre BabyMatch Premium à ton ou ta partenaire et choisissez ensemble le prénom du bébé. Un seul paiement, sans abonnement, valable pour vous deux.',
    h1: 'Offre-lui de choisir le prénom du bébé avec toi',
    lead: 'Chacun fait défiler des prénoms sur son téléphone, et ceux qui vous plaisent à tous les deux apparaissent.',
    cta: 'Offrir pour {price}', busy: 'Ouverture du paiement…', error: 'Le paiement n’a pas pu s’ouvrir. Réessaie.', secure: 'Paiement sécurisé avec Stripe.',
    have: 'Tu as déjà Premium, et il vaut pour vous deux.', haveCta: 'Envoyer le cadeau',
    cardTo: 'Pour', cardToWho: 'toi et notre bébé', cardFrom: 'De', cardPh: 'Ton prénom', cardWhat: 'BabyMatch Premium', cardLine: 'Bon pour choisir le prénom ensemble', nameLabel: 'Signe ton cadeau',
    howH: 'Comment l’offrir',
    how: [
      ['Tu paies une fois', 'Sans abonnement et sans créer de compte avant.'],
      ['Tu envoies le lien', 'Tu le reçois après le paiement. Envoie-le tout de suite ou garde-le pour le jour J.'],
      ['Vous commencez ensemble', 'Dès qu’il est ouvert, Premium est actif sur vos deux téléphones.'],
    ],
    msgH: 'Le message que reçoit l’autre',
    msg: '{name} t’offre un cadeau : choisir ensemble le prénom du bébé. Ouvre-le ici :', msgAnon: 'J’ai un cadeau pour toi : choisir ensemble le prénom du bébé. Ouvre-le ici :',
    getH: 'Ce que vous allez faire ensemble',
    get: [
      ['Faire défiler sans limite', 'Des prénoms avec leur signification et leur origine, autant que vous voulez chaque jour.'],
      ['Découvrir vos prénoms en commun', 'Quand le même prénom vous plaît à tous les deux, le match s’affiche sur les deux téléphones.'],
    ],
    faqH: 'Avant de l’offrir',
    faq: [
      ['Que reçoit mon ou ma partenaire ?', 'BabyMatch Premium : « j’aime » et superlikes sans limite. Comme il vaut pour vous deux, tu l’as aussi.'],
      ['Puis-je l’acheter aujourd’hui et l’offrir plus tard ?', 'Oui. Après le paiement, tu as un lien à envoyer quand tu veux. Il reste dans l’onglet Matches de l’app.'],
      ['Faut-il installer quelque chose ou s’inscrire ?', 'Non. Il suffit d’ouvrir le lien dans le navigateur du téléphone et de commencer.'],
      ['Et si nous utilisons déjà BabyMatch ?', 'Achète le cadeau depuis le téléphone où tu utilises l’app. Premium s’active sur ta liste et sur celle de l’autre, et aucun prénom n’est perdu.'],
      ['Est-ce un abonnement ?', 'Non. C’est un seul paiement, sans renouvellement. L’accès est immédiat : après le paiement, le droit de rétractation ne s’applique donc plus.'],
      ['Puis-je l’offrir à une amie enceinte ?', 'Pas encore. Premium est pour la personne qui paie et son ou sa partenaire. À un autre couple, tu peux envoyer babymatch.app, gratuit pour commencer.'],
    ],
    closeH: 'Un prénom choisi à deux',
    readyH: 'Ton cadeau est prêt', readyP: 'Premium est à vous deux. Envoie ce lien maintenant ou garde-le pour le jour J : il reste toujours dans Matches.', ready: 'Ton lien cadeau', later: 'Je l’envoie plus tard', make: 'Préparer le cadeau',
    bothH: 'Vous avez Premium tous les deux', bothP: '{partner} l’a aussi dès maintenant. Dis-le-lui : vous pouvez faire défiler sans limite.',
    openH: '{partner} t’offre un cadeau', openHAnon: 'Tu as reçu un cadeau', openP: 'BabyMatch Premium pour vous deux. Fais défiler des prénoms sur ton téléphone, sans limite : quand le même vous plaît à tous les deux, c’est un match.', open: 'Ouvrir le cadeau',
  },
  de: {
    nav: 'BabyMatch verschenken',
    title: 'Ein Geschenk für den Menschen, mit dem du ein Baby erwartest',
    desc: 'Schenk BabyMatch Premium und sucht den Namen eures Babys gemeinsam aus. Einmal zahlen, kein Abo, und es gilt für euch beide.',
    h1: 'Verschenke die gemeinsame Namenssuche',
    lead: 'Jeder wischt auf dem eigenen Handy durch Namen, und ihr seht, welche euch beiden gefallen.',
    cta: 'Für {price} verschenken', busy: 'Zahlung wird geöffnet…', error: 'Die Zahlung konnte nicht geöffnet werden. Versuch es noch einmal.', secure: 'Sichere Zahlung mit Stripe.',
    have: 'Du hast Premium schon, und es gilt für euch beide.', haveCta: 'Geschenk senden',
    cardTo: 'Für', cardToWho: 'dich und unser Baby', cardFrom: 'Von', cardPh: 'Dein Name', cardWhat: 'BabyMatch Premium', cardLine: 'Gutschein für die gemeinsame Namenswahl', nameLabel: 'Unterschreib dein Geschenk',
    howH: 'So verschenkst du es',
    how: [
      ['Du zahlst einmal', 'Kein Abo, und du brauchst vorher kein Konto.'],
      ['Du schickst den Link', 'Du bekommst ihn nach der Zahlung. Schick ihn sofort oder heb ihn für den Tag auf.'],
      ['Ihr legt zusammen los', 'Sobald er geöffnet ist, gilt Premium auf beiden Handys.'],
    ],
    msgH: 'Diese Nachricht kommt an',
    msg: '{name} hat ein Geschenk für dich: gemeinsam den Namen fürs Baby aussuchen. Hier öffnen:', msgAnon: 'Ich habe ein Geschenk für dich: gemeinsam den Namen fürs Baby aussuchen. Hier öffnen:',
    getH: 'Das macht ihr zusammen',
    get: [
      ['Ohne Limit wischen', 'Namen mit Bedeutung und Herkunft, jeden Tag so viele ihr wollt.'],
      ['Gemeinsame Favoriten entdecken', 'Gefällt euch beiden derselbe Name, erscheint das Match auf beiden Handys.'],
    ],
    faqH: 'Bevor du es verschenkst',
    faq: [
      ['Was bekommt mein Partner oder meine Partnerin?', 'BabyMatch Premium: Likes und Superlikes ohne Limit. Es gilt für euch beide, du hast es also auch.'],
      ['Kann ich heute kaufen und später schenken?', 'Ja. Nach der Zahlung bekommst du einen Link, den du jederzeit schicken kannst. Du findest ihn immer im Tab Matches der App.'],
      ['Muss man etwas installieren oder sich anmelden?', 'Nein. Link im Browser des Handys öffnen und loswischen.'],
      ['Und wenn wir BabyMatch schon nutzen?', 'Kauf das Geschenk auf dem Handy, auf dem du die App nutzt. Premium wird für deine Liste und die deines Partners oder deiner Partnerin aktiv, und kein Name geht verloren.'],
      ['Ist das ein Abo?', 'Nein. Du zahlst einmal, nichts verlängert sich. Der Zugang startet sofort, deshalb gilt das Widerrufsrecht nach der Zahlung nicht mehr.'],
      ['Kann ich es einer schwangeren Freundin schenken?', 'Noch nicht. Premium gilt für die Person, die zahlt, und ihren Partner oder ihre Partnerin. Einem anderen Paar kannst du babymatch.app schicken, der Einstieg ist kostenlos.'],
    ],
    closeH: 'Ein Name, den ihr beide wählt',
    readyH: 'Dein Geschenk ist fertig', readyP: 'Premium gehört jetzt euch beiden. Schick diesen Link jetzt oder heb ihn für den Tag auf: Du findest ihn immer unter Matches.', ready: 'Dein Geschenklink', later: 'Ich schicke ihn später', make: 'Geschenk vorbereiten',
    bothH: 'Ihr habt jetzt beide Premium', bothP: '{partner} hat es ab sofort auch. Sag Bescheid: Ihr könnt beide ohne Limit wischen.',
    openH: '{partner} hat ein Geschenk für dich', openHAnon: 'Du hast ein Geschenk bekommen', openP: 'BabyMatch Premium für euch beide. Wisch auf deinem Handy durch Namen, ohne Limit: Gefällt euch beiden derselbe, ist es ein Match.', open: 'Geschenk öffnen',
  },
  it: {
    nav: 'Regala BabyMatch',
    title: 'Un regalo per chi aspetta un bebè con te',
    desc: 'Regala BabyMatch Premium e scegliete insieme il nome del bebè. Un solo pagamento, senza abbonamento, e vale per tutti e due.',
    h1: 'Regala la scelta del nome, insieme a te',
    lead: 'Ognuno scorre i nomi sul proprio telefono e compaiono quelli che piacciono a tutti e due.',
    cta: 'Regala a {price}', busy: 'Apertura del pagamento…', error: 'Non è stato possibile aprire il pagamento. Riprova.', secure: 'Pagamento sicuro con Stripe.',
    have: 'Hai già Premium, e vale per tutti e due.', haveCta: 'Invia il regalo',
    cardTo: 'Per', cardToWho: 'te e il nostro bebè', cardFrom: 'Da', cardPh: 'Il tuo nome', cardWhat: 'BabyMatch Premium', cardLine: 'Buono per scegliere insieme il nome', nameLabel: 'Firma il tuo regalo',
    howH: 'Come si regala',
    how: [
      ['Paghi una volta', 'Senza abbonamento e senza creare prima un account.'],
      ['Mandi il link', 'Lo ricevi dopo il pagamento. Invialo subito o tienilo per il giorno giusto.'],
      ['Iniziate insieme', 'Appena viene aperto, Premium è attivo su tutti e due i telefoni.'],
    ],
    msgH: 'Il messaggio che arriva',
    msg: '{name} ha un regalo per te: scegliere insieme il nome del bebè. Aprilo qui:', msgAnon: 'Ho un regalo per te: scegliere insieme il nome del bebè. Aprilo qui:',
    getH: 'Cosa farete insieme',
    get: [
      ['Scorrere senza limiti', 'Nomi con significato e origine, quanti ne volete ogni giorno.'],
      ['Scoprire quali avete in comune', 'Quando lo stesso nome piace a tutti e due, il match compare su entrambi i telefoni.'],
    ],
    faqH: 'Prima di regalarlo',
    faq: [
      ['Che cosa riceve l’altra persona?', 'BabyMatch Premium: «mi piace» e superlike senza limiti. Vale per tutti e due, quindi ce l’hai anche tu.'],
      ['Posso comprarlo oggi e regalarlo un altro giorno?', 'Sì. Dopo il pagamento hai un link da inviare quando vuoi. Lo trovi sempre nella scheda Matches dell’app.'],
      ['Bisogna installare qualcosa o registrarsi?', 'No. Si apre il link nel browser del telefono e si comincia.'],
      ['E se usiamo già BabyMatch?', 'Compra il regalo dal telefono su cui usi l’app. Premium si attiva sulla tua lista e su quella dell’altra persona, e nessun nome va perso.'],
      ['È un abbonamento?', 'No. È un solo pagamento e non si rinnova. L’accesso si attiva subito, quindi dopo il pagamento il diritto di recesso non si applica più.'],
      ['Posso regalarlo a un’amica incinta?', 'Non ancora. Premium è per chi paga e per il suo o la sua partner. A un’altra coppia puoi mandare babymatch.app, gratis per iniziare.'],
    ],
    closeH: 'Un nome scelto in due',
    readyH: 'Il tuo regalo è pronto', readyP: 'Premium ora è di tutti e due. Invia questo link adesso o tienilo per il giorno giusto: lo trovi sempre in Matches.', ready: 'Il tuo link regalo', later: 'Lo invio più tardi', make: 'Prepara il regalo',
    bothH: 'Ora avete Premium tutti e due', bothP: 'Da adesso ce l’ha anche {partner}. Diglielo: potete scorrere senza limiti.',
    openH: '{partner} ha un regalo per te', openHAnon: 'C’è un regalo per te', openP: 'BabyMatch Premium per tutti e due. Scorri i nomi sul tuo telefono, senza limiti: quando lo stesso piace a entrambi, è un match.', open: 'Apri il regalo',
  },
  pt: {
    nav: 'Dar BabyMatch de presente',
    title: 'Um presente para quem espera um bebê com você',
    desc: 'Dê o BabyMatch Premium de presente e escolham juntos o nome do bebê. Um único pagamento, sem assinatura, e vale para os dois.',
    h1: 'Dê de presente escolher o nome do bebê com você',
    lead: 'Cada um desliza nomes no próprio celular, e aparecem os que agradam aos dois.',
    cta: 'Presentear por {price}', busy: 'Abrindo o pagamento…', error: 'Não foi possível abrir o pagamento. Tente de novo.', secure: 'Pagamento seguro com Stripe.',
    have: 'Você já tem o Premium, e ele vale para os dois.', haveCta: 'Enviar o presente',
    cardTo: 'Para', cardToWho: 'você e o nosso bebê', cardFrom: 'De', cardPh: 'Seu nome', cardWhat: 'BabyMatch Premium', cardLine: 'Vale escolher o nome juntos', nameLabel: 'Assine o presente',
    howH: 'Como dar de presente',
    how: [
      ['Você paga uma vez', 'Sem assinatura e sem criar conta antes.'],
      ['Você envia o link', 'Ele aparece depois do pagamento. Envie na hora ou guarde para o dia.'],
      ['Vocês começam juntos', 'Assim que o link é aberto, o Premium vale nos dois celulares.'],
    ],
    msgH: 'A mensagem que chega',
    msg: '{name} tem um presente para você: escolher juntos o nome do bebê. Abra aqui:', msgAnon: 'Tenho um presente para você: escolher juntos o nome do bebê. Abra aqui:',
    getH: 'O que vocês vão fazer juntos',
    get: [
      ['Deslizar sem limite', 'Nomes com significado e origem, quantos vocês quiserem por dia.'],
      ['Descobrir em quais combinam', 'Quando os dois gostam do mesmo nome, o match aparece nos dois celulares.'],
    ],
    faqH: 'Antes de dar de presente',
    faq: [
      ['O que a outra pessoa recebe?', 'O BabyMatch Premium: curtidas e superlikes sem limite. Ele vale para os dois, então você também tem.'],
      ['Posso comprar hoje e dar outro dia?', 'Sim. Depois do pagamento você tem um link para enviar quando quiser. Ele fica sempre na aba Matches do app.'],
      ['Precisa instalar algo ou se cadastrar?', 'Não. É só abrir o link no navegador do celular e começar a deslizar.'],
      ['E se já usamos o BabyMatch?', 'Compre o presente no celular em que você usa o app. O Premium é ativado na sua lista e na da outra pessoa, e nenhum nome se perde.'],
      ['É uma assinatura?', 'Não. É um único pagamento e não renova. O acesso começa na hora, por isso depois de pagar o direito de arrependimento deixa de se aplicar.'],
      ['Posso dar para uma amiga grávida?', 'Ainda não. O Premium é para quem paga e para o seu par. Para outro casal, você pode enviar babymatch.app, que é grátis para começar.'],
    ],
    closeH: 'Um nome escolhido a dois',
    readyH: 'Seu presente está pronto', readyP: 'O Premium já é de vocês dois. Envie este link agora ou guarde para o dia: ele fica sempre em Matches.', ready: 'Seu link de presente', later: 'Envio mais tarde', make: 'Preparar o presente',
    bothH: 'Agora os dois têm Premium', bothP: '{partner} também tem a partir de agora. Conte a novidade: vocês já podem deslizar sem limites.',
    openH: '{partner} tem um presente para você', openHAnon: 'Você ganhou um presente', openP: 'BabyMatch Premium para os dois. Deslize nomes no seu celular, sem limites: quando os dois gostarem do mesmo, é um match.', open: 'Abrir o presente',
  },
}
export const giftWords = (l: Locale) => GIFT[l]
/** What the app needs of it: one language, and only its own screens. */
export type GiftApp = Pick<GiftWords, 'cardTo' | 'cardToWho' | 'cardFrom' | 'cardPh' | 'cardWhat' | 'cardLine' | 'nameLabel' | 'msg' | 'msgAnon' | 'readyH' | 'readyP' | 'ready' | 'later' | 'make' | 'bothH' | 'bothP' | 'openH' | 'openHAnon' | 'openP' | 'open'>
export function giftApp(l: Locale): GiftApp {
  const { cardTo, cardToWho, cardFrom, cardPh, cardWhat, cardLine, nameLabel, msg, msgAnon, readyH, readyP, ready, later, make, bothH, bothP, openH, openHAnon, openP, open } = GIFT[l]
  return { cardTo, cardToWho, cardFrom, cardPh, cardWhat, cardLine, nameLabel, msg, msgAnon, readyH, readyP, ready, later, make, bothH, bothP, openH, openHAnon, openP, open }
}
