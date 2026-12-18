export type Language = "ar" | "en";
export type SpeakerName = "عمر" | "سلمى";

export interface QuranVerse {
  number: number;
  displayNumber: string;
  arabicText: string;
  englishTranslation?: string;
}

export interface TafsirEntry {
  id: string;
  bookKey: "ibn_kathir" | "sadi" | "tabari" | "qurtubi";
  book: string;
  scholar: string;
  bookFullTitle: string;
  verseRange: string;
  excerpt: string;
  youthTakeaway: string;
}

export interface DialogueTurn {
  id: string;
  speaker: SpeakerName;
  text: string;
  delivery?: string;
}

export interface PodcastChapter {
  id: string;
  indexLabel: string;
  title: string;
  versesRange: string;
  estimatedDuration: string;
  focusSummary: string;
  turns: DialogueTurn[];
  isInteractiveFinale?: boolean;
}

export interface LocalizedSurahData {
  name: string;
  episodeLabel: string;
  title: string;
  subtitle: string;
  versesRange: string;
  durationLabel: string;
  verses: QuranVerse[];
  tafsirs: TafsirEntry[];
  chapters: PodcastChapter[];
  closingQuestionTitle: string;
  closingQuestionPrompt: string;
  reflectionLessons: string[];
  presetTopics: string[];
}

export interface SurahCatalogItem {
  id: string;
  coverImage: string;
  ar: LocalizedSurahData;
  en: LocalizedSurahData;
}

export interface EtiquettePrinciple {
  id: string;
  title: string;
  description: string;
  evidence: string;
}

export const STUDIO_MEDIA = {
  coverTuwa: "/src/assets/images/podcast_cover_tuwa_1797150036842.jpg",
  heroSinai: "/src/assets/images/hero_sinai_valley_1797150036800.jpg",
  studioMicBook: "/src/assets/images/studio_tafsir_mic_1797150037780.jpg",
  videoStudio: {
    wide: "/src/assets/images/studio_hosts_islamic_wide_1797240879764.jpg",
    omar: "/src/assets/images/studio_omar_islamic_shot_1797240880000.jpg",
    salma: "/src/assets/images/studio_salma_islamic_shot_1797240879711.jpg",
  },
};

