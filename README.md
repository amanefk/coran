# Coran

Web app installable (PWA) pour lire le Coran en arabe et en français, avec la récitation audio.

**Installation sur iPhone :** ouvrir https://amanefk.github.io/coran/ dans Safari, puis Partager → « Sur l'écran d'accueil ».

## Fonctionnalités
- Texte arabe (Hafs), traduction de Hamidullah, phonétique activable
- Navigation par sourate, juz et hizb (quarts), recherche dans la traduction ou par référence (`2:255`)
- Audio : écoute d'un seul verset ou des versets à la suite, 5 récitateurs, téléchargement par sourate pour l'écoute hors ligne, vitesse de lecture réglable (0,5× à 2×)
- Reprise automatique, signets (un par sourate, accessibles depuis l'accueil), favoris, notes, progression du khatm
- Thème clair, sombre ou automatique, taille du texte arabe et du français réglable séparément
- Synchronisation entre appareils (compte Supabase, table `coran_sync`) : signets, favoris, notes, progression, position, compteurs ; l'affichage reste propre à chaque appareil
- Export et import des données (favoris, notes, progression)
- Dhikr : 108 invocations en 9 catégories (matin, soir, après la prière, sommeil, réveil, louanges, invocations du Coran, quotidien, moments difficiles), en arabe, phonétique et français, avec source et compteur par invocation (remis à zéro chaque jour)
- Compteur libre (chapelet numérique) : objectif 33, 99, 100 ou sans limite, total cumulé
- Horaires de prière : calcul local (UOIF 12°, 15°, Grande Mosquée de Paris 18°, Ligue islamique mondiale), compte à rebours, date de l'hégire et calendrier du mois
- Guide : bases, purification, prière pas à pas, actes surérogatoires, invocation et formules, avec preuves (Coran, hadiths) et différences entre les quatre écoles
- Qibla : boussole avec la direction de la Kaaba, calculée à partir de la position GPS ou d'une ville

## Sources
- Texte et traduction : [fawazahmed0/quran-api](https://github.com/fawazahmed0/quran-api) (Tanzil, Complexe du Roi Fahd)
- Phonétique du Coran : format Quran.com / quran411 (édition `ara-quran-la1` de quran-api)
- Phonétique des invocations : Hisn al-Muslim de sunnah.com (via [samiulahmedjoy/hisnulmuslim](https://github.com/samiulahmedjoy/hisnulmuslim))
- Audio : [everyayah.com](https://everyayah.com), avec repli sur cdn.islamic.network
- Polices : Amiri Quran, Lora, Quicksand (Fontsource, licence OFL)

## Mise à jour
Après une modification, augmenter `VERSION` dans `sw.js` pour que les téléphones récupèrent la nouvelle version.
