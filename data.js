/* FitLog – Übungsbibliothek und Trainingspläne */

const MUSCLES = {
  brust: 'Brust',
  schultern: 'Schultern',
  bizeps: 'Bizeps',
  trizeps: 'Trizeps',
  unterarme: 'Unterarme',
  bauch: 'Gerader Bauch',
  seitbauch: 'Seitlicher Bauch',
  nacken: 'Nacken / Trapez',
  latissimus: 'Rücken (Latissimus)',
  unterer_ruecken: 'Unterer Rücken',
  gesaess: 'Gesäß',
  quadrizeps: 'Oberschenkel vorne',
  beinbeuger: 'Oberschenkel hinten',
  adduktoren: 'Oberschenkel innen',
  waden: 'Waden',
};

const CATS = {
  brust: 'Brust',
  ruecken: 'Rücken',
  schultern: 'Schultern',
  arme: 'Arme',
  beine: 'Beine',
  bauch: 'Bauch',
};

const EXERCISES = [
  // ---------- BRUST ----------
  {
    id: 'bankdruecken', name: 'Bankdrücken (Langhantel)', cat: 'brust', equip: 'Langhantel, Flachbank',
    p: ['brust'], s: ['trizeps', 'schultern'],
    steps: [
      'Lege dich auf die Flachbank, die Augen liegen etwa unter der Stange. Füße stehen fest auf dem Boden.',
      'Greife die Stange etwas breiter als schulterbreit. Ziehe die Schulterblätter zusammen und nach unten.',
      'Hebe die Stange aus und senke sie kontrolliert zur unteren Brust (Höhe Brustbein). Die Ellbogen zeigen etwa 45–70° schräg vom Körper weg.',
      'Drücke die Stange kraftvoll nach oben, bis die Arme fast gestreckt sind.',
    ],
    tips: ['Bei schweren Sätzen immer mit Sicherheitsablagen oder einem Partner trainieren.', 'Handgelenke gerade halten – die Stange liegt im Handballen.'],
    errors: ['Stange auf der Brust abfedern lassen.', 'Gesäß hebt von der Bank ab.', 'Ellbogen 90° seitlich abgespreizt – belastet die Schultern.'],
  },
  {
    id: 'schraegbank_kh', name: 'Schrägbankdrücken (Kurzhantel)', cat: 'brust', equip: 'Kurzhanteln, Schrägbank',
    p: ['brust'], s: ['schultern', 'trizeps'],
    steps: [
      'Stelle die Bank auf 30–45° ein und setze dich mit den Kurzhanteln auf den Oberschenkeln hin.',
      'Lege dich zurück und bringe die Hanteln seitlich neben die Brust, Handflächen zeigen nach vorne.',
      'Drücke die Hanteln nach oben, bis sie sich über der Brust fast berühren.',
      'Senke sie langsam ab, bis du eine Dehnung in der Brust spürst.',
    ],
    tips: ['Die Schrägbank trainiert besonders die obere Brust.', 'Nicht zu steil einstellen, sonst übernehmen die Schultern die Arbeit.'],
    errors: ['Hanteln unkontrolliert fallen lassen.', 'Starkes Hohlkreuz, Gesäß hebt ab.'],
  },
  {
    id: 'brustpresse', name: 'Brustpresse (Maschine)', cat: 'brust', equip: 'Maschine',
    p: ['brust'], s: ['trizeps', 'schultern'],
    steps: [
      'Stelle den Sitz so ein, dass die Griffe auf Höhe der mittleren Brust sind.',
      'Rücken fest an die Lehne, Schulterblätter zurückziehen.',
      'Drücke die Griffe nach vorne, bis die Arme fast gestreckt sind.',
      'Führe das Gewicht langsam zurück, bis du eine Dehnung in der Brust spürst.',
    ],
    tips: ['Ideal für Einsteiger, da die Bewegung geführt ist.', 'Beim Drücken ausatmen.'],
    errors: ['Schultern rollen nach vorne.', 'Ellbogen am Ende hart durchdrücken.'],
  },
  {
    id: 'liegestuetze', name: 'Liegestütze', cat: 'brust', equip: 'Körpergewicht',
    p: ['brust'], s: ['trizeps', 'schultern', 'bauch'],
    steps: [
      'Hände etwas breiter als schulterbreit aufsetzen. Der Körper bildet eine gerade Linie von Kopf bis Ferse.',
      'Bauch und Gesäß fest anspannen.',
      'Senke den Körper, bis die Brust knapp über dem Boden ist. Die Ellbogen zeigen schräg nach hinten.',
      'Drücke dich kraftvoll wieder hoch.',
    ],
    tips: ['Zu schwer? Auf den Knien oder mit den Händen auf einer Bank üben.', 'Zu leicht? Füße erhöht ablegen oder Gewichtsweste tragen (Zusatzgewicht als kg eintragen).'],
    errors: ['Hüfte hängt durch.', 'Nur halbe Bewegungen.'],
  },
  {
    id: 'kabel_fliegende', name: 'Fliegende am Kabelzug', cat: 'brust', equip: 'Kabelzug',
    p: ['brust'], s: ['schultern'],
    steps: [
      'Stelle beide Rollen auf Schulterhöhe oder etwas höher und greife die Griffe.',
      'Mache einen Schritt nach vorne (leichte Schrittstellung), Oberkörper leicht vorgeneigt.',
      'Führe die Hände mit leicht gebeugten Ellbogen in einem großen Bogen vor der Brust zusammen.',
      'Kontrolliert zurück, bis du eine Dehnung in der Brust spürst.',
    ],
    tips: ['Stell dir vor, du umarmst einen großen Baum.', 'Der Ellbogenwinkel bleibt während der ganzen Bewegung gleich.'],
    errors: ['Mit den Armen drücken statt einen Bogen zu beschreiben.', 'Zu schweres Gewicht mit Schwung.'],
  },
  {
    id: 'dips', name: 'Dips', cat: 'brust', equip: 'Barren / Dipstation',
    p: ['brust', 'trizeps'], s: ['schultern'],
    steps: [
      'Stütze dich am Barren mit gestreckten Armen ab.',
      'Neige den Oberkörper leicht nach vorne (mehr Brust) oder bleibe aufrecht (mehr Trizeps).',
      'Senke dich ab, bis die Oberarme etwa parallel zum Boden sind.',
      'Drücke dich wieder nach oben.',
    ],
    tips: ['Unterstützung mit Dip-Maschine oder Widerstandsband möglich.', 'Schultern tief halten, nicht zu den Ohren ziehen.'],
    errors: ['Zu tief absenken – belastet die Schultern.', 'Schwung aus den Beinen.'],
  },

  // ---------- RÜCKEN ----------
  {
    id: 'klimmzuege', name: 'Klimmzüge', cat: 'ruecken', equip: 'Klimmzugstange',
    p: ['latissimus'], s: ['bizeps', 'unterarme', 'nacken'],
    steps: [
      'Greife die Stange etwas breiter als schulterbreit, Handflächen zeigen nach vorne.',
      'Hänge mit gestreckten Armen und ziehe die Schulterblätter leicht nach unten.',
      'Ziehe dich hoch, bis das Kinn über der Stange ist. Führe die Ellbogen dabei Richtung Hüfte.',
      'Lass dich kontrolliert wieder ab.',
    ],
    tips: ['Noch keine Klimmzüge möglich? Starte mit Latzug, langsamen Negativ-Wiederholungen oder einem Widerstandsband.', 'Bauch anspannen, um Schaukeln zu vermeiden.'],
    errors: ['Nur halbe Bewegungen.', 'Schwung mit den Beinen.'],
  },
  {
    id: 'latzug', name: 'Latzug', cat: 'ruecken', equip: 'Kabelzug / Maschine',
    p: ['latissimus'], s: ['bizeps', 'nacken'],
    steps: [
      'Setze dich, die Knie sind fest unter dem Polster fixiert.',
      'Greife die Stange breit, Oberkörper leicht nach hinten geneigt.',
      'Ziehe die Stange zur oberen Brust und schiebe die Brust dabei nach vorne heraus.',
      'Führe die Stange langsam zurück, bis die Arme gestreckt sind.',
    ],
    tips: ['Ziehe mit den Ellbogen, nicht mit den Händen.', 'Nie in den Nacken ziehen.'],
    errors: ['Weit zurücklehnen und mit Schwung ziehen.', 'Schultern zu den Ohren hochziehen.'],
  },
  {
    id: 'lh_rudern', name: 'Langhantelrudern', cat: 'ruecken', equip: 'Langhantel',
    p: ['latissimus', 'nacken'], s: ['bizeps', 'unterer_ruecken', 'schultern'],
    steps: [
      'Stehe hüftbreit und greife die Stange schulterbreit.',
      'Beuge die Hüfte, bis der Oberkörper etwa 45° nach vorne geneigt ist. Rücken gerade, Knie leicht gebeugt.',
      'Ziehe die Stange zum Bauchnabel und drücke die Schulterblätter zusammen.',
      'Senke die Stange kontrolliert ab.',
    ],
    tips: ['Blick leicht nach vorne unten, Nacken neutral.', 'Bauch fest anspannen, um den unteren Rücken zu schützen.'],
    errors: ['Runder Rücken.', 'Oberkörper richtet sich bei jeder Wiederholung auf.'],
  },
  {
    id: 'kh_rudern', name: 'Einarmiges Kurzhantelrudern', cat: 'ruecken', equip: 'Kurzhantel, Bank',
    p: ['latissimus'], s: ['nacken', 'bizeps', 'schultern'],
    steps: [
      'Stütze ein Knie und die gleiche Hand auf einer Bank ab, Rücken parallel zum Boden.',
      'Die andere Hand hält die Kurzhantel mit gestrecktem Arm.',
      'Ziehe die Hantel Richtung Hüfte, der Ellbogen bleibt nah am Körper.',
      'Senke sie langsam ab, bis der Arm gestreckt ist.',
    ],
    tips: ['Ziehe die Hantel in einem leichten Bogen zur Hüfte, nicht senkrecht zur Brust.', 'Oberkörper nicht verdrehen.'],
    errors: ['Schwung aus dem Oberkörper.', 'Hantel zur Brust statt zur Hüfte ziehen.'],
  },
  {
    id: 'kabelrudern', name: 'Rudern am Kabel (sitzend)', cat: 'ruecken', equip: 'Kabelzug',
    p: ['latissimus', 'nacken'], s: ['bizeps', 'schultern'],
    steps: [
      'Setze dich, Füße auf die Fußstützen, Knie leicht gebeugt.',
      'Greife den Griff, Rücken aufrecht.',
      'Ziehe den Griff zum Bauch, Schulterblätter zusammenziehen, Brust raus.',
      'Lass die Arme langsam wieder nach vorne.',
    ],
    tips: ['Kurz halten, wenn der Griff am Bauch ist.', 'Der Oberkörper bleibt ruhig.'],
    errors: ['Mit dem Oberkörper vor- und zurückschaukeln.', 'Runder Rücken in der Streckung.'],
  },
  {
    id: 'kreuzheben', name: 'Kreuzheben', cat: 'ruecken', equip: 'Langhantel',
    p: ['unterer_ruecken', 'gesaess', 'beinbeuger'], s: ['quadrizeps', 'nacken', 'unterarme', 'latissimus'],
    steps: [
      'Stelle dich hüftbreit hin, die Stange befindet sich über der Fußmitte.',
      'Beuge dich herunter und greife die Stange schulterbreit. Die Schienbeine berühren fast die Stange.',
      'Rücken gerade, Brust raus, Schultern über der Stange. Spanne den ganzen Körper an.',
      'Drücke dich mit den Beinen vom Boden weg und strecke die Hüfte, bis du aufrecht stehst. Die Stange bleibt nah am Körper.',
      'Senke die Stange kontrolliert über denselben Weg ab.',
    ],
    tips: ['Starte mit leichtem Gewicht und perfekter Technik.', 'Vor jeder Wiederholung tief einatmen und den Bauch fest anspannen.'],
    errors: ['Runder Rücken – größtes Verletzungsrisiko!', 'Stange weit vom Körper entfernt.', 'Hüfte schießt zuerst hoch.'],
  },
  {
    id: 'hyperextensions', name: 'Rückenstrecker (Hyperextensions)', cat: 'ruecken', equip: 'Hyperextension-Bank',
    p: ['unterer_ruecken'], s: ['gesaess', 'beinbeuger'],
    steps: [
      'Stelle das Polster so ein, dass deine Hüfte knapp darüber liegt.',
      'Verschränke die Arme vor der Brust oder lege die Hände an die Schläfen.',
      'Senke den Oberkörper mit geradem Rücken ab.',
      'Hebe ihn wieder an, bis der Körper eine gerade Linie bildet.',
    ],
    tips: ['Für mehr Schwierigkeit eine Hantelscheibe vor der Brust halten.'],
    errors: ['Über die gerade Linie hinaus ins Hohlkreuz gehen.', 'Mit Schwung arbeiten.'],
  },

  // ---------- SCHULTERN ----------
  {
    id: 'military_press', name: 'Schulterdrücken (Langhantel, stehend)', cat: 'schultern', equip: 'Langhantel',
    p: ['schultern'], s: ['trizeps', 'nacken', 'bauch'],
    steps: [
      'Die Stange liegt auf Höhe der Schlüsselbeine, Griff etwas breiter als schulterbreit.',
      'Füße hüftbreit, Gesäß und Bauch anspannen.',
      'Drücke die Stange senkrecht über den Kopf. Nimm den Kopf kurz zurück und schiebe ihn danach wieder unter die Stange.',
      'Senke die Stange kontrolliert zur Ausgangsposition.',
    ],
    tips: ['Oben steht die Stange über der Fußmitte.', 'Der ganze Körper bleibt angespannt wie ein Brett.'],
    errors: ['Starkes Hohlkreuz.', 'Schwung aus den Beinen.'],
  },
  {
    id: 'kh_schulterdruecken', name: 'Schulterdrücken (Kurzhantel)', cat: 'schultern', equip: 'Kurzhanteln, Bank',
    p: ['schultern'], s: ['trizeps'],
    steps: [
      'Stelle die Banklehne fast senkrecht. Hanteln auf Schulterhöhe, Handflächen nach vorne.',
      'Drücke die Hanteln nach oben, bis die Arme fast gestreckt sind.',
      'Senke sie langsam bis etwa auf Ohrhöhe ab.',
    ],
    tips: ['Der Rücken bleibt an der Lehne.', 'Die Unterarme stehen immer senkrecht.'],
    errors: ['Hanteln oben zusammenschlagen.', 'Zu schweres Gewicht mit Hohlkreuz.'],
  },
  {
    id: 'seitheben', name: 'Seitheben', cat: 'schultern', equip: 'Kurzhanteln',
    p: ['schultern'], s: ['nacken'],
    steps: [
      'Stehe aufrecht, die Hanteln hängen seitlich am Körper.',
      'Hebe die Arme mit leicht gebeugten Ellbogen seitlich an, bis auf Schulterhöhe.',
      'Führe die Bewegung mit den Ellbogen – sie sind immer etwas höher als die Hände.',
      'Langsam absenken.',
    ],
    tips: ['Leichtes Gewicht wählen – die seitliche Schulter ist ein kleiner Muskel.', 'Auch am Kabelzug sehr effektiv.'],
    errors: ['Schwung aus dem Oberkörper.', 'Schultern zu den Ohren hochziehen.'],
  },
  {
    id: 'reverse_flys', name: 'Reverse Flys (vorgebeugtes Seitheben)', cat: 'schultern', equip: 'Kurzhanteln',
    p: ['schultern'], s: ['nacken'],
    steps: [
      'Beuge den Oberkörper fast parallel zum Boden, Rücken gerade.',
      'Die Hanteln hängen unter der Brust, Ellbogen leicht gebeugt.',
      'Hebe die Arme seitlich bis auf Schulterhöhe und ziehe die Schulterblätter zusammen.',
      'Kontrolliert absenken.',
    ],
    tips: ['Trainiert die hintere Schulter – wichtig für eine gute Haltung.', 'Alternative: Butterfly-Reverse an der Maschine.'],
    errors: ['Zu schweres Gewicht.', 'Oberkörper richtet sich auf.'],
  },
  {
    id: 'face_pulls', name: 'Face Pulls', cat: 'schultern', equip: 'Kabelzug mit Seil',
    p: ['schultern'], s: ['nacken'],
    steps: [
      'Stelle den Kabelzug auf Kopfhöhe ein und greife das Seil mit beiden Händen.',
      'Gehe einen Schritt zurück, bis die Arme gestreckt sind.',
      'Ziehe das Seil Richtung Gesicht und führe die Hände dabei auseinander. Die Ellbogen bleiben hoch.',
      'Langsam zurück.',
    ],
    tips: ['Hervorragend für gesunde Schultern und eine aufrechte Haltung.', 'Lieber leicht und sauber als schwer.'],
    errors: ['Oberkörper lehnt sich weit zurück.', 'Ellbogen sinken nach unten.'],
  },
  {
    id: 'shrugs', name: 'Shrugs (Schulterheben)', cat: 'schultern', equip: 'Kurzhanteln oder Langhantel',
    p: ['nacken'], s: ['unterarme'],
    steps: [
      'Stehe aufrecht mit den Hanteln in den Händen, Arme gestreckt.',
      'Ziehe die Schultern senkrecht nach oben Richtung Ohren.',
      'Kurz halten, dann langsam absenken.',
    ],
    tips: ['Nicht kreisen – nur hoch und runter.'],
    errors: ['Arme beugen.', 'Kopf nach vorne schieben.'],
  },

  // ---------- ARME ----------
  {
    id: 'lh_curls', name: 'Bizepscurls (Langhantel)', cat: 'arme', equip: 'Langhantel oder SZ-Stange',
    p: ['bizeps'], s: ['unterarme'],
    steps: [
      'Stehe aufrecht und greife die Stange schulterbreit im Untergriff.',
      'Die Oberarme bleiben fest am Körper.',
      'Beuge die Arme und bringe die Stange Richtung Brust.',
      'Langsam absenken, bis die Arme gestreckt sind.',
    ],
    tips: ['Eine SZ-Stange schont die Handgelenke.'],
    errors: ['Schwung aus dem Rücken.', 'Ellbogen wandern nach vorne.'],
  },
  {
    id: 'kh_curls', name: 'Bizepscurls (Kurzhantel)', cat: 'arme', equip: 'Kurzhanteln',
    p: ['bizeps'], s: ['unterarme'],
    steps: [
      'Stehe aufrecht, die Hanteln hängen seitlich, Handflächen zeigen zum Körper.',
      'Beuge die Arme und drehe die Handflächen beim Hochheben nach oben.',
      'Oben kurz anspannen, dann langsam absenken.',
    ],
    tips: ['Das Eindrehen der Hand (Supination) verstärkt die Bizeps-Aktivierung.', 'Abwechselnd oder gleichzeitig möglich.'],
    errors: ['Oberkörper schaukelt mit.', 'Zu schnelles Absenken.'],
  },
  {
    id: 'hammer_curls', name: 'Hammercurls', cat: 'arme', equip: 'Kurzhanteln',
    p: ['bizeps', 'unterarme'], s: [],
    steps: [
      'Hanteln seitlich, Handflächen zeigen zum Körper (neutraler Griff).',
      'Beuge die Arme, ohne die Handstellung zu verändern.',
      'Langsam absenken.',
    ],
    tips: ['Trainiert zusätzlich den Oberarmmuskel (Brachialis) und die Unterarme.'],
    errors: ['Oberkörper schaukelt.', 'Ellbogen wandern nach vorne.'],
  },
  {
    id: 'trizeps_kabel', name: 'Trizepsdrücken am Kabel', cat: 'arme', equip: 'Kabelzug (Seil oder Stange)',
    p: ['trizeps'], s: [],
    steps: [
      'Stelle dich vor den Kabelzug und greife Seil oder Stange von oben.',
      'Oberarme fest am Körper, Ellbogen etwa 90° gebeugt.',
      'Strecke die Arme nach unten vollständig durch.',
      'Langsam zurück bis etwa 90°.',
    ],
    tips: ['Mit Seil: unten die Hände leicht auseinanderziehen.'],
    errors: ['Ellbogen wandern nach vorne.', 'Der Oberkörper drückt mit.'],
  },
  {
    id: 'skull_crushers', name: 'French Press (SZ-Stange)', cat: 'arme', equip: 'SZ-Stange, Flachbank',
    p: ['trizeps'], s: [],
    steps: [
      'Lege dich auf eine Flachbank und halte die SZ-Stange mit gestreckten Armen über der Brust.',
      'Beuge nur die Ellbogen und senke die Stange Richtung Stirn.',
      'Strecke die Arme wieder.',
    ],
    tips: ['Die Oberarme bleiben fast senkrecht.', 'Auch mit Kurzhanteln möglich.'],
    errors: ['Ellbogen gehen weit auseinander.', 'Oberarme bewegen sich mit.'],
  },
  {
    id: 'ueberkopf_trizeps', name: 'Trizepsstrecken über Kopf', cat: 'arme', equip: 'Kurzhantel oder Kabelzug',
    p: ['trizeps'], s: [],
    steps: [
      'Sitze oder stehe aufrecht und halte eine Kurzhantel mit beiden Händen über dem Kopf.',
      'Senke die Hantel hinter den Kopf ab, die Ellbogen zeigen nach vorne oben.',
      'Strecke die Arme wieder nach oben.',
    ],
    tips: ['Dehnt den langen Trizepskopf – sehr effektiv für den Muskelaufbau.'],
    errors: ['Hohlkreuz.', 'Ellbogen weit geöffnet.'],
  },
  {
    id: 'enges_bankdruecken', name: 'Enges Bankdrücken', cat: 'arme', equip: 'Langhantel, Flachbank',
    p: ['trizeps'], s: ['brust', 'schultern'],
    steps: [
      'Wie beim Bankdrücken, aber mit schulterbreitem Griff.',
      'Führe die Ellbogen nah am Körper.',
      'Senke die Stange zur unteren Brust und drücke sie wieder hoch.',
    ],
    tips: ['Nicht zu eng greifen – das schont die Handgelenke.'],
    errors: ['Ellbogen seitlich abspreizen.'],
  },

  // ---------- BEINE ----------
  {
    id: 'kniebeugen', name: 'Kniebeugen (Langhantel)', cat: 'beine', equip: 'Langhantel, Rack',
    p: ['quadrizeps', 'gesaess'], s: ['beinbeuger', 'adduktoren', 'unterer_ruecken', 'bauch'],
    steps: [
      'Lege die Stange auf den oberen Rücken (nicht auf die Halswirbel). Füße schulterbreit, Zehen leicht nach außen.',
      'Atme tief ein und spanne den Bauch fest an.',
      'Gehe in die Hocke, als würdest du dich auf einen Stuhl setzen. Die Knie zeigen in Richtung Zehen.',
      'Gehe so tief, wie du mit geradem Rücken kannst – ideal mindestens bis die Oberschenkel parallel zum Boden sind.',
      'Drücke dich über die ganze Fußsohle kraftvoll nach oben.',
    ],
    tips: ['Fersen bleiben am Boden.', 'Im Rack mit Sicherheitsablagen trainieren.'],
    errors: ['Knie fallen nach innen.', 'Runder Rücken am tiefsten Punkt.', 'Fersen heben ab.'],
  },
  {
    id: 'goblet_squat', name: 'Goblet Squat', cat: 'beine', equip: 'Kurzhantel oder Kettlebell',
    p: ['quadrizeps', 'gesaess'], s: ['adduktoren', 'bauch'],
    steps: [
      'Halte eine Kurzhantel oder Kettlebell senkrecht vor der Brust.',
      'Füße schulterbreit, Zehen leicht nach außen.',
      'Gehe tief in die Hocke, die Ellbogen landen zwischen den Knien.',
      'Drücke dich wieder hoch.',
    ],
    tips: ['Perfekt, um die Kniebeuge zu erlernen.'],
    errors: ['Oberkörper kippt nach vorne.', 'Fersen heben ab.'],
  },
  {
    id: 'beinpresse', name: 'Beinpresse', cat: 'beine', equip: 'Maschine',
    p: ['quadrizeps', 'gesaess'], s: ['beinbeuger', 'adduktoren'],
    steps: [
      'Setze dich in die Maschine, Rücken und Gesäß liegen fest am Polster.',
      'Füße schulterbreit in der Mitte der Plattform.',
      'Löse die Sicherung und senke die Plattform, bis die Knie etwa 90° gebeugt sind.',
      'Drücke die Plattform zurück, ohne die Knie ganz durchzustrecken.',
    ],
    tips: ['Füße weiter oben = mehr Gesäß und Beinbeuger, weiter unten = mehr Oberschenkel vorne.'],
    errors: ['Gesäß hebt ab und der untere Rücken rundet sich.', 'Knie am Ende durchdrücken.'],
  },
  {
    id: 'rumaenisches_kh', name: 'Rumänisches Kreuzheben', cat: 'beine', equip: 'Langhantel oder Kurzhanteln',
    p: ['beinbeuger', 'gesaess'], s: ['unterer_ruecken', 'unterarme'],
    steps: [
      'Stehe aufrecht mit der Stange vor den Oberschenkeln, Knie leicht gebeugt.',
      'Schiebe die Hüfte nach hinten und führe die Stange entlang der Beine nach unten. Der Rücken bleibt gerade.',
      'Gehe so tief, bis du eine starke Dehnung hinten im Oberschenkel spürst (meist knapp unter dem Knie).',
      'Strecke die Hüfte wieder nach vorne.',
    ],
    tips: ['Die Bewegung kommt aus der Hüfte, nicht aus den Knien.'],
    errors: ['Runder Rücken.', 'Knie zu stark beugen (wird zur Kniebeuge).'],
  },
  {
    id: 'ausfallschritte', name: 'Ausfallschritte', cat: 'beine', equip: 'Kurzhanteln oder Körpergewicht',
    p: ['quadrizeps', 'gesaess'], s: ['beinbeuger', 'adduktoren'],
    steps: [
      'Stehe aufrecht, die Hanteln hängen seitlich.',
      'Mache einen großen Schritt nach vorne und senke das hintere Knie Richtung Boden.',
      'Das vordere Knie bleibt über dem Fuß, der Oberkörper aufrecht.',
      'Drücke dich über die vordere Ferse zurück in den Stand. Seiten abwechseln.',
    ],
    tips: ['Wiederholungen pro Bein zählen.', 'Auch als gehende Ausfallschritte möglich.'],
    errors: ['Vorderes Knie knickt nach innen.', 'Zu kleiner Schritt.'],
  },
  {
    id: 'bulgarian', name: 'Bulgarian Split Squats', cat: 'beine', equip: 'Bank, Kurzhanteln',
    p: ['quadrizeps', 'gesaess'], s: ['adduktoren', 'beinbeuger'],
    steps: [
      'Lege den hinteren Fuß auf eine Bank, der vordere Fuß steht etwa einen großen Schritt vor der Bank.',
      'Senke dich ab, bis der vordere Oberschenkel etwa parallel zum Boden ist.',
      'Drücke dich über das vordere Bein wieder hoch.',
    ],
    tips: ['Oberkörper leicht nach vorne geneigt = mehr Gesäß.', 'Wiederholungen pro Bein zählen.'],
    errors: ['Füße stehen in einer Linie – Gleichgewicht geht verloren.'],
  },
  {
    id: 'beinstrecker', name: 'Beinstrecker (Maschine)', cat: 'beine', equip: 'Maschine',
    p: ['quadrizeps'], s: [],
    steps: [
      'Rücken an die Lehne, die Knie liegen auf Höhe des Drehpunkts, das Polster vor den Schienbeinen über den Füßen.',
      'Strecke die Beine vollständig.',
      'Kurz halten, dann langsam ablassen.',
    ],
    tips: ['Gut als Abschluss nach Kniebeugen oder Beinpresse.'],
    errors: ['Mit Schwung arbeiten.', 'Gesäß hebt vom Sitz ab.'],
  },
  {
    id: 'beinbeuger', name: 'Beinbeuger (Maschine)', cat: 'beine', equip: 'Maschine',
    p: ['beinbeuger'], s: ['waden'],
    steps: [
      'Lege oder setze dich in die Maschine, das Polster liegt oberhalb der Fersen.',
      'Beuge die Beine so weit wie möglich.',
      'Langsam zurück in die Ausgangsposition.',
    ],
    tips: ['Die Rückbewegung bewusst langsam ausführen.'],
    errors: ['Hüfte hebt ab.', 'Gewicht fallen lassen.'],
  },
  {
    id: 'hip_thrust', name: 'Hip Thrust', cat: 'beine', equip: 'Langhantel, Bank',
    p: ['gesaess'], s: ['beinbeuger', 'quadrizeps'],
    steps: [
      'Setze dich auf den Boden, der obere Rücken lehnt an einer Bank. Die Langhantel (mit Polster) liegt auf der Hüfte.',
      'Füße hüftbreit aufstellen, so dass die Knie oben etwa 90° gebeugt sind.',
      'Drücke die Hüfte nach oben, bis Oberkörper und Oberschenkel eine Linie bilden. Gesäß fest anspannen.',
      'Langsam absenken.',
    ],
    tips: ['Kinn leicht zur Brust, der Blick bleibt nach vorne gerichtet.'],
    errors: ['Hohlkreuz statt Hüftstreckung.', 'Füße zu weit vorne – dann arbeiten die Beinbeuger mehr.'],
  },
  {
    id: 'wadenheben', name: 'Wadenheben (stehend)', cat: 'beine', equip: 'Maschine oder Kurzhantel',
    p: ['waden'], s: [],
    steps: [
      'Stelle dich mit den Fußballen auf eine Erhöhung, die Fersen hängen frei.',
      'Senke die Fersen so tief wie möglich.',
      'Drücke dich so hoch wie möglich auf die Zehenspitzen.',
      'Oben eine Sekunde halten.',
    ],
    tips: ['Volle Bewegungsamplitude ist entscheidend.'],
    errors: ['Wippen und halbe Bewegungen.'],
  },

  // ---------- BAUCH ----------
  {
    id: 'plank', name: 'Unterarmstütz (Plank)', cat: 'bauch', equip: 'Körpergewicht', unit: 'sek',
    p: ['bauch'], s: ['seitbauch', 'schultern'],
    steps: [
      'Stütze dich auf den Unterarmen und Zehenspitzen ab, die Ellbogen sind unter den Schultern.',
      'Der Körper bildet eine gerade Linie von Kopf bis Ferse.',
      'Spanne Bauch und Gesäß fest an und halte die Position.',
    ],
    tips: ['Lieber kürzer und perfekt als lang und schief.', 'Trage die gehaltene Zeit in Sekunden ein.'],
    errors: ['Hüfte hängt durch.', 'Po ragt in die Luft.'],
  },
  {
    id: 'crunches', name: 'Crunches', cat: 'bauch', equip: 'Körpergewicht',
    p: ['bauch'], s: [],
    steps: [
      'Lege dich auf den Rücken, Beine angewinkelt, Fingerspitzen an den Schläfen.',
      'Rolle den Oberkörper ein, bis die Schulterblätter vom Boden abheben.',
      'Langsam zurück.',
    ],
    tips: ['Beim Hochrollen ausatmen.'],
    errors: ['Am Nacken ziehen.', 'Mit Schwung hochkommen.'],
  },
  {
    id: 'beinheben_haengend', name: 'Hängendes Beinheben', cat: 'bauch', equip: 'Klimmzugstange',
    p: ['bauch'], s: ['seitbauch', 'unterarme'],
    steps: [
      'Hänge mit gestreckten Armen an der Stange.',
      'Hebe die Beine (gestreckt oder angewinkelt) mindestens bis auf Hüfthöhe.',
      'Rolle am Ende das Becken leicht ein.',
      'Langsam ablassen, ohne zu schaukeln.',
    ],
    tips: ['Einfachere Variante: Knie zur Brust ziehen.'],
    errors: ['Schaukeln und Schwung holen.'],
  },
  {
    id: 'russian_twist', name: 'Russian Twist', cat: 'bauch', equip: 'Körpergewicht oder Hantelscheibe',
    p: ['seitbauch'], s: ['bauch'],
    steps: [
      'Setze dich, Oberkörper leicht zurückgelehnt, Füße am Boden oder angehoben.',
      'Halte ein Gewicht mit beiden Händen vor der Brust.',
      'Drehe den Oberkörper abwechselnd nach links und rechts.',
    ],
    tips: ['Der Rücken bleibt gerade, die Drehung kommt aus dem Rumpf.'],
    errors: ['Nur die Arme bewegen.', 'Runder Rücken.'],
  },
  {
    id: 'cable_crunch', name: 'Kabel-Crunch', cat: 'bauch', equip: 'Kabelzug mit Seil',
    p: ['bauch'], s: ['seitbauch'],
    steps: [
      'Knie dich vor den Kabelzug und halte das Seil neben dem Kopf.',
      'Rolle den Oberkörper ein und führe die Ellbogen Richtung Knie.',
      'Die Hüfte bleibt ruhig.',
      'Langsam zurück.',
    ],
    tips: ['Denke an „Rippen zum Becken“.'],
    errors: ['Mit den Armen ziehen.', 'Hüfte bewegt sich mit.'],
  },
  {
    id: 'ab_wheel', name: 'Ab Wheel Rollout', cat: 'bauch', equip: 'Bauchroller',
    p: ['bauch'], s: ['latissimus', 'schultern'],
    steps: [
      'Knie auf den Boden, das Rad unter den Schultern.',
      'Rolle langsam nach vorne – Bauch fest, Rücken gerade.',
      'Rolle so weit wie möglich, ohne ins Hohlkreuz zu fallen, dann wieder zurück.',
    ],
    tips: ['Am Anfang nur kurze Strecken rollen.'],
    errors: ['Hohlkreuz am weitesten Punkt.'],
  },
];