export const SURAHS_CATALOG: SurahCatalogItem[] = [
  {
    id: "naziat",
    coverImage: STUDIO_MEDIA.coverTuwa,
    ar: {
      name: "سورة النازعات (١٥ – ٢٦)",
      episodeLabel: "قصة موسى وفرعون",
      title: "هل أتاك حديث موسى: قراءة شبابية في سورة النازعات",
      subtitle:
        "بودكاست شبابي هادئ بين عمر وسلمى يتأمل أدب الدعوة باللين ومآل الطغيان، استناداً إلى أمهات كتب التفسير المعتمدة.",
      versesRange: "سورة النازعات · الآيات ١٥ – ٢٦",
      durationLabel: "١٦ دقيقة",
      verses: [
        { number: 15, displayNumber: "١٥", arabicText: "هَلْ أَتَاكَ حَدِيثُ مُوسَىٰ" },
        { number: 16, displayNumber: "١٦", arabicText: "إِذْ نَادَاهُ رَبُّهُ بِالْوَادِ الْمُقَدَّسِ طُوًى" },
        { number: 17, displayNumber: "١٧", arabicText: "اذْهَبْ إِلَىٰ فِرْعَوْنَ إِنَّهُ طَغَىٰ" },
        { number: 18, displayNumber: "١٨", arabicText: "فَقُلْ هَل لَّكَ إِلَىٰ أَن تَزَكَّىٰ" },
        { number: 19, displayNumber: "١٩", arabicText: "وَأَهْدِيَكَ إِلَىٰ رَبِّكَ فَتَخْشَىٰ" },
        { number: 20, displayNumber: "٢٠", arabicText: "فَأَرَاهُ الْآيَةَ الْكُبْرَىٰ" },
        { number: 21, displayNumber: "٢١", arabicText: "فَكَذَّبَ وَعَصَىٰ" },
        { number: 22, displayNumber: "٢٢", arabicText: "ثُمَّ أَدْبَرَ يَسْعَىٰ" },
        { number: 23, displayNumber: "٢٣", arabicText: "فَحَشَرَ فَنَادَىٰ" },
        { number: 24, displayNumber: "٢٤", arabicText: "فَقَالَ أَنَا رَبُّكُمُ الْأَعْلَىٰ" },
        { number: 25, displayNumber: "٢٥", arabicText: "فَأَخَذَهُ اللَّهُ نَكَالَ الْآخِرَةِ وَالْأُولَىٰ" },
        { number: 26, displayNumber: "٢٦", arabicText: "إِنَّ فِي ذَٰلِكَ لَعِبْرَةً لِّمَن يَخْشَىٰ" },
      ],
      tafsirs: [
        {
          id: "naziat-ibn-kathir-1",
          bookKey: "ibn_kathir",
          book: "تفسير ابن كثير",
          scholar: "الحافظ ابن كثير رحمه الله",
          bookFullTitle: "تفسير القرآن العظيم",
          verseRange: "الآيات ١٥ – ١٦",
          excerpt:
            "يقول تعالى مخبراً لنبيه محمد ﷺ: «هَلْ أَتَاكَ حَدِيثُ مُوسَىٰ» أي: هل سمعت بخبره؟ «إِذْ نَادَاهُ رَبُّهُ بِالْوَادِ الْمُقَدَّسِ طُوًى» وهو الوادي المطهَّر، واسم ذلك الوادي «طوى» على الصحيح.",
          youthTakeaway:
            "الاستعداد الروحي وصلة القلب بالله في الخلوات يسبقان أي تكليف عظيم في الحياة.",
        },
        {
          id: "naziat-tabari-1",
          bookKey: "tabari",
          book: "تفسير الطبري",
          scholar: "الإمام محمد بن جرير الطبري رحمه الله",
          bookFullTitle: "جامع البيان عن تأويل آي القرآن",
          verseRange: "الآية ١٦",
          excerpt:
            "القول في تأويل قوله تعالى: «إِذْ نَادَاهُ رَبُّهُ بِالْوَادِ الْمُقَدَّسِ طُوًى»؛ يقول جلّ ثناؤه: حين ناداه ربّه بالوادي المبارك المطهَّر، وطوى: اسم ذلك الوادي في أصحّ أقوال أهل التأويل.",
          youthTakeaway:
            "أنس الكليم بنداء ربّه كان هو الزاد الحقيقي الذي ثبّته في رحلة المواجهة الصعبة.",
        },
        {
          id: "naziat-sadi-2",
          bookKey: "sadi",
          book: "تفسير السعدي",
          scholar: "الشيخ عبد الرحمن السعدي رحمه الله",
          bookFullTitle: "تيسير الكريم الرحمن",
          verseRange: "الآيات ١٧ – ١٩",
          excerpt:
            "أمره الله أن يأتيه، ويقول له قولاً ليّناً لعله يتذكّر أو يخشى، فقال: «فَقُلْ هَل لَّكَ إِلَىٰ أَن تَزَكَّىٰ» أي: هل لك خصلة حميدة ومحمدةٌ جميلة يتنافس فيها أولو الألباب، وهو أن تتزكّى وتطهّر نفسك من دنس الكفر والطغيان، «وَأَهْدِيَكَ إِلَىٰ رَبِّكَ فَتَخْشَىٰ» أي: أدلّك عليه وأبيّن لك طرق رضاه فتخشى الله.",
          youthTakeaway:
            "الدعوة الناجحة تُعرَض كفرصة كرامة وتزكية للقلب لا كحرب استعلاء، حتى مع أعتى المعاندين.",
        },
        {
          id: "naziat-qurtubi-3",
          bookKey: "qurtubi",
          book: "تفسير القرطبي",
          scholar: "الإمام شمس الدين القرطبي رحمه الله",
          bookFullTitle: "الجامع لأحكام القرآن",
          verseRange: "الآيات ٢٠ – ٢٢",
          excerpt:
            "«فَأَرَاهُ الْآيَةَ الْكُبْرَىٰ» وهي العصا واليد البيضاء على قول الأكثرين، «فَكَذَّبَ» بنبوة موسى عليه السلام، «وَعَصَىٰ» أمر الله تعالى الذي دعاه إليه، «ثُمَّ أَدْبَرَ يَسْعَىٰ» أي: ولّى معرضاً عن الحق، يسعى في الأرض بالفساد ومضادّة موسى.",
          youthTakeaway:
            "رؤية البراهين لا تكفي وحدها إن كان في النفس كِبرٌ يصدّها عن الاعتراف بالحق.",
        },
        {
          id: "naziat-sadi-5",
          bookKey: "sadi",
          book: "تفسير السعدي",
          scholar: "الشيخ عبد الرحمن السعدي رحمه الله",
          bookFullTitle: "تيسير الكريم الرحمن",
          verseRange: "الآيتان ٢٥ – ٢٦",
          excerpt:
            "«فَأَخَذَهُ اللَّهُ نَكَالَ الْآخِرَةِ وَالْأُولَىٰ» أي: جعل الله عقوبته وإهلاكه نكالاً وموعظةً في الدنيا والآخرة. ثم قال: «إِنَّ فِي ذَٰلِكَ لَعِبْرَةً لِّمَن يَخْشَىٰ»، فإن الذي يخشى الله تعالى هو الذي ينتفع بالآيات والعبر؛ وأما من ترحّلت خشية الله من قلبه فلو جاءته كل آية لم يؤمن بها.",
          youthTakeaway:
            "مفتاح الانتفاع بالقرآن والتاريخ كله كلمة واحدة: قلب حيٌّ يخشى الله.",
        },
      ],
      chapters: [
        {
          id: "naziat-ch-1",
          indexLabel: "المحور الأول",
          title: "لماذا يأتينا حديث موسى في قلب سورة النازعات؟",
          versesRange: "الآيات ١٥ – ١٦",
          estimatedDuration: "٠٢:٤٥",
          focusSummary:
            "تأمل في سياق القصة وسط مشاهد القيامة، ولطيفة النداء الإلهي بالوادي المقدس طوى عند ابن كثير والطبري.",
          turns: [
            {
              id: "n-1-1",
              speaker: "عمر",
              delivery: "دافئ وهادئ في الافتتاح",
              text: "بسم الله الرحمن الرحيم، والحمد لله رب العالمين، والصلاة والسلام على نبينا محمد وعلى آله وصحبه أجمعين. السلام عليكم ورحمة الله وبركاته مستمعينا الكرام، وأهلاً بكم في حلقة جديدة من بودكاست أثر وتدبّر. أرحب بأختي الكريمة سلمى في هذا اللقاء.",
            },
            {
              id: "n-1-2",
              speaker: "سلمى",
              delivery: "متزنة وودودة باحترام",
              text: "وعليكم السلام ورحمة الله وبركاته أخي الفاضل عمر، ومرحباً بكل الإخوة والأخوات الذين يستمعون إلينا. موضوع حلقتنا اليوم قريب جداً من قلوب الشباب؛ لأننا نتوقف فيه مع قصة نبي الله موسى عليه السلام في سورة النازعات، من الآية الخامسة عشرة إلى السادسة والعشرين.",
            },
            {
              id: "n-1-3",
              speaker: "عمر",
              delivery: "متأمل",
              text: "أول ما يلفت النظر في السورة هو موضع القصة. السورة بدأت بمشاهد مهيبة للبعث، ثم انتقل الخطاب فجأة إلى قوله تعالى: هل أتاك حديث موسى، إذ ناداه ربه بالواد المقدس طوى. وكأن القرآن يثبّت قلب النبي ﷺ وقلب كل شاب يواجه صعوبة في طريقه إلى الله.",
            },
            {
              id: "n-1-4",
              speaker: "سلمى",
              delivery: "متفاعلة",
              text: "سبحان الله! قبل أن يأمره الله بالذهاب إلى فرعون، سبق ذلك لحظة قرب واصطفاء. والإمام الطبري رحمه الله يبيّن في جامع البيان أن الوادي المقدس معناه الوادي المبارك المطهّر، وأن طوى هو اسم ذلك الوادي. والحافظ ابن كثير يشير إلى أن النداء كان تهيئةً لقلب موسى؛ لأن من أُكرم بمناجاة ربه، لن ترهبه بعد ذلك قصور فرعون.",
            },
          ],
        },
        {
          id: "naziat-ch-2",
          indexLabel: "المحور الثاني",
          title: "أدب الدعوة واللين: «فَقُلْ هَل لَّكَ إِلَىٰ أَن تَزَكَّىٰ»",
          versesRange: "الآيات ١٧ – ١٩",
          estimatedDuration: "٠٣:١٥",
          focusSummary:
            "منهج الرفق في النصيحة وحسن العرض كما شرحه العلامة السعدي وابن كثير.",
          turns: [
            {
              id: "n-2-1",
              speaker: "سلمى",
              delivery: "نبرة تساؤل شبابي",
              text: "أخي عمر، هذا المحور يلامس واقعنا اليوم كثيراً. في منصات التواصل نرى أحياناً حدّة في النصيحة. لكن انظر إلى التكليف الإلهي لموسى: اذهب إلى فرعون إنه طغى، فقل هل لك إلى أن تزكى، وأهديك إلى ربك فتخشى.",
            },
            {
              id: "n-2-2",
              speaker: "عمر",
              delivery: "معبّر ومستشهد بالتفسير",
              text: "هنا جوهرة بديعة في تفسير العلامة السعدي رحمه الله. يقول إن الله أمره أن يقول لفرعون قولاً ليّناً؛ فجاء العرض بصيغة سؤال لطيف: هل ترغب في خصلة حميدة وشرف عظيم يتنافس فيه العقلاء، وهو أن تطهر نفسك إلى نور الإيمان؟ عرض الإيمان كهدية وكرامة، لا كإذلال.",
            },
            {
              id: "n-2-3",
              speaker: "سلمى",
              delivery: "متأملة",
              text: "كلمة تزكى وحدها مريحة للنفس! ثم قال: وأهديك إلى ربك فتخشى. وفي تفسير ابن كثير يوضّح أن معنى فتخشى أي يصير قلبك خاشعاً خاضعاً لله بعد أن كان قاسياً بعيداً من الخير. وهذا درس لنا عند نصح أصدقائنا: أن نظهر لهم أننا نريد لهم الرفعة والطهر.",
            },
          ],
        },
        {
          id: "naziat-ch-3",
          indexLabel: "المحور الثالث",
          title: "الآية الكبرى وبداية الإعراض المتسارع",
          versesRange: "الآيات ٢٠ – ٢٢",
          estimatedDuration: "٠٢:٣٠",
          focusSummary:
            "لماذا لم ينتفع فرعون بالبرهان القاطع عند القرطبي، وتدرّج الكِبر من التكذيب إلى السعي بالفساد.",
          turns: [
            {
              id: "n-3-1",
              speaker: "سلمى",
              delivery: "جادة ومستفسرة",
              text: "بعد هذا الخطاب الراقي، تأتي الآيات سريعاً: فأراه الآية الكبرى، فكذب وعصى، ثم أدبر يسعى. فرعون رأى المعجزة بعينيه! فلماذا لم يصدّق؟",
            },
            {
              id: "n-3-2",
              speaker: "عمر",
              delivery: "واضح ومحلّل",
              text: "الإمام القرطبي رحمه الله يوضح أن الآية الكبرى هي العصا واليد البيضاء؛ أي أنها برهان حسي قاطع. لكن المشكلة لم تكن في نقص الأدلة، بل في مرض الكِبر داخل القلب! ولذلك تتابع الإيقاع سريعاً: كذّب بالقلب، وعصى بالفعل، ثم ولّى معرضاً يسعى في الأرض بالفساد.",
            },
          ],
        },
        {
          id: "naziat-ch-4",
          indexLabel: "المحور الرابع",
          title: "أوهام الضجيج: «فَحَشَرَ فَنَادَىٰ * فَقَالَ أَنَا رَبُّكُمُ الْأَعْلَىٰ»",
          versesRange: "الآيات ٢٣ – ٢٤",
          estimatedDuration: "٠٢:٣٠",
          focusSummary:
            "وقفة مع استقواء الباطل بالحشود وكيف يحمي الشاب نفسه من فتنة الأنا.",
          turns: [
            {
              id: "n-4-1",
              speaker: "عمر",
              delivery: "متأنٍ وعميق",
              text: "حين أفلس فرعون من الحجة أمام موسى، لجأ إلى الحشد والضجيج: فحشر فنادى، فقال أنا ربكم الأعلى. جمع الناس ليصنع لنفسه هالة زائفة.",
            },
            {
              id: "n-4-2",
              speaker: "سلمى",
              delivery: "تربط بالواقع الشبابي",
              text: "أستشعر هنا تحذيراً لكل شاب وشابة من صور طغيان الأنا اليوم؛ كأن يغتر الإنسان بشهرته أو متابعيه أو يظن رأيه فوق النصح. الصواب لا يُقاس بعدد المصفقين، وأعظم ما يُهلك القلب أن تتضخّم الأنا فيه.",
            },
          ],
        },
        {
          id: "naziat-ch-5",
          indexLabel: "المحور الخامس",
          title: "سر تقديم الآخرة على الأولى، ومن الذي يعتبر حقاً؟",
          versesRange: "الآيات ٢٥ – ٢٦",
          estimatedDuration: "٠٣:٠٠",
          focusSummary:
            "تفسير الطبري والسعدي في نكال الآخرة والأولى، ولماذا كانت الخشية شرط الانتفاع بالعبرة.",
          turns: [
            {
              id: "n-5-1",
              speaker: "سلمى",
              delivery: "متأملة",
              text: "ثم ينسدل الستار بقوله تعالى: فأخذه الله نكال الآخرة والأولى. لماذا قُدّمت كلمة الآخرة على الأولى في هذه الآية؟",
            },
            {
              id: "n-5-2",
              speaker: "عمر",
              delivery: "موضحاً بدقة",
              text: "الإمام الطبري يذكر في تفسيره أن الله عاقبه على كلمتيه: الآخرة وهي قوله أنا ربكم الأعلى، والأولى وهي قوله ما علمت لكم من إله غيري؛ وبينهما أربعون سنة أمهله الله فيها فلم يتب! والشيخ السعدي يختم عند قوله إن في ذلك لعبرة لمن يخشى بأن الخشية هي مفتاح الانتفاع بآيات الله.",
            },
          ],
        },
        {
          id: "naziat-ch-6",
          indexLabel: "الفقرة الختامية التفاعلية",
          title: "سؤال التدبّر للمستمعين: أين تجد نفسك في هذه القصة؟",
          versesRange: "وقفة تفاعلية ختامية",
          estimatedDuration: "٠٢:٠٠",
          focusSummary:
            "سؤال عملي يوجّهه عمر وسلمى للمستمعين لمشاركة آرائهم وتجاربهم في التعليقات.",
          isInteractiveFinale: true,
          turns: [
            {
              id: "n-6-1",
              speaker: "عمر",
              delivery: "مخاطباً المستمعين بود واحترام",
              text: "وقبل أن نختم هذه الحلقة المباركة من بودكاست أثر وتدبّر، نفتح معكم نافذة للمشاركة الصادقة؛ لأن التدبّر الحقيقي يكتمل حين تتحول الآية إلى سلوك وتجربة نعيشها.",
            },
            {
              id: "n-6-2",
              speaker: "سلمى",
              delivery: "تشجيعية ولطيفة",
              text: "سؤالنا التدبري لكم في ختام هذا اللقاء: ما هي الآية أو الموقف الذي استوقف قلبك أكثر في قصة موسى؟ وهل مررت بموقف غيّر فيه اللين وحسن العرض قلب إنسان حولك؟ شاركُونا آراءكم وتجاربكم في التعليقات، وجزاكم الله خيراً على حسن الاستماع. والسلام عليكم ورحمة الله وبركاته.",
            },
          ],
        },
      ],
      closingQuestionTitle:
        "ما الآية التي لامست قلبك في قصة موسى؟ وكيف جرّبت أثر اللين في حياتك؟",
      closingQuestionPrompt:
        "يوجّه عمر وسلمى هذا السؤال لكل مستمع: هل مررت بموقف فتح فيه الرفق وحسن العرض باب القبول مثل «فَقُلْ هَل لَّكَ إِلَىٰ أَن تَزَكَّىٰ»؟ اكتب تجربتك أو خاطرتك هنا.",
      reflectionLessons: [
        "اللين في النصيحة (هَل لَّكَ إِلَىٰ أَن تَزَكَّىٰ)",
        "الخشية مفتاح العبرة (لَعِبْرَةً لِّمَن يَخْشَىٰ)",
        "الزاد الروحي قبل المواجهة (بِالْوَادِ الْمُقَدَّسِ طُوًى)",
        "مجاهدة طغيان الأنا (أَنَا رَبُّكُمُ الْأَعْلَىٰ)",
      ],
      presetTopics: [
        "كيف نطبّق أدب «فَقُلْ هَل لَّكَ إِلَىٰ أَن تَزَكَّىٰ» عند نصح أصدقائنا؟",
        "الفرق بين الخوف الطبيعي والخشية الإيمانية في سورة النازعات",
        "كيف يحمي الشاب قلبه من تضخّم «الأنا» في منصات التواصل؟",
      ],
    },
    en: {
      name: "Surah An-Nazi'at (15–26)",
      episodeLabel: "Musa & Pharaoh",
      title: "Has the Story of Musa Reached You? Youth Reflections on An-Nazi'at",
      subtitle:
        "A calm, easy-to-follow American English podcast between Omar and Salma exploring gentle dawah and humility through authentic classical Tafsir.",
      versesRange: "Surah An-Nazi'at · Verses 15–26",
      durationLabel: "14 min",
      verses: [
        {
          number: 15,
          displayNumber: "15",
          arabicText: "هَلْ أَتَاكَ حَدِيثُ مُوسَىٰ",
          englishTranslation: "Has the story of Moses reached you?",
        },
        {
          number: 16,
          displayNumber: "16",
          arabicText: "إِذْ نَادَاهُ رَبُّهُ بِالْوَادِ الْمُقَدَّسِ طُوًى",
          englishTranslation: "When his Lord called him in the sacred valley of Tuwa,",
        },
        {
          number: 17,
          displayNumber: "17",
          arabicText: "اذْهَبْ إِلَىٰ فِرْعَوْنَ إِنَّهُ طَغَىٰ",
          englishTranslation: "Go to Pharaoh, for indeed he has transgressed all bounds.",
        },
        {
          number: 18,
          displayNumber: "18",
          arabicText: "فَقُلْ هَل لَّكَ إِلَىٰ أَن تَزَكَّىٰ",
          englishTranslation: "And say to him: Would you like to purify yourself,",
        },
        {
          number: 19,
          displayNumber: "19",
          arabicText: "وَأَهْدِيَكَ إِلَىٰ رَبِّكَ فَتَخْشَىٰ",
          englishTranslation: "And let me guide you to your Lord so that you may fear Him?",
        },
        {
          number: 20,
          displayNumber: "20",
          arabicText: "فَأَرَاهُ الْآيَةَ الْكُبْرَىٰ",
          englishTranslation: "So he showed him the greatest sign,",
        },
        {
          number: 21,
          displayNumber: "21",
          arabicText: "فَكَذَّبَ وَعَصَىٰ",
          englishTranslation: "But Pharaoh denied and disobeyed,",
        },
        {
          number: 22,
          displayNumber: "22",
          arabicText: "ثُمَّ أَدْبَرَ يَسْعَىٰ",
          englishTranslation: "Then he turned his back and strove against the truth.",
        },
        {
          number: 23,
          displayNumber: "23",
          arabicText: "فَحَشَرَ فَنَادَىٰ",
          englishTranslation: "He gathered the people and called out,",
        },
        {
          number: 24,
          displayNumber: "24",
          arabicText: "فَقَالَ أَنَا رَبُّكُمُ الْأَعْلَىٰ",
          englishTranslation: "Saying: I am your highest lord!",
        },
        {
          number: 25,
          displayNumber: "25",
          arabicText: "فَأَخَذَهُ اللَّهُ نَكَالَ الْآخِرَةِ وَالْأُولَىٰ",
          englishTranslation: "So Allah seized him as an example in the Hereafter and this life.",
        },
        {
          number: 26,
          displayNumber: "26",
          arabicText: "إِنَّ فِي ذَٰلِكَ لَعِبْرَةً لِّمَن يَخْشَىٰ",
          englishTranslation: "Indeed, in that is a true lesson for anyone who fears Allah.",
        },
      ],
      tafsirs: [
        {
          id: "naziat-en-ibn-kathir-1",
          bookKey: "ibn_kathir",
          book: "Tafsir Ibn Kathir",
          scholar: "Al-Hafiz Ibn Kathir",
          bookFullTitle: "Tafsir al-Qur'an al-'Azim",
          verseRange: "Verses 15–16",
          excerpt:
            "Allah tells His Prophet Muhammad (peace be upon him): 'Has the story of Musa reached you?' meaning, have you heard his news when his Lord called him in the blessed, pure valley named Tuwa.",
          youthTakeaway:
            "Quiet spiritual connection with Allah always comes before big responsibilities in life.",
        },
        {
          id: "naziat-en-sadi-2",
          bookKey: "sadi",
          book: "Tafsir Al-Sa'di",
          scholar: "Shaykh Abdur-Rahman Al-Sa'di",
          bookFullTitle: "Taysir al-Karim al-Rahman",
          verseRange: "Verses 17–19",
          excerpt:
            "Allah commanded Musa to speak gently to Pharaoh: 'Would you like to purify yourself?' meaning, would you like a noble quality—cleansing your heart from arrogance and disbelief into faith, so I may guide you to your Lord and your heart becomes mindful of Him.",
          youthTakeaway:
            "True advice feels like an invitation to honor and peace, never an attack or act of pride.",
        },
        {
          id: "naziat-en-qurtubi-3",
          bookKey: "qurtubi",
          book: "Tafsir Al-Qurtubi",
          scholar: "Imam Al-Qurtubi",
          bookFullTitle: "Al-Jami' li-Ahkam al-Qur'an",
          verseRange: "Verses 20–22",
          excerpt:
            "He showed him the great sign—the staff and the shining white hand—yet Pharaoh rejected the prophethood of Musa, disobeyed Allah's command, and turned away working hard to spread corruption and oppose the truth.",
          youthTakeaway:
            "Seeing clear proof is not enough if pride locks the heart from accepting truth.",
        },
        {
          id: "naziat-en-tabari-4",
          bookKey: "tabari",
          book: "Tafsir Al-Tabari",
          scholar: "Imam Ibn Jarir Al-Tabari",
          bookFullTitle: "Jami' al-Bayan",
          verseRange: "Verses 23–25",
          excerpt:
            "Allah punished Pharaoh for his two arrogant claims: the later statement 'I am your highest lord' and the earlier statement 'I know no other god for you besides me.' Allah drowned him and made him a lasting warning in this world and the next.",
          youthTakeaway:
            "Loud crowds and applause never turn falsehood into truth.",
        },
      ],
      chapters: [
        {
          id: "naziat-en-ch-1",
          indexLabel: "Chapter 01",
          title: "Why Does the Story of Musa Appear Here?",
          versesRange: "Verses 15–16",
          estimatedDuration: "02:40",
          focusSummary:
            "Understanding why Allah comforts the Prophet and young believers with Musa's call in the sacred valley of Tuwa.",
          turns: [
            {
              id: "ne-1-1",
              speaker: "عمر",
              delivery: "warm, unhurried, clear",
              text: "As-salamu alaykum wa rahmatullahi wa barakatuh, dear listeners. Welcome back to Athar and Tadabbur. Today, I am joined by our respected sister, Salma.",
            },
            {
              id: "ne-1-2",
              speaker: "سلمى",
              delivery: "calm, clear, friendly with dignity",
              text: "Wa alaykum as-salam wa rahmatullahi wa barakatuh, brother Omar. It is an honor to be here. Today, we are reflecting on a moving story for young Muslims: the story of Prophet Musa, peace be upon him, in Surah An-Nazi'at, verses fifteen to twenty-six.",
            },
            {
              id: "ne-1-3",
              speaker: "عمر",
              delivery: "thoughtful and steady",
              text: "Notice where this story appears. The Surah opens with powerful scenes of the Day of Judgment. Then suddenly Allah asks: Has the story of Musa reached you, when his Lord called him in the sacred valley of Tuwa? It comforts every believer facing tough challenges.",
            },
            {
              id: "ne-1-4",
              speaker: "سلمى",
              delivery: "clear and reflective",
              text: "Yes! Imam Al-Tabari explains that the sacred valley means a blessed and pure place, and Tuwa is its name. And Ibn Kathir notes that this quiet meeting with Allah prepared Musa's heart. Once you feel close to Allah, no powerful ruler can scare you.",
            },
          ],
        },
        {
          id: "naziat-en-ch-2",
          indexLabel: "Chapter 02",
          title: "Gentle Words in Hard Times: 'Would You Like to Purify Yourself?'",
          versesRange: "Verses 17–19",
          estimatedDuration: "03:00",
          focusSummary:
            "Learning the prophetic method of gentle advice from Tafsir Al-Sa'di and Ibn Kathir.",
          turns: [
            {
              id: "ne-2-1",
              speaker: "سلمى",
              delivery: "calm question",
              text: "Brother Omar, this part feels very real for young people today. Online, people often argue harshly. Look at what Allah told Musa: Go to Pharaoh, for he has transgressed. And say to him, would you like to purify yourself?",
            },
            {
              id: "ne-2-2",
              speaker: "عمر",
              delivery: "steady and clear",
              text: "Shaykh Al-Sa'di shares a beautiful point here. He says Allah told Musa to speak softly. Instead of attacking Pharaoh, Musa offered faith as an honor—asking gently, would you like a pure heart and peace with your Lord? And Ibn Kathir adds that fearing Allah softens a hard heart.",
            },
            {
              id: "ne-2-3",
              speaker: "سلمى",
              delivery: "gentle takeaway",
              text: "That is a big lesson for us. When we advise a friend, do we sound proud, or do we genuinely wish goodness for them? Kindness opens closed hearts.",
            },
          ],
        },
        {
          id: "naziat-en-ch-3",
          indexLabel: "Chapter 03",
          title: "The Great Sign and How Pride Blocks the Heart",
          versesRange: "Verses 20–22",
          estimatedDuration: "02:20",
          focusSummary:
            "Why seeing a miracle was not enough for Pharaoh, based on Tafsir Al-Qurtubi.",
          turns: [
            {
              id: "ne-3-1",
              speaker: "سلمى",
              delivery: "thoughtful",
              text: "Next, the Quran tells us: So Musa showed him the great sign. Yet Pharaoh denied, disobeyed, and turned his back. Why did he reject a clear miracle?",
            },
            {
              id: "ne-3-2",
              speaker: "عمر",
              delivery: "clear explanation",
              text: "Imam Al-Qurtubi explains that the great sign was the staff turning into a snake and the shining hand. The problem was not missing proof. The problem was pride inside Pharaoh's heart. When pride rules, a person runs away from the truth.",
            },
          ],
        },
        {
          id: "naziat-en-ch-4",
          indexLabel: "Chapter 04",
          title: "The Illusion of Crowds and the Trap of Ego",
          versesRange: "Verses 23–24",
          estimatedDuration: "02:20",
          focusSummary:
            "Protecting the youth heart from seeking applause and letting the ego grow.",
          turns: [
            {
              id: "ne-4-1",
              speaker: "عمر",
              delivery: "calm",
              text: "When Pharaoh lost the argument, he gathered a big crowd and shouted: I am your highest lord! He tried to use noise and numbers to hide his weakness.",
            },
            {
              id: "ne-4-2",
              speaker: "سلمى",
              delivery: "relatable",
              text: "Today, young people can also fall into a smaller trap of ego—like caring too much about followers, likes, or never admitting a mistake. True worth comes from humility before Allah, not from a noisy crowd.",
            },
          ],
        },
        {
          id: "naziat-en-ch-5",
          indexLabel: "Chapter 05",
          title: "A Lasting Warning and Who Truly Learns",
          versesRange: "Verses 25–26",
          estimatedDuration: "02:30",
          focusSummary:
            "Understanding Allah's patience and why mindful fear of Allah unlocks every Quranic lesson.",
          turns: [
            {
              id: "ne-5-1",
              speaker: "سلمى",
              delivery: "reflective",
              text: "Then the story closes with two powerful verses: Allah seized him as a warning in the Hereafter and this life. Surely in that is a lesson for anyone who fears Allah.",
            },
            {
              id: "ne-5-2",
              speaker: "عمر",
              delivery: "clear and grounded",
              text: "Imam Al-Tabari mentions that Allah gave Pharaoh forty years between his first arrogant claim and his final one, waiting for him to repent. And Shaykh Al-Sa'di concludes that only a heart that respects and fears Allah truly benefits from Quranic lessons.",
            },
          ],
        },
        {
          id: "naziat-en-ch-6",
          indexLabel: "Interactive Finale",
          title: "Listener Question: Which Moment Touched Your Heart?",
          versesRange: "Closing Reflection",
          estimatedDuration: "01:45",
          focusSummary:
            "Omar and Salma invite listeners to share their real-life experiences in the comments.",
          isInteractiveFinale: true,
          turns: [
            {
              id: "ne-6-1",
              speaker: "عمر",
              delivery: "warm invitation",
              text: "Before we close today's episode of Athar and Tadabbur, we want to hear from you. Reflection becomes real when we connect it to our daily lives.",
            },
            {
              id: "ne-6-2",
              speaker: "سلمى",
              delivery: "kind and encouraging",
              text: "Here is our question for you: Which verse from the story of Prophet Musa stayed in your heart today? And have you ever seen gentle words soften someone's heart? Share your story in the comments below. May Allah bless you all. As-salamu alaykum wa rahmatullahi wa barakatuh.",
            },
          ],
        },
      ],
      closingQuestionTitle:
        "Which verse stayed in your heart, and when did gentle advice make a difference for you?",
      closingQuestionPrompt:
        "Omar and Salma invite you to share a short reflection or personal experience where kindness opened a heart or reminded you of humility before Allah.",
      reflectionLessons: [
        "Gentle Dawah (Would you like to purify yourself?)",
        "Mindful Awe of Allah (A lesson for those who fear Him)",
        "Quiet Connection Before Hardship (Valley of Tuwa)",
        "Guarding Against Ego & Pride",
      ],
      presetTopics: [
        "How can young Muslims practice gentle advice on social media?",
        "Why did Allah prepare Musa quietly in Tuwa before meeting Pharaoh?",
        "How to protect our hearts from ego when seeking success?",
      ],
    },
  },
  {
    id: "taha",
    coverImage: STUDIO_MEDIA.heroSinai,
    ar: {
      name: "سورة طه (٩ – ١٦)",
      episodeLabel: "مناجاة الوادي المقدس",
      title: "فاخلع نعليك: وقفة مع مناجاة موسى في مطلع سورة طه",
      subtitle:
        "حوار شبابي بين عمر وسلمى يتدبر لحظة الاصطفاء الأولى وإقامة الصلاة لذكر الله، بمصادر التفسير المعتمدة.",
      versesRange: "سورة طه · الآيات ٩ – ١٦",
      durationLabel: "١١ دقيقة",
      verses: [
        { number: 9, displayNumber: "٩", arabicText: "وَهَلْ أَتَاكَ حَدِيثُ مُوسَىٰ" },
        {
          number: 10,
          displayNumber: "١٠",
          arabicText:
            "إِذْ رَأَىٰ نَارًا فَقَالَ لِأَهْلِهِ امْكُثُوا إِنِّي آنَسْتُ نَارًا لَّعَلِّي آتِيكُم مِّنْهَا بِقَبَسٍ أَوْ أَجِدُ عَلَى النَّارِ هُدًى",
        },
        { number: 11, displayNumber: "١١", arabicText: "فَلَمَّا أَتَاهَا نُودِيَ يَا مُوسَىٰ" },
        {
          number: 12,
          displayNumber: "١٢",
          arabicText: "إِنِّي أَنَا رَبُّكَ فَاخْلَعْ نَعْلَيْكَ ۖ إِنَّكَ بِالْوَادِ الْمُقَدَّسِ طُوًى",
        },
        { number: 13, displayNumber: "١٣", arabicText: "وَأَنَا اخْتَرْتُكَ فَاسْتَمِعْ لِمَا يُوحَىٰ" },
        {
          number: 14,
          displayNumber: "١٤",
          arabicText: "إِنَّنِي أَنَا اللَّهُ لَا إِلَٰهَ إِلَّا أَنَا فَاعْبُدْنِي وَأَقِمِ الصَّلَاةَ لِذِكْرِي",
        },
        {
          number: 15,
          displayNumber: "١٥",
          arabicText: "إِنَّ السَّاعَةَ آتِيَةٌ أَكَادُ أُخْفِيهَا لِتُجْزَىٰ كُلُّ نَفْسٍ بِمَا تَسْعَىٰ",
        },
        {
          number: 16,
          displayNumber: "١٦",
          arabicText: "فَلَا يَصُدَّنَّكَ عَنْهَا مَن لَّا يُؤْمِنُ بِهَا وَاتَّبَعَ هَوَاهُ فَتَرْدَىٰ",
        },
      ],
      tafsirs: [
        {
          id: "taha-ibn-kathir-1",
          bookKey: "ibn_kathir",
          book: "تفسير ابن كثير",
          scholar: "الحافظ ابن كثير رحمه الله",
          bookFullTitle: "تفسير القرآن العظيم",
          verseRange: "الآيات ١٠ – ١٢",
          excerpt:
            "لما توجّه موسى بأهله في ليلة مظلمة باردة رأى ناراً، فقال لأهله امكثوا لعلي آتيكم منها بشعلة أو أجد عندها من يدلنا على الطريق، فلما أتاها نُودي يا موسى إني أنا ربك فاخلع نعليك تعظيماً للبقعة المباركة بالوادي المقدس طوى.",
          youthTakeaway:
            "قد تخرج في طلب حاجة دنيوية ميسورة فيفتح الله لك من أبواب الهداية والاصطفاء ما لم يخطر ببالك.",
        },
        {
          id: "taha-sadi-2",
          bookKey: "sadi",
          book: "تفسير السعدي",
          scholar: "الشيخ عبد الرحمن السعدي رحمه الله",
          bookFullTitle: "تيسير الكريم الرحمن",
          verseRange: "الآية ١٤",
          excerpt:
            "«وَأَقِمِ الصَّلَاةَ لِذِكْرِي» أي: أقم الصلاة لأجل ذكري إياكم وذكركم لي، فإن الصلاة عماد الدين، وبها يصفو القلب ويثبت العبد عند الشدائد.",
          youthTakeaway:
            "الصلاة ليست مجرد واجب يُسقط عنك، بل هي المحطة اليومية التي تجدّد بها ذكر الله في قلبك.",
        },
      ],
      chapters: [
        {
          id: "taha-ch-1",
          indexLabel: "المحور الأول",
          title: "خرج يطلب دفء النار فرجع بالنبوة",
          versesRange: "الآيات ٩ – ١٢",
          estimatedDuration: "٠٢:٥٠",
          focusSummary:
            "تأمل في سعي موسى لخدمة أهله وكيف تحولت اللحظة إلى نداء رباني بالوادي المقدس.",
          turns: [
            {
              id: "t-1-1",
              speaker: "عمر",
              delivery: "دافئ وهادئ",
              text: "السلام عليكم ورحمة الله وبركاته مستمعينا الكرام، نلتقي بكم اليوم في سورة طه مع مطلع قصة نبي الله موسى عليه السلام. أرحب بأختي الكريمة سلمى.",
            },
            {
              id: "t-1-2",
              speaker: "سلمى",
              delivery: "هادئة ومقبلة",
              text: "وعليكم السلام ورحمة الله وبركاته أخي عمر. المشهد في الآية العاشرة مؤثر جداً: موسى في ليلة باردة يبحث لأهله عن قبس نار أو دليل طريق، فإذا به يسمع النداء: إني أنا ربك فاخلع نعليك إنك بالواد المقدس طوى.",
            },
            {
              id: "t-1-3",
              speaker: "عمر",
              delivery: "متأمل",
              text: "والحافظ ابن كثير يبيّن أنه لما سعى في خدمة أهله وبحث عن الهداية في الطريق، أكرمه الله بأعظم هداية. وهذا يعلّم الشاب أن إخلاصك في مسؤولياتك الصغيرة قد يكون سبباً في فتح رباني كبير.",
            },
          ],
        },
        {
          id: "taha-ch-2",
          indexLabel: "المحور الثاني",
          title: "«وَأَقِمِ الصَّلَاةَ لِذِكْرِي» — زاد الطريق",
          versesRange: "الآيات ١٣ – ١٤",
          estimatedDuration: "٠٢:٤٥",
          focusSummary:
            "تفسير السعدي في معنى إقامة الصلاة لذكر الله وأثرها في ثبات الشباب.",
          turns: [
            {
              id: "t-2-1",
              speaker: "سلمى",
              delivery: "مؤثرة",
              text: "أخي عمر، بعد النداء مباشرة جاءت أول وصية عملية لموسى: فاعبدني وأقم الصلاة لذكري. لم يقل له استعد للحرب أو للجدال، بل أمره بالصلاة!",
            },
            {
              id: "t-2-2",
              speaker: "عمر",
              delivery: "واضح",
              text: "والشيخ السعدي يوضح أن إقامة الصلاة لذكر الله هي التي تحفظ القلب حياً. فالشاب في زحام الدراسة والعمل يحتاج إلى صلاة حاضرة تعيده إلى الله كل يوم.",
            },
          ],
        },
        {
          id: "taha-ch-3",
          indexLabel: "المحور الثالث",
          title: "لا يصرفنّك أهل الغفلة عن هدفك",
          versesRange: "الآيات ١٥ – ١٦",
          estimatedDuration: "٠٢:٣٠",
          focusSummary:
            "تحذير القرآن من الانجرار خلف من يتبع هواه ويغفل عن الآخرة.",
          turns: [
            {
              id: "t-3-1",
              speaker: "عمر",
              delivery: "رصين",
              text: "وفي الآية السادسة عشرة تحذير صريح: فلا يصدّنك عنها من لا يؤمن بها واتبع هواه فتردى. أي لا تجعل أهل الغفلة يثبطون عزيمتك عن الاستقامة.",
            },
            {
              id: "t-3-2",
              speaker: "سلمى",
              delivery: "تشجيعية",
              text: "رسالة واضحة لكل شاب: اختر صحبة تعينك على التذكير بالآخرة، ولا تتبع هوى يردي القلب في الحيرة.",
            },
          ],
        },
        {
          id: "taha-ch-4",
          indexLabel: "الفقرة الختامية التفاعلية",
          title: "سؤال التدبّر للمستمعين: كيف تحفظ حضور قلبك في الصلاة؟",
          versesRange: "وقفة تفاعلية ختامية",
          estimatedDuration: "٠١:٥٠",
          focusSummary:
            "دعوة للمستمعين لمشاركة تجربتهم في الخشوع وإقامة الصلاة لذكر الله.",
          isInteractiveFinale: true,
          turns: [
            {
              id: "t-4-1",
              speaker: "سلمى",
              delivery: "لطيفة ومشجعة",
              text: "في ختام حلقتنا عن مطلع سورة طه، نسألكم أيها المستمعون: ما الشيء العملي الذي ساعدك على جعل صلاتك لحظة راحة وذكر لله وسط زحام يومك؟ شاركونا تجاربكم في التعليقات. والسلام عليكم ورحمة الله وبركاته.",
            },
          ],
        },
      ],
      closingQuestionTitle:
        "ما العادة العملية التي ساعدتك على إقامة الصلاة بخشوع وذكر؟",
      closingQuestionPrompt:
        "شاركنا في التعليقات تجربة شخصية أو خطوة بسيطة قربت قلبك من «وَأَقِمِ الصَّلَاةَ لِذِكْرِي».",
      reflectionLessons: [
        "إقامة الصلاة لذكر الله (وَأَقِمِ الصَّلَاةَ لِذِكْرِي)",
        "الاصطفاء بعد الصبر على المسؤولية (بِالْوَادِ الْمُقَدَّسِ طُوًى)",
        "الاستماع الواعي للوحي (فَاسْتَمِعْ لِمَا يُوحَىٰ)",
        "تجنب اتباع الهوى والغفلة (فَلَا يَصُدَّنَّكَ عَنْهَا)",
      ],
      presetTopics: [
        "كيف نحافظ على الخشوع في الصلاة رغم انشغال الشباب؟",
        "ماذا نتعلم من خروج موسى لخدمة أهله قبل تكليفه بالنبوة؟",
      ],
    },
    en: {
      name: "Surah Taha (9–16)",
      episodeLabel: "Call at Tuwa",
      title: "Take Off Your Shoes: Musa's First Call in Surah Taha",
      subtitle:
        "An Easy American English conversation between Omar and Salma about sincerity, prayer, and staying focused on the Hereafter.",
      versesRange: "Surah Taha · Verses 9–16",
      durationLabel: "10 min",
      verses: [
        {
          number: 9,
          displayNumber: "9",
          arabicText: "وَهَلْ أَتَاكَ حَدِيثُ مُوسَىٰ",
          englishTranslation: "And has the story of Moses reached you?",
        },
        {
          number: 10,
          displayNumber: "10",
          arabicText:
            "إِذْ رَأَىٰ نَارًا فَقَالَ لِأَهْلِهِ امْكُثُوا إِنِّي آنَسْتُ نَارًا لَّعَلِّي آتِيكُم مِّنْهَا بِقَبَسٍ أَوْ أَجِدُ عَلَى النَّارِ هُدًى",
          englishTranslation:
            "When he saw a fire and said to his family: Stay here, I see a fire; perhaps I can bring you a torch or find guidance there.",
        },
        {
          number: 11,
          displayNumber: "11",
          arabicText: "فَلَمَّا أَتَاهَا نُودِيَ يَا مُوسَىٰ",
          englishTranslation: "When he came to it, he was called: O Moses,",
        },
        {
          number: 12,
          displayNumber: "12",
          arabicText: "إِنِّي أَنَا رَبُّكَ فَاخْلَعْ نَعْلَيْكَ ۖ إِنَّكَ بِالْوَادِ الْمُقَدَّسِ طُوًى",
          englishTranslation: "Indeed, I am your Lord, so take off your shoes. You are in the sacred valley of Tuwa.",
        },
        {
          number: 13,
          displayNumber: "13",
          arabicText: "وَأَنَا اخْتَرْتُكَ فَاسْتَمِعْ لِمَا يُوحَىٰ",
          englishTranslation: "And I have chosen you, so listen carefully to what is revealed.",
        },
        {
          number: 14,
          displayNumber: "14",
          arabicText: "إِنَّنِي أَنَا اللَّهُ لَا إِلَٰهَ إِلَّا أَنَا فَاعْبُدْنِي وَأَقِمِ الصَّلَاةَ لِذِكْرِي",
          englishTranslation:
            "Indeed, I am Allah. There is no deity except Me, so worship Me and establish prayer for My remembrance.",
        },
        {
          number: 15,
          displayNumber: "15",
          arabicText: "إِنَّ السَّاعَةَ آتِيَةٌ أَكَادُ أُخْفِيهَا لِتُجْزَىٰ كُلُّ نَفْسٍ بِمَا تَسْعَىٰ",
          englishTranslation:
            "Indeed, the Hour is coming—I almost keep it hidden—so that every soul may be rewarded for what it strives for.",
        },
        {
          number: 16,
          displayNumber: "16",
          arabicText: "فَلَا يَصُدَّنَّكَ عَنْهَا مَن لَّا يُؤْمِنُ بِهَا وَاتَّبَعَ هَوَاهُ فَتَرْدَىٰ",
          englishTranslation:
            "So do not let those who disbelieve in it and follow their desires turn you away from it, lest you perish.",
        },
      ],
      tafsirs: [
        {
          id: "taha-en-ibn-kathir",
          bookKey: "ibn_kathir",
          book: "Tafsir Ibn Kathir",
          scholar: "Al-Hafiz Ibn Kathir",
          bookFullTitle: "Tafsir al-Qur'an al-'Azim",
          verseRange: "Verses 10–12",
          excerpt:
            "While Musa was traveling with his family on a dark, cold night, he saw a fire in the distance and went to bring warmth or directions. Instead, Allah called him out of honor in the sacred valley of Tuwa.",
          youthTakeaway:
            "Serving your family sincerely can open doors of guidance you never imagined.",
        },
        {
          id: "taha-en-sadi",
          bookKey: "sadi",
          book: "Tafsir Al-Sa'di",
          scholar: "Shaykh Abdur-Rahman Al-Sa'di",
          bookFullTitle: "Taysir al-Karim al-Rahman",
          verseRange: "Verse 14",
          excerpt:
            "'Establish prayer for My remembrance' means keep up regular prayer so your heart remembers Me. Prayer is the pillar of faith that keeps the heart steady during hardship.",
          youthTakeaway:
            "Prayer is not just a task to finish; it is how a busy believer stays connected to Allah.",
        },
      ],
      chapters: [
        {
          id: "taha-en-ch-1",
          indexLabel: "Chapter 01",
          title: "Looking for Warmth, Finding Guidance",
          versesRange: "Verses 9–12",
          estimatedDuration: "02:30",
          focusSummary:
            "How Musa's care for his family led to his honored calling in the sacred valley.",
          turns: [
            {
              id: "te-1-1",
              speaker: "عمر",
              delivery: "calm and warm",
              text: "As-salamu alaykum wa rahmatullahi wa barakatuh. Welcome to this episode on Surah Taha, verses nine to sixteen. Sister Salma, thank you for joining me today.",
            },
            {
              id: "te-1-2",
              speaker: "سلمى",
              delivery: "clear and gentle",
              text: "Wa alaykum as-salam, brother Omar. On a cold night, Musa was simply trying to bring fire and directions for his family. Then Allah called him in the sacred valley of Tuwa. Ibn Kathir reminds us how Allah honors people while they are caring for others.",
            },
          ],
        },
        {
          id: "taha-en-ch-2",
          indexLabel: "Chapter 02",
          title: "Establish Prayer for My Remembrance",
          versesRange: "Verses 13–14",
          estimatedDuration: "02:30",
          focusSummary:
            "Why Allah gave prayer as the very first command to Musa in Tafsir Al-Sa'di.",
          turns: [
            {
              id: "te-2-1",
              speaker: "سلمى",
              delivery: "thoughtful",
              text: "Right after choosing Musa, Allah did not give him a political speech. Allah said: Worship Me and establish prayer for My remembrance.",
            },
            {
              id: "te-2-2",
              speaker: "عمر",
              delivery: "clear",
              text: "Shaykh Al-Sa'di explains that prayer keeps our hearts alive and calm. For young people busy with work or school, five daily prayers bring peace and clear direction.",
            },
          ],
        },
        {
          id: "taha-en-ch-3",
          indexLabel: "Chapter 03",
          title: "Do Not Let Distractions Turn You Away",
          versesRange: "Verses 15–16",
          estimatedDuration: "02:10",
          focusSummary:
            "Staying steady when people around you follow distractions instead of faith.",
          turns: [
            {
              id: "te-3-1",
              speaker: "عمر",
              delivery: "steady",
              text: "In verse sixteen, Allah warns Musa: Do not let anyone who follows desires pull you away from preparing for the Hour. Surround yourself with friends who remind you of goodness.",
            },
          ],
        },
        {
          id: "taha-en-ch-4",
          indexLabel: "Interactive Finale",
          title: "Listener Question: How Do You Keep Focus in Prayer?",
          versesRange: "Closing Reflection",
          estimatedDuration: "01:40",
          focusSummary:
            "Omar and Salma invite listeners to share one habit that helped their daily prayer.",
          isInteractiveFinale: true,
          turns: [
            {
              id: "te-4-1",
              speaker: "سلمى",
              delivery: "warm invitation",
              text: "As we finish today's episode, we ask you: What simple habit helps you feel present and calm in your daily prayer? Share your experience in the comments below. As-salamu alaykum wa rahmatullahi wa barakatuh.",
            },
          ],
        },
      ],
      closingQuestionTitle:
        "What simple habit helped you feel more focused and calm during prayer?",
      closingQuestionPrompt:
        "Share one practical step or personal story in the comments that helped you live by 'Establish prayer for My remembrance'.",
      reflectionLessons: [
        "Establish Prayer for Allah's Remembrance",
        "Allah Honors Sincere Care for Family",
        "Listening Carefully to Revelation",
        "Avoiding Careless Distractions",
      ],
      presetTopics: [
        "How can busy students keep focus in daily prayers?",
        "What do we learn from Musa caring for his family on a cold night?",
      ],
    },
  },
  {
    id: "nas",
    coverImage: STUDIO_MEDIA.studioMicBook,
    ar: {
      name: "سورة الناس (١ – ٦)",
      episodeLabel: "التحصين من الوسواس",
      title: "ربّ الناس وملِكهم وإلههم: تدبّر شبابي في سورة الناس",
      subtitle:
        "حوار شبابي ملتزم بين عمر وسلمى يتأمل كيف يواجه الشاب خواطر القلق والوسواس بذكر الله والاستعاذة، استناداً إلى أمهات كتب التفسير المعتمدة.",
      versesRange: "سورة الناس · الآيات ١ – ٦",
      durationLabel: "١٠ دقائق",
      verses: [
        { number: 1, displayNumber: "١", arabicText: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ" },
        { number: 2, displayNumber: "٢", arabicText: "مَلِكِ النَّاسِ" },
        { number: 3, displayNumber: "٣", arabicText: "إِلَٰهِ النَّاسِ" },
        { number: 4, displayNumber: "٤", arabicText: "مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ" },
        { number: 5, displayNumber: "٥", arabicText: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ" },
        { number: 6, displayNumber: "٦", arabicText: "مِنَ الْجِنَّةِ وَالنَّاسِ" },
      ],
      tafsirs: [
        {
          id: "nas-ibn-kathir-1",
          bookKey: "ibn_kathir",
          book: "تفسير ابن كثير",
          scholar: "الحافظ ابن كثير رحمه الله",
          bookFullTitle: "تفسير القرآن العظيم",
          verseRange: "الآيات ١ – ٣",
          excerpt:
            "هذه ثلاث صفات من صفات الرب عز وجل: الربوبية والمُلك والألوهية؛ فهو رب كل شيء ومليكه وإلهه، فجميع الأشياء مخلوقة له مملوكة عبيد له، فأمر المستعيذ أن يتعوذ بالمتصف بهذه الصفات من شر الوسواس الخناس.",
          youthTakeaway:
            "استحضار ربوبية الله وملكه وألوهيته يملأ قلب الشاب طمأنينةً قبل مواجهة أي وسوسة أو خوف.",
        },
        {
          id: "nas-tabari-2",
          bookKey: "tabari",
          book: "تفسير الطبري",
          scholar: "الإمام محمد بن جرير الطبري رحمه الله",
          bookFullTitle: "جامع البيان عن تأويل آي القرآن",
          verseRange: "الآية ٤",
          excerpt:
            "القول في تأويل قوله تعالى: «مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ»؛ يعني: من شر الشيطان الذي يوسوس في صدور الناس، وهو الخنّاس الذي إذا ذُكر الله خنس وانقبض وتأخر عن القلب.",
          youthTakeaway:
            "الوسواس ضعيف أمام ذكر الله؛ فمجرد أن يلهج لسانك وقلبك بالذكر يتراجع فوراً.",
        },
        {
          id: "nas-sadi-3",
          bookKey: "sadi",
          book: "تفسير السعدي",
          scholar: "الشيخ عبد الرحمن السعدي رحمه الله",
          bookFullTitle: "تيسير الكريم الرحمن",
          verseRange: "الآيات ٤ – ٦",
          excerpt:
            "أي: أعتصم وأتحصن برب الناس ومالكهم وإلههم من شر الشيطان الذي يوسوس في صدور الناس، فيحسّن لهم الشرّ ويثبّطهم عن الخير، وهو خنّاس يخنس عند ذكر الله، وذلك يشمل شياطين الجن وشياطين الإنس الذين يوسوسون للناس بالقول والإغواء.",
          youthTakeaway:
            "الحماية لا تقتصر على وسوسة الخواطر الخفية، بل تشمل أيضاً رفقاء السوء ومؤثرات الإغواء من البشر.",
        },
        {
          id: "nas-qurtubi-4",
          bookKey: "qurtubi",
          book: "تفسير القرطبي",
          scholar: "الإمام شمس الدين القرطبي رحمه الله",
          bookFullTitle: "الجامع لأحكام القرآن",
          verseRange: "الآيتان ٥ – ٦",
          excerpt:
            "«الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ * مِنَ الْجِنَّةِ وَالنَّاسِ»؛ أي: يدعو إلى المعاصي ويلقي الخواطر الرديئة في الصدور، ويكون ذلك من وسوسة الجن الخفية ومن وسوسة شياطين الإنس بالزخرفة والإغراء.",
          youthTakeaway:
            "وعي الشاب بمصدر الفكرة يحميه؛ فلا يسلّم قلبه لكل خاطرة أو نصيحة مضللة.",
        },
      ],
      chapters: [
        {
          id: "nas-ch-1",
          indexLabel: "المحور الأول",
          title: "ثلاث صفات عظمى قبل استعاذة واحدة",
          versesRange: "الآيات ١ – ٣",
          estimatedDuration: "٠٢:٣٠",
          focusSummary:
            "لطيفة تقديم الربوبية والمُلك والألوهية في مفتتح السورة كما بيّنها الحافظ ابن كثير.",
          turns: [
            {
              id: "nas-1-1",
              speaker: "عمر",
              delivery: "دافئ وهادئ في الافتتاح",
              text: "بسم الله الرحمن الرحيم، والحمد لله رب العالمين، والصلاة والسلام على رسول الله ﷺ. السلام عليكم ورحمة الله وبركاته مستمعينا الكرام، وأهلاً بكم في لقاء جديد من بودكاست أثر وتدبّر مع أختي الفاضلة سلمى.",
            },
            {
              id: "nas-1-2",
              speaker: "سلمى",
              delivery: "متزنة وودودة باحترام",
              text: "وعليكم السلام ورحمة الله وبركاته أخي الكريم عمر، ومرحباً بكل المستمعين. نقف اليوم مع سورة نحفظها منذ الطفولة، لكننا نحتاج إلى تدبّرها بوعي الشباب؛ وهي سورة الناس، خاتمة المصحف الشريف.",
            },
            {
              id: "nas-1-3",
              speaker: "عمر",
              delivery: "متأمل",
              text: "أول ما يشد الانتباه في السورة أن المستعاذ منه واحد وهو شر الوسواس، لكن المستعاذ به ذُكر بثلاث صفات جليلة: قل أعوذ برب الناس، ملك الناس، إله الناس! الحافظ ابن كثير يوضح أن الله جمع بين الربوبية التي تعني الرعاية والتربية، والمُلك الذي يعني السلطان والقوة، والألوهية التي تعني استحقاق العبادة والمحبة؛ ليطمئن قلب العبد أنه يلوذ بأعظم ركن.",
            },
          ],
        },
        {
          id: "nas-ch-2",
          indexLabel: "المحور الثاني",
          title: "معنى «الْوَسْوَاسِ الْخَنَّاسِ» وكيف ينهزم بذكر الله",
          versesRange: "الآية ٤",
          estimatedDuration: "٠٢:٤٠",
          focusSummary:
            "تفسير الطبري والسعدي في صفة الخنّاس ولماذا لا يصمد الوسواس أمام قلب ذاكر.",
          turns: [
            {
              id: "nas-2-1",
              speaker: "سلمى",
              delivery: "تساؤل قريب من الشباب",
              text: "أخي عمر، كثير من الشباب يعانون اليوم من خواطر القلق، أو التسويف في الطاعة، أو الشكوك التي تخطر على البال. ما الذي يفتح أمامنا باب الأمل في قوله تعالى: من شر الوسواس الخناس؟",
            },
            {
              id: "nas-2-2",
              speaker: "عمر",
              delivery: "واضح ومطمئن",
              text: "كلمة الخناس وحدها بشارة عظيمة! الإمام الطبري يبيّن في تفسيره أن الخناس هو الذي يخنس وينقبض ويتراجع إذا ذُكر الله. يعني أن الوسواس لا يملك عليك سلطاناً قاهراً؛ كلما أحييت قلبك بذكر الله وتلاوة القرآن انكمش وتأخر.",
            },
            {
              id: "nas-2-3",
              speaker: "سلمى",
              delivery: "عملية ومشجعة",
              text: "والشيخ السعدي يضيف نقطة رائعة؛ وهو أن الوسواس يحسّن للإنسان الشرّ ويثبّطه عن الخير. لذلك حين يشعر الشاب بثقل عن الصلاة أو بإحباط مفاجئ، عليه ألا يسترسل مع الخاطرة، بل يقطعها فوراً بالاستعاذة والذكر.",
            },
          ],
        },
        {
          id: "nas-ch-3",
          indexLabel: "المحور الثالث",
          title: "وسوسة الجنة والناس في عالمنا المعاصر",
          versesRange: "الآيتان ٥ – ٦",
          estimatedDuration: "٠٢:٤٠",
          focusSummary:
            "كيف نميّز بين وساوس الجن وإغراءات شياطين الإنس عند القرطبي والسعدي.",
          turns: [
            {
              id: "nas-3-1",
              speaker: "سلمى",
              delivery: "متأملة في الواقع",
              text: "وتختتم السورة بتحديد ميدان المعركة: الذي يوسوس في صدور الناس، من الجنة والناس. لماذا ذكرت الآية الناس إلى جانب الجنة؟",
            },
            {
              id: "nas-3-2",
              speaker: "عمر",
              delivery: "تحليلي هادئ",
              text: "الإمام القرطبي والعلامة السعدي يبينان أن الوسوسة نوعان: وسوسة خفية يلقيها شيطان الجن في الصدر، ووسوسة ظاهرة يمارسها شياطين الإنس بتزيين المعصية أو تطبيع الغفلة عبر الكلام المغري أو الصحبة غير الصالحة. وفي عصرنا قد تأتي وسوسة الإنس عبر محتوى مضلل يزرع اليأس أو يهوّن الحرام.",
            },
          ],
        },
        {
          id: "nas-ch-4",
          indexLabel: "الفقرة الختامية التفاعلية",
          title: "سؤال التدبّر للمستمعين: كيف تقطع طريق الوسوسة في يومك؟",
          versesRange: "وقفة تفاعلية ختامية",
          estimatedDuration: "٠١:٥٠",
          focusSummary:
            "سؤال عملي يوجّهه عمر وسلمى للمستمعين لمشاركة تجاربهم في التحصين بذكر الله.",
          isInteractiveFinale: true,
          turns: [
            {
              id: "nas-4-1",
              speaker: "عمر",
              delivery: "ودود ومشجع",
              text: "وفي ختام لقائنا حول سورة الناس، نترك لكم مساحة للتأمل والمشاركة الصادقة.",
            },
            {
              id: "nas-4-2",
              speaker: "سلمى",
              delivery: "لطيفة ومشجعة",
              text: "سؤالنا لكم أيها الإخوة والأخوات: متى استشعرت أثر الاستعاذة وسورة الناس في تهدئة قلبك أو ردّ خاطرة سوء؟ وما الذكر أو العادة التي تساعدك على الثبات أمام مؤثرات السوء حولك؟ شاركونا تجاربكم في التعليقات، والسلام عليكم ورحمة الله وبركاته.",
            },
          ],
        },
      ],
      closingQuestionTitle:
        "متى لمست أثر الاستعاذة وسورة الناس في تهدئة قلبك أو دفع الوسوسة عنك؟",
      closingQuestionPrompt:
        "شاركنا في التعليقات موقفاً أو عادة إيمانية ساعدتك على قطع الخواطر السلبية أو الابتعاد عن صحبة الإغواء.",
      reflectionLessons: [
        "الالتجاء برب الناس وملكهم وإلههم",
        "ضعف الوسواس أمام ذكر الله (الْخَنَّاسِ)",
        "حماية الصدر من الخواطر السلبية",
        "الحذر من مؤثرات السوء (مِنَ الْجِنَّةِ وَالنَّاسِ)",
      ],
      presetTopics: [
        "كيف نتعامل مع وسوسة التسويف والقلق عند الشباب بسورة الناس؟",
        "الفرق بين الخاطرة العابرة والوسواس المستمر وكيف نوقفه بالذكر؟",
        "كيف نحمي أنفسنا من وسوسة شياطين الإنس في منصات التواصل؟",
      ],
    },
    en: {
      name: "Surah An-Nas (1–6)",
      episodeLabel: "Shield Against Whispers",
      title: "Lord, King, and God of Mankind: Youth Reflections on Surah An-Nas",
      subtitle:
        "A calm Easy American English dialogue between Omar and Salma on overcoming anxiety and negative whispers through remembrance of Allah and classical Tafsir.",
      versesRange: "Surah An-Nas · Verses 1–6",
      durationLabel: "9 min",
      verses: [
        {
          number: 1,
          displayNumber: "1",
          arabicText: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ",
          englishTranslation: "Say: I seek refuge in the Lord of mankind,",
        },
        {
          number: 2,
          displayNumber: "2",
          arabicText: "مَلِكِ النَّاسِ",
          englishTranslation: "The King of mankind,",
        },
        {
          number: 3,
          displayNumber: "3",
          arabicText: "إِلَٰهِ النَّاسِ",
          englishTranslation: "The God of mankind,",
        },
        {
          number: 4,
          displayNumber: "4",
          arabicText: "مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ",
          englishTranslation: "From the evil of the retreating whisperer,",
        },
        {
          number: 5,
          displayNumber: "5",
          arabicText: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ",
          englishTranslation: "Who whispers into the chests of mankind,",
        },
        {
          number: 6,
          displayNumber: "6",
          arabicText: "مِنَ الْجِنَّةِ وَالنَّاسِ",
          englishTranslation: "From among the jinn and mankind.",
        },
      ],
      tafsirs: [
        {
          id: "nas-en-ibn-kathir",
          bookKey: "ibn_kathir",
          book: "Tafsir Ibn Kathir",
          scholar: "Al-Hafiz Ibn Kathir",
          bookFullTitle: "Tafsir al-Qur'an al-'Azim",
          verseRange: "Verses 1–3",
          excerpt:
            "These are three great attributes of Allah: Lordship (Rabb), Sovereignty (Malik), and Divinity (Ilah). He is the Creator, Owner, and only true God of everything, so the believer seeks protection in Him alone.",
          youthTakeaway:
            "Remembering who Allah is brings deep calm before facing any worry or temptation.",
        },
        {
          id: "nas-en-tabari",
          bookKey: "tabari",
          book: "Tafsir Al-Tabari",
          scholar: "Imam Ibn Jarir Al-Tabari",
          bookFullTitle: "Jami' al-Bayan",
          verseRange: "Verse 4",
          excerpt:
            "'Al-Waswas Al-Khannas' refers to the devil who whispers into human hearts, and retreats and shrinks back as soon as a person remembers Allah.",
          youthTakeaway:
            "Negative whispers have no real power over a heart that remembers Allah.",
        },
        {
          id: "nas-en-sadi",
          bookKey: "sadi",
          book: "Tafsir Al-Sa'di",
          scholar: "Shaykh Abdur-Rahman Al-Sa'di",
          bookFullTitle: "Taysir al-Karim al-Rahman",
          verseRange: "Verses 4–6",
          excerpt:
            "We seek refuge in the Lord, King, and God of all people from the whisperer who makes evil look attractive and makes people lazy about doing good—both hidden whispers from jinn and open misleading words from people.",
          youthTakeaway:
            "Protection covers both quiet inner thoughts and harmful voices from people around us.",
        },
        {
          id: "nas-en-qurtubi",
          bookKey: "qurtubi",
          book: "Tafsir Al-Qurtubi",
          scholar: "Imam Al-Qurtubi",
          bookFullTitle: "Al-Jami' li-Ahkam al-Qur'an",
          verseRange: "Verses 5–6",
          excerpt:
            "Whispering happens inside the chest: unseen devils plant bad thoughts inside, while human whisperers encourage sin through sweet words and misleading advice.",
          youthTakeaway:
            "Do not accept every passing thought or popular opinion without checking it against faith.",
        },
      ],
      chapters: [
        {
          id: "nas-en-ch-1",
          indexLabel: "Chapter 01",
          title: "Three Names of Refuge for One Protection",
          versesRange: "Verses 1–3",
          estimatedDuration: "02:15",
          focusSummary:
            "Why Surah An-Nas begins with Lord, King, and God of mankind in Tafsir Ibn Kathir.",
          turns: [
            {
              id: "nas-en-1-1",
              speaker: "عمر",
              delivery: "warm, unhurried, clear",
              text: "As-salamu alaykum wa rahmatullahi wa barakatuh, dear listeners. Welcome to Athar and Tadabbur. Today, sister Salma and I are reflecting on Surah An-Nas, the final chapter of the Quran.",
            },
            {
              id: "nas-en-1-2",
              speaker: "سلمى",
              delivery: "calm and clear",
              text: "Wa alaykum as-salam, brother Omar. Many of us memorized this short Surah as children. Yet as young adults, its meaning feels deeper than ever.",
            },
            {
              id: "nas-en-1-3",
              speaker: "عمر",
              delivery: "steady",
              text: "Notice how the Surah mentions three great titles of Allah before naming the danger: Say, I seek refuge in the Lord of mankind, the King of mankind, the God of mankind. Ibn Kathir explains that Allah cares for us as Lord, rules everything as King, and deserves all love as our God.",
            },
          ],
        },
        {
          id: "nas-en-ch-2",
          indexLabel: "Chapter 02",
          title: "Why the Whisperer Retreats When You Remember Allah",
          versesRange: "Verse 4",
          estimatedDuration: "02:30",
          focusSummary:
            "How the name Al-Khannas gives hope when dealing with anxiety, doubt, or laziness.",
          turns: [
            {
              id: "nas-en-2-1",
              speaker: "سلمى",
              delivery: "thoughtful",
              text: "Many young people struggle with sudden worry, overthinking, or feeling lazy before prayer. What does the word Khannas in verse four teach us?",
            },
            {
              id: "nas-en-2-2",
              speaker: "عمر",
              delivery: "reassuring and clear",
              text: "Imam Al-Tabari explains that Al-Khannas means one who pulls back and hides. As soon as you remember Allah, the whisperer shrinks away. And Shaykh Al-Sa'di notes that whispers try to make bad habits look pretty. Do not fight a whisper alone—say A'udhu billah and remember Allah right away.",
            },
          ],
        },
        {
          id: "nas-en-ch-3",
          indexLabel: "Chapter 03",
          title: "Hidden Whispers and Human Voices Today",
          versesRange: "Verses 5–6",
          estimatedDuration: "02:20",
          focusSummary:
            "Recognizing both unseen thoughts and unhealthy peer or online influences.",
          turns: [
            {
              id: "nas-en-3-1",
              speaker: "سلمى",
              delivery: "practical",
              text: "At the end, Allah tells us these whispers come from both jinn and mankind. Imam Al-Qurtubi explains that human whisperers can be bad friends or misleading voices that push us away from peace.",
            },
            {
              id: "nas-en-3-2",
              speaker: "عمر",
              delivery: "calm",
              text: "That is why guarding what we listen to and who we spend time with is part of protecting our hearts every day.",
            },
          ],
        },
        {
          id: "nas-en-ch-4",
          indexLabel: "Interactive Finale",
          title: "Listener Question: How Do You Quiet Negative Whispers?",
          versesRange: "Closing Reflection",
          estimatedDuration: "01:40",
          focusSummary:
            "Omar and Salma invite listeners to share a real habit that brings peace to their hearts.",
          isInteractiveFinale: true,
          turns: [
            {
              id: "nas-en-4-1",
              speaker: "سلمى",
              delivery: "kind and encouraging",
              text: "Before we close, we invite you to share in the comments: When did reciting Surah An-Nas or remembering Allah calm an anxious thought for you? May Allah protect your hearts. As-salamu alaykum wa rahmatullahi wa barakatuh.",
            },
          ],
        },
      ],
      closingQuestionTitle:
        "When did reciting Surah An-Nas or remembering Allah calm an anxious thought for you?",
      closingQuestionPrompt:
        "Share a short experience in the comments about how seeking refuge in Allah helped you push away negative thoughts or unhealthy pressure.",
      reflectionLessons: [
        "Seeking Refuge in the Lord, King & God",
        "Whispers Retreat at Allah's Remembrance",
        "Guarding the Heart from Overthinking",
        "Choosing Healthy Friends & Voices",
      ],
      presetTopics: [
        "How does Surah An-Nas help young Muslims deal with overthinking?",
        "Why does the Surah mention human whisperers alongside jinn?",
      ],
    },
  },
];

export const ISLAMIC_ETIQUETTE_RULES: Record<Language, EtiquettePrinciple[]> = {
  ar: [
    {
      id: "adab-1",
      title: "الوقار واللباقة في التخاطب",
      description:
        "استخدام ألقاب الاحترام المهذبة (أخي الفاضل، أختي الكريمة) والبدء بالسلام والاستفتاح بحمد الله والصلاة على رسوله ﷺ.",
      evidence: "قوله تعالى: ﴿وَقُولُوا لِلنَّاسِ حُسْنًا﴾",
    },
    {
      id: "adab-2",
      title: "الجدية والاتزان بعيداً عن التكلّف",
      description:
        "حوار شبابي سلس قريب من الفهم المعاصر دون إسفاف أو مزاح خارج عن جلال الحديث حول كتاب الله وتفسيره.",
      evidence: "قوله تعالى: ﴿فَلَا تَخْضَعْنَ بِالْقَوْلِ... وَقُلْنَ قَوْلًا مَّعْرُوفًا﴾",
    },
    {
      id: "adab-3",
      title: "الأمانة العلمية والعزو للمصادر",
      description:
        "عدم التفسير بالرأي المجرد؛ بل ربط كل فائدة تدبرية بنصوص أئمة التفسير المعتمدين كالطبري وابن كثير والقرطبي والسعدي.",
      evidence: "منهج السلف في تلقي التفسير بالثبت والدراية",
    },
    {
      id: "adab-4",
      title: "التواضع والتوجيه إلى العمل",
      description:
        "توجيه الخطاب للنفس أولاً قبل توجيهه للناس، وختم الحوار بسؤال يربط المعنى القرآني بتزكية القلب والعمل اليومي.",
      evidence: "قوله تعالى: ﴿إِنَّ فِي ذَٰلِكَ لَعِبْرَةً لِّمَن يَخْشَىٰ﴾",
    },
  ],
  en: [
    {
      id: "adab-en-1",
      title: "Dignity & Respectful Address",
      description:
        "Using polite titles like 'Brother Omar' and 'Sister Salma', opening with Salam, and keeping mutual respect at the center.",
      evidence: "Quran 2:83 — 'Speak to people good words.'",
    },
    {
      id: "adab-en-2",
      title: "Warmth Without Silliness",
      description:
        "A natural, friendly youth tone that stays grounded and respectful of Quranic reflection without idle joking.",
      evidence: "Quran 33:32 — 'Speak in an honorable, proper manner.'",
    },
    {
      id: "adab-en-3",
      title: "Grounded in Classical Tafsir",
      description:
        "Every reflection is anchored in trusted scholarly works: Ibn Kathir, Al-Sa'di, Al-Tabari, and Al-Qurtubi.",
      evidence: "Scholarly integrity in Quranic understanding",
    },
    {
      id: "adab-en-4",
      title: "Practical Action & Self-Reflection",
      description:
        "Ending every episode with an open question inviting listeners to apply the verse to their real daily life.",
      evidence: "Quran 79:26 — 'A lesson for anyone who fears Allah.'",
    },
  ],
};

export const UI_COPY = {
  ar: {
    brand: "أثر وتدبّر",
    tabs: {
      listen: "البودكاست",
      tafsir: "التفسير والآيات",
      reflections: "تأملات المستمعين",
      etiquette: "آداب الحوار",
      analytics: "الإحصائيات",
    },
    ctaPlay: "استمع للحلقة",
    surahSelectLabel: "اختر السورة",
    languageLabel: "لغة البودكاست",
    darkMode: "الليلي",
    lightMode: "النهاري",
    chaptersHeading: "محاور الحلقة — اختر محوراً للاستماع أو المشاهدة",
    listenBtn: "استماع",
    watchBtn: "مشاهدة فيديو",
    audioMode: "مشغل الصوت",
    videoMode: "مشغل الفيديو",
    versesHeading: "الآيات القرآنية",
    tafsirHeading: "شواهد التفسير المعتمدة",
    allBooks: "الكل",
    footerTagline: "أثر وتدبّر — بودكاست شبابي لتدبّر السور القرآنية",
    footerSources: "المصادر: ابن كثير، السعدي، الطبري، القرطبي",
  },
  en: {
    brand: "Athar & Tadabbur",
    tabs: {
      listen: "Podcast",
      tafsir: "Verses & Tafsir",
      reflections: "Reflections",
      etiquette: "Etiquette",
      analytics: "Analytics",
    },
    ctaPlay: "Listen Now",
    surahSelectLabel: "Select Surah",
    languageLabel: "Language",
    darkMode: "Dark",
    lightMode: "Light",
    chaptersHeading: "Episode Chapters — Choose a Chapter to Listen or Watch",
    listenBtn: "Listen",
    watchBtn: "Watch Video",
    audioMode: "Audio Player",
    videoMode: "Video Studio",
    versesHeading: "Quranic Verses",
    tafsirHeading: "Authentic Tafsir References",
    allBooks: "All",
    footerTagline: "Athar & Tadabbur — Youth Quranic Reflection Podcast",
    footerSources: "Sources: Ibn Kathir, Al-Sa'di, Al-Tabari, Al-Qurtubi",
  },
} as const;

export function getChapterStaticMp3Url(chapterId: string): string | null {
  if (chapterId.startsWith("custom-")) return null;
  return `/audio/chapters/${chapterId}.mp3`;
}

export function getClosingStaticMp3Url(
  surahId: string,
  language: Language
): string {
  return `/audio/closing/${surahId}-${language}.mp3`;
}
