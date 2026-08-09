// Pose library with multilingual labels and AI joint-angle analysis specs.
// Joint names map to MediaPipe Pose landmark indices via lib/landmarks.js

export const LANGS = ['en', 'hi', 'es', 'fr', 'de']

export const DIFFICULTIES = {
  beginner: { en: 'Beginner', hi: 'शुरुआती', es: 'Principiante', fr: 'Débutant', de: 'Anfänger' },
  intermediate: { en: 'Intermediate', hi: 'मध्यवर्ती', es: 'Intermedio', fr: 'Intermédiaire', de: 'Fortgeschritten' },
  advanced: { en: 'Advanced', hi: 'उन्नत', es: 'Avanzado', fr: 'Avancé', de: 'Fortgeschritten' }
}

export const CATEGORIES = {
  strength: { en: 'Strength', hi: 'शक्ति', es: 'Fuerza', fr: 'Force', de: 'Kraft', color: '#fb7185' },
  flexibility: { en: 'Flexibility', hi: 'लचीलापन', es: 'Flexibilidad', fr: 'Flexibilité', de: 'Flexibilität', color: '#38bdf8' },
  balance: { en: 'Balance', hi: 'संतुलन', es: 'Equilibrio', fr: 'Équilibre', de: 'Gleichgewicht', color: '#a3e635' },
  strengthflow: { en: 'Strength', hi: 'शक्ति', es: 'Fuerza', fr: 'Force', de: 'Kraft', color: '#fb7185' },
  relaxation: { en: 'Relaxation', hi: 'विश्राम', es: 'Relajación', fr: 'Relaxation', de: 'Entspannung', color: '#a78bfa' },
  meditation: { en: 'Meditation', hi: 'ध्यान', es: 'Meditación', fr: 'Méditation', de: 'Meditation', color: '#7dd3fc' }
}

const J = {
  L_ELBOW: [11, 13, 15],
  R_ELBOW: [12, 14, 16],
  L_SHOULDER_LIFT: [11, 23, 13],
  R_SHOULDER_LIFT: [12, 24, 14],
  L_HIP_FLEX: [11, 23, 25],
  R_HIP_FLEX: [12, 24, 26],
  L_KNEE: [23, 25, 27],
  R_KNEE: [24, 26, 28],
  L_ANKLE: [25, 27, 29],
  R_ANKLE: [26, 28, 30],
  L_SHOULDER: [13, 11, 23],
  R_SHOULDER: [14, 12, 24]
}