// Trainingsart (Filter auf der Übungen-Seite)
const TYPES = {
  langhantel: 'Langhantel',
  kurzhantel: 'Kurzhantel',
  maschine: 'Maschine',
  kabel: 'Kabelzug',
  koerper: 'Körpergewicht',
};
const EX_TYPES = {
  bankdruecken: ['langhantel'], schraegbank_kh: ['kurzhantel'], brustpresse: ['maschine'], liegestuetze: ['koerper'],
  kabel_fliegende: ['kabel'], dips: ['koerper'],
  klimmzuege: ['koerper'], latzug: ['kabel', 'maschine'], lh_rudern: ['langhantel'], kh_rudern: ['kurzhantel'],
  kabelrudern: ['kabel'], kreuzheben: ['langhantel'], hyperextensions: ['koerper'],
  military_press: ['langhantel'], kh_schulterdruecken: ['kurzhantel'], seitheben: ['kurzhantel'], reverse_flys: ['kurzhantel'],
  face_pulls: ['kabel'], shrugs: ['kurzhantel', 'langhantel'],
  lh_curls: ['langhantel'], kh_curls: ['kurzhantel'], hammer_curls: ['kurzhantel'], trizeps_kabel: ['kabel'],
  skull_crushers: ['langhantel'], ueberkopf_trizeps: ['kurzhantel', 'kabel'], enges_bankdruecken: ['langhantel'],
  kniebeugen: ['langhantel'], goblet_squat: ['kurzhantel'], beinpresse: ['maschine'], rumaenisches_kh: ['langhantel', 'kurzhantel'],
  ausfallschritte: ['kurzhantel', 'koerper'], bulgarian: ['kurzhantel', 'koerper'], beinstrecker: ['maschine'],
  beinbeuger: ['maschine'], hip_thrust: ['langhantel'], wadenheben: ['maschine', 'kurzhantel'],
  plank: ['koerper'], crunches: ['koerper'], beinheben_haengend: ['koerper'], russian_twist: ['koerper'],
  cable_crunch: ['kabel'], ab_wheel: ['koerper'],
};
EXERCISES.forEach(e => { e.t = EX_TYPES[e.id] || []; });

// Keine vorgefertigten Pläne.
const PLANS = [];