export const POSES = [
  {
    id: 'mountain',
    sanskrit: 'Tadasana',
    difficulty: 'beginner',
    category: 'relaxation',
    icon: '🧍',
    energy: 1,
    defaultHold: 45,
    label: { en: 'Mountain Pose', hi: 'ताड़ासन', es: 'Postura de la Montaña', fr: 'Posture de la Montagne', de: 'Berghaltung' },
    description: {
      en: 'Stand tall like a mountain. Foundation of all standing poses.',
      hi: 'पर्वत की तरह सीधे खड़े हों। सभी खड़े आसनों का आधार।',
      es: 'Ponte firme como una montaña. La base de todas las posturas de pie.',
      fr: 'Tenez-vous droit comme une montagne. La base de toutes les postures debout.',
      de: 'Steh aufrecht wie ein Berg. Grundlage aller Standhaltungen.'
    },
    cue: {
      en: 'Stand tall, arms overhead, palms together. Press all four corners of feet down.',
      hi: 'सीधे खड़े हों, बाजू ऊपर, हथेलियाँ जोड़ें। पैरों के चारों कोने ज़मीन पर दबाएँ।',
      es: 'Ponte de pie, brazos arriba, palmas juntas. Presiona las cuatro esquinas de los pies.',
      fr: 'Debout, bras au-dessus de la tête, paumes jointes. Appuyez les quatre coins des pieds.',
      de: 'Steh aufrecht, Arme nach oben, Handflächen aneinander. Drücke alle vier Fußpunkte in den Boden.'
    },
    checks: [
      { joints: J.L_ELBOW, name: 'elbow_extend', target: [160, 200] },
      { joints: J.R_ELBOW, name: 'elbow_extend', target: [160, 200] },
      { joints: J.L_KNEE, name: 'knee_straight', target: [165, 200] },
      { joints: J.R_KNEE, name: 'knee_straight', target: [165, 200] }
    ]
  },
  {
    id: 'downward-dog',
    sanskrit: 'Adho Mukha Svanasana',
    difficulty: 'beginner',
    category: 'strength',
    icon: '🐕',
    energy: 3,
    defaultHold: 60,
    label: { en: 'Downward-Facing Dog', hi: 'अधो मुख श्वानासन', es: 'Perro Boca Abajo', fr: 'Chien Tête en Bas', de: 'Herabschauender Hund' },
    description: {
      en: 'Inverted V shape, full body stretch, builds strength and calm.',
      hi: 'उल्टा V आकार, पूरे शरीर में खिंचाव, शक्ति और शांति।',
      es: 'Forma de V invertida, estiramiento total, fuerza y calma.',
      fr: 'Forme de V inversé, étirement complet, force et calme.',
      de: 'Umgekehrte V-Form, Ganzkörperdehnung, Kraft und Ruhe.'
    },
    cue: {
      en: 'From hands and knees, lift hips up and back. Press palms, straighten legs.',
      hi: 'हाथों और घुटनों से कूल्हों को ऊपर-पीछे उठाएँ। हथेलियाँ दबाएँ, पैर सीधे करें।',
      es: 'Desde manos y rodillas, eleva las caderas. Presiona las palmas, estira las piernas.',
      fr: 'Depuis les mains et genoux, soulevez les hanches. Pressez les paumes, tendez les jambes.',
      de: 'Aus dem Vierfüßlerstand hebe die Hüfte nach oben. Drücke die Handflächen, strecke die Beine.'
    },
    checks: [
      { joints: J.L_ELBOW, name: 'elbow_extend', target: [160, 200] },
      { joints: J.R_ELBOW, name: 'elbow_extend', target: [160, 200] },
      { joints: J.L_KNEE, name: 'knee_straight', target: [150, 200] },
      { joints: J.R_KNEE, name: 'knee_straight', target: [150, 200] },
      { joints: J.L_HIP_FLEX, name: 'hip_high', target: [70, 110] },
      { joints: J.R_HIP_FLEX, name: 'hip_high', target: [70, 110] }
    ]
  },
  {
    id: 'childs-pose',
    sanskrit: 'Balasana',
    difficulty: 'beginner',
    category: 'relaxation',
    icon: '🧒',
    energy: 1,
    defaultHold: 60,
    label: { en: "Child's Pose", hi: 'बालासन', es: 'Postura del Niño', fr: 'Posture de l\'Enfant', de: 'Kindhaltung' },
    description: {
      en: 'Restful pose, stretches back and calms the nervous system.',
      hi: 'विश्राम देने वाला आसन, पीठ की खिंचाव और मन की शांति।',
      es: 'Postura de descanso, estira la espalda y calma.',
      fr: 'Posture de repos, étire le dos et apaise.',
      de: 'Ruhehaltung, dehnt den Rücken und beruhigt das Nervensystem.'
    },
    cue: {
      en: 'Sit on heels, fold forward, arms extended. Forehead to mat.',
      hi: 'एड़ियों पर बैठें, आगे झुकें, बाजू आगे फैलाएँ। माथा मैट पर।',
      es: 'Siéntate sobre los talones, pliégate, brazos extendidos. Frente al suelo.',
      fr: 'Assis sur les talons, pliez le buste, bras étendus. Front au sol.',
      de: 'Auf den Fersen sitzen, nach vorne falten, Arme ausstrecken. Stirn auf die Matte.'
    },
    checks: []
  },
  {
    id: 'warrior1',
    sanskrit: 'Virabhadrasana I',
    difficulty: 'beginner',
    category: 'strength',
    icon: '⚔️',
    energy: 3,
    defaultHold: 45,
    label: { en: 'Warrior I', hi: 'वीरभद्रासन I', es: 'Guerrero I', fr: 'Guerrier I', de: 'Krieger I' },
    description: {
      en: 'Lunging pose that builds focus, strength and stability.',
      hi: 'फेफड़े वाला आसन, एकाग्रता, शक्ति और स्थिरता।',
      es: 'Postura de estocada que desarrolla foco, fuerza y estabilidad.',
      fr: 'Posture de fente qui développe concentration, force et stabilité.',
      de: 'Ausfallschritt-Haltung für Fokus, Kraft und Stabilität.'
    },
    cue: {
      en: 'Lunge forward, back heel down, arms raised overhead, chest open.',
      hi: 'आगे लंज करें, पीछे की एड़ी नीचे, बाजू ऊपर, छाती खुली।',
      es: 'Lunge hacia adelante, talón trasero abajo, brazos arriba.',
      fr: 'Fente avant, talon arrière au sol, bras levés.',
      de: 'Ausfallschritt nach vorn, hintere Ferse absetzen, Arme nach oben.'
    },
    checks: [
      { joints: J.L_ELBOW, name: 'elbow_extend', target: [160, 200] },
      { joints: J.R_ELBOW, name: 'elbow_extend', target: [160, 200] }
    ]
  },
  {
    id: 'warrior2',
    sanskrit: 'Virabhadrasana II',
    difficulty: 'beginner',
    category: 'strength',
    icon: '⚔️',
    energy: 3,
    defaultHold: 45,
    label: { en: 'Warrior II', hi: 'वीरभद्रासन II', es: 'Guerrero II', fr: 'Guerrier II', de: 'Krieger II' },
    description: {
      en: 'Hip-opening lunge with arms extended, builds stamina.',
      hi: 'कूल्हे खोलने वाला लंज, बाजू फैली, सहनशक्ति बढ़ाता है।',
      es: 'Zancada que abre cadera con brazos extendidos.',
      fr: 'Fente ouvrant les hanches, bras étendus.',
      de: 'Hüftöffnender Ausfallschritt mit ausgestreckten Armen.'
    },
    cue: {
      en: 'Front knee bent at 90°, arms parallel to floor, gaze over front hand.',
      hi: 'आगे का घुटना 90° मुड़ा, बाजू ज़मीन के समानांतर।',
      es: 'Rodilla frontal a 90°, brazos paralelos al suelo.',
      fr: 'Genou avant à 90°, bras parallèles au sol.',
      de: 'Vorderes Knie 90°, Arme parallel zum Boden.'
    },
    checks: [
      { joints: J.L_KNEE, name: 'knee_bend_90', target: [80, 100] },
      { joints: J.R_KNEE, name: 'knee_bend_90', target: [80, 100] }
    ]
  },
  {
    id: 'tree',
    sanskrit: 'Vrksasana',
    difficulty: 'beginner',
    category: 'balance',
    icon: '🌳',
    energy: 2,
    defaultHold: 45,
    label: { en: 'Tree Pose', hi: 'वृक्षासन', es: 'Postura del Árbol', fr: 'Posture de l\'Arbre', de: 'Baumhaltung' },
    description: {
      en: 'Balance on one leg, arms as branches, improves focus.',
      hi: 'एक पैर पर संतुलन, बाजू शाखाओं की तरह, ध्यान बढ़ाता है।',
      es: 'Equilibrio en una pierna, brazos como ramas.',
      fr: 'Équilibre sur une jambe, bras en branches.',
      de: 'Balance auf einem Bein, Arme wie Äste.'
    },
    cue: {
      en: 'Shift weight to one foot, other foot on inner thigh, hands to heart or overhead.',
      hi: 'वजन एक पैर पर, दूसरा पैर भीतरी जांघ पर।',
      es: 'Peso en un pie, el otro en el muslo interno.',
      fr: 'Poids sur un pied, l\'autre sur la cuisse interne.',
      de: 'Gewicht auf einen Fuß, der andere an den inneren Oberschenkel.'
    },
    checks: [
      { joints: J.L_SHOULDER, name: 'shoulder_stacked', target: [80, 100] },
      { joints: J.R_SHOULDER, name: 'shoulder_stacked', target: [80, 100] }
    ]
  },
  {
    id: 'triangle',
    sanskrit: 'Trikonasana',
    difficulty: 'intermediate',
    category: 'flexibility',
    icon: '🔺',
    energy: 2,
    defaultHold: 45,
    label: { en: 'Triangle Pose', hi: 'त्रिकोणासन', es: 'Postura del Triángulo', fr: 'Posture du Triangle', de: 'Dreieckshaltung' },
    description: {
      en: 'Lateral stretch, opens hips and chest, tones legs.',
      hi: 'पार्श्व खिंचाव, कूल्हे और छाती खोलता है।',
      es: 'Estiramiento lateral, abre caderas y pecho.',
      fr: 'Étirement latéral, ouvre les hanches et la poitrine.',
      de: 'Seitliche Dehnung, öffnet Hüfte und Brust.'
    },
    cue: {
      en: 'Feet wide, hinge at hip, reach front hand to shin, other arm up.',
      hi: 'पैर चौड़े, कूल्हे से झुकें, हाथ को पिंडली तक।',
      es: 'Pies anchos, bisagra en cadera, mano al tobillo.',
      fr: 'Pieds écartés, pliez la hanche, main à la cheville.',
      de: 'Füße weit, Hüfte beugen, Hand zum Schienbein.'
    },
    checks: [
      { joints: J.L_KNEE, name: 'knee_straight', target: [160, 200] },
      { joints: J.R_KNEE, name: 'knee_straight', target: [160, 200] }
    ]
  },
  {
    id: 'cobra',
    sanskrit: 'Bhujangasana',
    difficulty: 'beginner',
    category: 'flexibility',
    icon: '🐍',
    energy: 2,
    defaultHold: 30,
    label: { en: 'Cobra Pose', hi: 'भुजंगासन', es: 'Postura de la Cobra', fr: 'Posture du Cobra', de: 'Kobra' },
    description: {
      en: 'Backbend that strengthens the spine and opens the chest.',
      hi: 'पीठ का आसन, रीढ़ मज़बूत और छाती खोलता है।',
      es: 'Flexión hacia atrás, fortalece la espalda y abre el pecho.',
      fr: 'Extension arrière, renforce la colonne et ouvre le buste.',
      de: 'Rückbeuge, stärkt die Wirbelsäule und öffnet die Brust.'
    },
    cue: {
      en: 'Lie on belly, palms under shoulders, gently lift chest, elbows soft.',
      hi: 'पेट के बल लेटें, हथेलियाँ कंधों के नीचे, छाती उठाएँ।',
      es: 'Boca abajo, palmas bajo hombros, eleva el pecho.',
      fr: 'Allongé sur le ventre, paumes sous les épaules, soulevez le buste.',
      de: 'Auf dem Bauch, Hände unter die Schultern, Brust heben.'
    },
    checks: []
  },
  {
    id: 'cat-cow',
    sanskrit: 'Marjaryasana-Bitilasana',
    difficulty: 'beginner',
    category: 'flexibility',
    icon: '🐱',
    energy: 1,
    defaultHold: 30,
    flow: true,
    label: { en: 'Cat-Cow Flow', hi: 'बिल्ली-गाय', es: 'Gato-Vaca', fr: 'Chat-Vache', de: 'Katze-Kuh' },
    description: {
      en: 'Spinal wave movement, warms the spine, relieves back tension.',
      hi: 'रीढ़ की लहर, रीढ़ गर्म करती है, पीठ का तनाव दूर करती है।',
      es: 'Ola de columna, calienta y alivia la tensión.',
      fr: 'Vague vertébrale, soulage les tensions du dos.',
      de: 'Wellenbewegung der Wirbelsäule, löst Rückenverspannung.'
    },
    cue: {
      en: 'Tabletop position. Inhale arch back, exhale round spine.',
      hi: 'टेबल की मुद्रा। साँस लें और पीठ झुकाएँ, छोड़ें और गोल करें।',
      es: 'Posición de mesa. Inhala arquea, exhala redondea.',
      fr: 'Position de table. Inspirez creusez, expirez arrondissez.',
      de: 'Vierfüßlerstand. Einatmen dehnen, ausatmen runden.'
    },
    checks: []
  },
  {
    id: 'bridge',
    sanskrit: 'Setu Bandhasana',
    difficulty: 'beginner',
    category: 'flexibility',
    icon: '🌉',
    energy: 2,
    defaultHold: 40,
    label: { en: 'Bridge Pose', hi: 'सेतु बंधासन', es: 'Postura del Puente', fr: 'Posture du Pont', de: 'Brückenhaltung' },
    description: {
      en: 'Lifts hips, strengthens back and legs, opens chest.',
      hi: 'कूल्हे उठाएँ, पीठ और पैर मज़बूत, छाती खुली।',
      es: 'Eleva caderas, fortalece espalda y piernas.',
      fr: 'Élève les hanches, renforce le dos et les jambes.',
      de: 'Hebt die Hüfte, stärkt Rücken und Beine.'
    },
    cue: {
      en: 'Lie on back, knees bent, press feet, lift hips up, arms alongside.',
      hi: 'पीठ के बल, घुटने मुड़े, पैर दबाएँ, कूल्हे ऊपर उठाएँ।',
      es: 'Boca arriba, rodillas flexionadas, eleva caderas.',
      fr: 'Sur le dos, genoux fléchis, soulevez les hanches.',
      de: 'Auf dem Rücken, Knie gebeugt, Hüfte anheben.'
    },
    checks: [
      { joints: J.L_HIP_FLEX, name: 'hip_flat', target: [100, 160] },
      { joints: J.R_HIP_FLEX, name: 'hip_flat', target: [100, 160] }
    ]
  },
  {
    id: 'plank',
    sanskrit: 'Phalakasana',
    difficulty: 'intermediate',
    category: 'strength',
    icon: '🛡️',
    energy: 4,
    defaultHold: 30,
    label: { en: 'Plank Pose', hi: 'फलकासन', es: 'Plancha', fr: 'Planche', de: 'Planke' },
    description: {
      en: 'Full body hold, core strength builder, focus training.',
      hi: 'पूरे शरीर का बल, मुख्य शक्ति निर्माता।',
      es: 'Sostén de cuerpo completo, fortalece el core.',
      fr: 'Maintien complet, renforce le gainage.',
      de: 'Ganzkörperhaltung, stärkt die Körpermitte.'
    },
    cue: {
      en: 'Body in a straight line, hands under shoulders, engage core.',
      hi: 'शरीर सीधी रेखा में, हाथ कंधों के नीचे।',
      es: 'Cuerpo en línea recta, manos bajo hombros.',
      fr: 'Corps en ligne droite, mains sous les épaules.',
      de: 'Körper in einer Linie, Hände unter den Schultern.'
    },
    checks: [
      { joints: J.L_ELBOW, name: 'elbow_extend', target: [160, 200] },
      { joints: J.R_ELBOW, name: 'elbow_extend', target: [160, 200] },
      { joints: J.L_KNEE, name: 'knee_straight', target: [165, 200] },
      { joints: J.R_KNEE, name: 'knee_straight', target: [165, 200] },
      { joints: J.L_SHOULDER, name: 'shoulder_stack2', target: [75, 115] },
      { joints: J.R_SHOULDER, name: 'shoulder_stack2', target: [75, 115] }
    ]
  },
  {
    id: 'chair',
    sanskrit: 'Utkatasana',
    difficulty: 'beginner',
    category: 'strength',
    icon: '🪑',
    energy: 3,
    defaultHold: 30,
    label: { en: 'Chair Pose', hi: 'उत्कटासन', es: 'Postura de la Silla', fr: 'Posture de la Chaise', de: 'Stuhlhaltung' },
    description: {
      en: 'Imaginary chair, thighs fire up, arms reach forward.',
      hi: 'काल्पनिक कुर्सी, जाँघें तनती हैं।',
      es: 'Silla imaginaria, fortalece muslos.',
      fr: 'Chaise imaginaire, sollicite les cuisses.',
      de: 'Unsichtbarer Stuhl, stärkt die Oberschenkel.'
    },
    cue: {
      en: 'Sit back like a chair, knees over ankles, arms forward and up.',
      hi: 'कुर्सी की तरह बैठें, घुटने पैरों के ऊपर।',
      es: 'Siéntate como en una silla, rodillas sobre tobillos.',
      fr: 'Asseyez-vous comme sur une chaise.',
      de: 'Setz dich wie auf einen Stuhl, Knie über den Knöcheln.'
    },
    checks: [
      { joints: J.L_ELBOW, name: 'elbow_extend', target: [150, 200] },
      { joints: J.R_ELBOW, name: 'elbow_extend', target: [150, 200] },
      { joints: J.L_KNEE, name: 'knee_bend_90', target: [75, 105] },
      { joints: J.R_KNEE, name: 'knee_bend_90', target: [75, 105] }
    ]
  },
  {
    id: 'warrior3',
    sanskrit: 'Virabhadrasana III',
    difficulty: 'advanced',
    category: 'balance',
    icon: '🦅',
    energy: 4,
    defaultHold: 30,
    label: { en: 'Warrior III', hi: 'वीरभद्रासन III', es: 'Guerrero III', fr: 'Guerrier III', de: 'Krieger III' },
    description: {
      en: 'Balance on one leg, body parallel to floor, full-body control.',
      hi: 'एक पैर पर संतुलन, शरीर ज़मीन के समानांतर।',
      es: 'Equilibrio en una pierna, cuerpo paralelo al suelo.',
      fr: 'Équilibre sur une jambe, corps parallèle au sol.',
      de: 'Balance auf einem Bein, Körper parallel zum Boden.'
    },
    cue: {
      en: 'Hinge forward, lift back leg, arms forward, body in one line.',
      hi: 'आगे झुकें, पिछला पैर उठाएँ, शरीर एक रेखा में।',
      es: 'Inclínate, eleva la pierna trasera, cuerpo en línea.',
      fr: 'Inclinez-vous, levez la jambe arrière.',
      de: 'Nach vorn neigen, hinteres Bein anheben.'
    },
    checks: [
      { joints: J.L_ELBOW, name: 'elbow_extend', target: [150, 200] },
      { joints: J.R_ELBOW, name: 'elbow_extend', target: [150, 200] },
      { joints: J.L_HIP_FLEX, name: 'hip_flat2', target: [75, 120] },
      { joints: J.R_HIP_FLEX, name: 'hip_flat2', target: [75, 120] }
    ]
  },
  {
    id: 'crow',
    sanskrit: 'Bakasana',
    difficulty: 'advanced',
    category: 'strength',
    icon: '🐦‍⬛',
    energy: 5,
    defaultHold: 20,
    label: { en: 'Crow Pose', hi: 'बकासन', es: 'Postura del Cuervo', fr: 'Posture du Corbeau', de: 'Krähenhaltung' },
    description: {
      en: 'Arm balance, knees on triceps, lift off the floor.',
      hi: 'हाथों पर संतुलन, घुटने बाजू पर।',
      es: 'Equilibrio de brazos, rodillas sobre tríceps.',
      fr: 'Équilibre sur les bras, genoux sur les triceps.',
      de: 'Armbalance, Knie auf den Trizeps.'
    },
    cue: {
      en: 'Squat, plant palms, knees high on arms, shift weight forward, lift feet.',
      hi: 'बैठें, हथेलियाँ ज़मीन पर, वजन आगे, पैर उठाएँ।',
      es: 'En cuclillas, palmas en el suelo, eleva los pies.',
      fr: 'Accroupi, paumes au sol, soulevez les pieds.',
      de: 'Hocke, Hände auf den Boden, Füße heben.'
    },
    checks: [
      { joints: J.L_ELBOW, name: 'elbow_bend_arm', target: [80, 150] },
      { joints: J.R_ELBOW, name: 'elbow_bend_arm', target: [80, 150] }
    ]
  },
  {
    id: 'forward-fold',
    sanskrit: 'Paschimottanasana',
    difficulty: 'intermediate',
    category: 'flexibility',
    icon: '🧘',
    energy: 1,
    defaultHold: 60,
    label: { en: 'Seated Forward Fold', hi: 'पश्चिमोत्तानासन', es: 'Pinza Sentado', fr: 'Pince Assise', de: 'Sitzende Vorbeuge' },
    description: {
      en: 'Sitting fold, stretches hamstrings and spine, calming.',
      hi: 'बैठकर आगे झुकना, हैमस्ट्रिंग में खिंचाव।',
      es: 'Plegado sentado, estira isquios y columna.',
      fr: 'Plié assis, étire les ischios et la colonne.',
      de: 'Sitzende Vorbeuge, dehnt die Beinrückseiten.'
    },
    cue: {
      en: 'Sit with legs extended, reach forward from hips, relax neck.',
      hi: 'पैर फैलाकर बैठें, कूल्हों से आगे झुकें।',
      es: 'Sentado con piernas extendidas, inclínate hacia adelante.',
      fr: 'Assis, jambes tendues, penchez-vous en avant.',
      de: 'Sitz mit gestreckten Beinen, nach vorn beugen.'
    },
    checks: [
      { joints: J.L_KNEE, name: 'knee_straight', target: [160, 200] },
      { joints: J.R_KNEE, name: 'knee_straight', target: [160, 200] }
    ]
  },
  {
    id: 'savasana',
    sanskrit: 'Savasana',
    difficulty: 'beginner',
    category: 'relaxation',
    icon: '😌',
    energy: 0,
    defaultHold: 180,
    label: { en: 'Corpse Pose', hi: 'शवासन', es: 'Postura del Cadáver', fr: 'Posture du Cadavre', de: 'Totenstellung' },
    description: {
      en: 'Deep relaxation, integrate the practice, restore energy.',
      hi: 'गहरा विश्राम, अभ्यास का समावेश।',
      es: 'Relajación profunda, integra la práctica.',
      fr: 'Relaxation profonde, intègre la pratique.',
      de: 'Tiefenentspannung, integriert die Praxis.'
    },
    cue: {
      en: 'Lie flat, arms at sides, palms up, close eyes, breathe naturally.',
      hi: 'सीधे लेटें, बाजू बगल में, आँखें बंद, स्वाभाविक साँस।',
      es: 'Túmbate, brazos a los lados, ojos cerrados.',
      fr: 'Allongé, bras le long du corps, yeux fermés.',
      de: 'Flach liegen, Arme seitlich, Augen geschlossen.'
    },
    checks: []
  },
  {
    id: 'half-moon',
    sanskrit: 'Ardha Chandrasana',
    difficulty: 'advanced',
    category: 'balance',
    icon: '🌙',
    energy: 3,
    defaultHold: 30,
    label: { en: 'Half Moon Pose', hi: 'अर्धचंद्रासन', es: 'Media Luna', fr: 'Demi-Lune', de: 'Halbmond' },
    description: {
      en: 'Standing balance, open hips, arm reaches skyward.',
      hi: 'खड़े संतुलन, कूल्हे खुले।',
      es: 'Equilibrio de pie, abre caderas.',
      fr: 'Équilibre debout, ouvre les hanches.',
      de: 'Stehbalance, öffnet die Hüfte.'
    },
    cue: {
      en: 'From triangle, lift front hand up, raise back leg parallel, stack hips.',
      hi: 'त्रिकोण से हाथ ऊपर, पिछला पैर उठाएँ।',
      es: 'Desde triángulo, eleva el brazo y la pierna.',
      fr: 'Depuis le triangle, levez le bras et la jambe.',
      de: 'Aus dem Dreieck Arm und Bein heben.'
    },
    checks: [
      { joints: J.L_KNEE, name: 'knee_straight', target: [160, 200] },
      { joints: J.R_KNEE, name: 'knee_straight', target: [160, 200] }
    ]
  },
  {
    id: 'camel',
    sanskrit: 'Ustrasana',
    difficulty: 'intermediate',
    category: 'flexibility',
    icon: '🐫',
    energy: 3,
    defaultHold: 30,
    label: { en: 'Camel Pose', hi: 'उष्ट्रासन', es: 'Postura del Camello', fr: 'Posture du Chameau', de: 'Kamelhaltung' },
    description: {
      en: 'Kneeling backbend, opens the heart and front of body.',
      hi: 'घुटनों पर पीठ का झुकाव, हृदय खोलता है।',
      es: 'Flexión hacia atrás de rodillas, abre el pecho.',
      fr: 'Extension arrière à genoux, ouvre le cœur.',
      de: 'Kniende Rückbeuge, öffnet Herz und Körpervorderseite.'
    },
    cue: {
      en: 'Kneel, hands on lower back, lift chest, lean back, reach heels.',
      hi: 'घुटनों पर, हाथ पीठ पर, छाती ऊपर, पीछे झुकें।',
      es: 'De rodillas, manos en la espalda baja, inclínate.',
      fr: 'À genoux, mains dans le dos, penchez-vous.',
      de: 'Kniend, Hände am unteren Rücken, zurücklehnen.'
    },
    checks: []
  }
]

export const getPose = (id) => POSES.find((p) => p.id === id)

export const localize = (obj, lang) => {
  if (!obj) return ''
  if (typeof obj === 'string') return obj
  return obj[lang] || obj.en || ''
}
