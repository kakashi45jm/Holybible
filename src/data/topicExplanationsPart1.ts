export interface LocalizedExplanation {
  summary: string;
  origin: string;
  takeaway: string;
}

export interface TopicExplanation {
  en: LocalizedExplanation;
  tgl: LocalizedExplanation;
}

export const TOPIC_EXPLANATIONS_PART_1: Record<string, TopicExplanation> = {
  rapture: {
    en: {
      summary:
        'The Rapture describes the moment when Jesus returns to gather all believers—both those who have already died in Christ and those who are still alive—to meet Him in the air and be with Him forever.',
      origin:
        'This hope began with Jesus comforting His disciples in John 14:1–3, promising to prepare a place and come back for them. Later, when Christians in Thessalonica worried about loved ones who died before Jesus returned, Paul explained the full picture in 1 Thessalonians 4:13–18 and 1 Corinthians 15:51–52.',
      takeaway:
        'The Rapture is meant to give believers comfort and hope, reminding us to stay ready and encourage one another while waiting for Jesus.',
    },
    tgl: {
      summary:
        'Ang Rapture ay ang sandali kung kailan babalik si Jesus para tipunin ang lahat ng sumasampalataya—parehong ang mga namatay na kay Cristo at ang mga buhay pa—para salubungin Siya sa alapaap at makasama Siya habang buhay.',
      origin:
        'Nagsimula ang pag-asang ito nang aliwin ni Jesus ang Kaniyang mga alagad sa Juan 14:1–3 at ipinangakong maghahanda Siya ng lugar at babalik para kunin sila. Kalaunan, nang mag-alala ang mga Kristiyano sa Tesalonica tungkol sa mga mahal nila sa buhay na nauna nang pumanaw, ipinaliwanag ito ni Pablo nang malinaw sa 1 Tesalonica 4:13–18 at 1 Corinto 15:51–52.',
      takeaway:
        'Hindi ito ginawa para matakot tayo, kundi para bigyan tayo ng pag-asa at paalalang maging handa habang hinihintay si Jesus.',
    },
  },
  'second-coming': {
    en: {
      summary:
        'The Second Coming is the promised, visible return of Jesus Christ to earth in power and glory to finish His plan of salvation, judge the world fairly, and establish His kingdom.',
      origin:
        'Old Testament prophets like Daniel (Daniel 7:13–14) first spoke of the coming King from heaven. Jesus Himself promised His return in Matthew 24, and as He ascended into heaven in Acts 1:9–11, angels told the disciples He would come back the same way.',
      takeaway:
        'History is not spinning out of control—it is moving toward the day Jesus returns to make everything right.',
    },
    tgl: {
      summary:
        'Ang Ikalawang Pagparito ay ang ipinangakong nakikitang pagbabalik ni Jesus sa lupa na may kapangyarihan at kaluwalhatian para tapusin ang plano ng kaligtasan at itatag ang Kaniyang kaharian.',
      origin:
        'Unang binanggit ito ng mga propeta tulad ni Daniel (Daniel 7:13–14). Mismong si Jesus ang nagpangako nito sa Mateo 24, at nang umakyat Siya sa langit sa Mga Gawa 1:9–11, sinabi ng mga anghel na babalik Siya sa ganoon ding paraan.',
      takeaway:
        'Hindi walang direksyon ang mundo—papunta ito sa araw na babalik si Jesus para ayusin ang lahat.',
    },
  },
  'end-times': {
    en: {
      summary:
        'End times teaching covers what the Bible says about the final season of human history before Jesus returns, including spiritual alertness, world trials, and God’s ultimate victory.',
      origin:
        'It begins in Old Testament prophecies like Daniel and Joel, then becomes clearer when Jesus sits on the Mount of Olives in Matthew 24 and answers His disciples’ question about the signs of the end, culminating in the book of Revelation.',
      takeaway:
        'Instead of obsessing over dates, focus on staying faithful, loving others, and trusting that God holds the future.',
    },
    tgl: {
      summary:
        'Ang mga turo tungkol sa huling panahon ay tungkol sa sinasabi ng Bibliya bago bumalik si Jesus—kasama ang mga palatandaan, pagsubok sa mundo, at ang tiyak na tagumpay ng Diyos.',
      origin:
        'Nagsimula ito sa mga propesiya nina Daniel at Joel sa Lumang Tipan, naging mas malinaw nang tanungin si Jesus ng mga alagad sa Bundok ng mga Olibo sa Mateo 24, at binuo sa aklat ng Pahayag.',
      takeaway:
        'Imbes na manghula ng petsa, mas mahalagang manatiling tapat, mapagmahal, at may tiwala dahil hawak ng Diyos ang bukas.',
    },
  },
  watchfulness: {
    en: {
      summary:
        'Watchfulness means staying spiritually awake, prayerful, and faithful in everyday life because we do not know the exact day or hour Jesus will return.',
      origin:
        'Jesus introduced this theme through parables like the ten virgins and faithful servants in Matthew 24–25. Apostles like Peter and Paul echoed it so early churches would not grow careless or spiritually sleepy.',
      takeaway:
        'Staying ready does not mean panicking; it means living honestly and faithfully today as if Jesus could come tonight.',
    },
    tgl: {
      summary:
        'Ang pagiging mapagmatyag at handa ay nangangahulugang gising ang ating pananampalataya at tapat ang pamumuhay natin araw-araw dahil hindi natin alam kung kailan eksaktong babalik si Jesus.',
      origin:
        'Itinuro ito ni Jesus gamit ang mga talinghaga tulad ng sampung dalaga at tapat na lingkod sa Mateo 24–25. Ipinaalala rin ito nina Pedro at Pablo para hindi maging kampante o pabaya ang mga mananampalataya.',
      takeaway:
        'Ang pagiging handa ay hindi pagkatakot, kundi ang pagiging tapat sa Diyos bawat araw.',
    },
  },
  'great-tribulation': {
    en: {
      summary:
        'The Great Tribulation refers to a period of intense distress and testing on earth described in Bible prophecy before Christ’s glorious return.',
      origin:
        'The prophet Daniel first spoke of a “time of trouble” (Daniel 12:1). Jesus directly referenced it in Matthew 24:21, and John later saw visions of this period—along with God’s protection and deliverance—in the book of Revelation.',
      takeaway:
        'Even in the darkest prophetic times, God remains in full control and faithfully rescues His people.',
    },
    tgl: {
      summary:
        'Ang Matinding Kapighatian ay tumutukoy sa panahon ng matitinding pagsubok at kaguluhan sa mundo na binanggit sa propesiya bago ang maluwalhating pagbabalik ni Cristo.',
      origin:
        'Unang binanggit ni propeta Daniel ang “panahon ng kaguluhan” (Daniel 12:1). Direktang sinabi rin ito ni Jesus sa Mateo 24:21, at ipinakita kay Juan sa mga pangitain sa aklat ng Pahayag.',
      takeaway:
        'Kahit sa pinakamadilim na panahon, hindi nawawala ang Diyos sa kontrol at tapat Siyang nagliligtas ng Kaniyang bayan.',
    },
  },
  heaven: {
    en: {
      summary:
        'Heaven is God’s dwelling place and the eternal home promised to everyone who trusts in Jesus—a place of joy, peace, and unbroken fellowship with God.',
      origin:
        'From Genesis onward, God desired to dwell with humanity. After sin separated people from Eden, Jesus opened the way back and described the Father’s house with many rooms in John 14:2, giving believers a clear promise of home.',
      takeaway:
        'Our present life is a brief journey; heaven is our real home, so we can live with lasting peace and purpose.',
    },
    tgl: {
      summary:
        'Ang langit ay ang tahanan ng Diyos at ang walang hanggang tirahan na ipinangako sa lahat ng nagtitiwala kay Jesus—isang lugar na puno ng saya, kapayapaan, at malapit na samahan sa Diyos.',
      origin:
        'Mula pa sa Genesis, gusto na ng Diyos na makasama ang tao. Nang maputol ito dahil sa kasalanan, binuksan muli ni Jesus ang daan at sinabi sa Juan 14:2 na may maraming silid sa bahay ng Ama para sa atin.',
      takeaway:
        'Pansamantala lang tayo sa mundong ito; ang langit ang tunay nating tahanan kaya may pag-asa tayo kahit may hirap.',
    },
  },
  'new-jerusalem': {
    en: {
      summary:
        'The New Jerusalem is the future holy city in God’s renewed heaven and earth, where there will be no more tears, sickness, pain, or separation from Him.',
      origin:
        'Isaiah prophesied a new heaven and new earth (Isaiah 65:17). At the very end of the Bible (Revelation 21–22), John sees this breathtaking city coming down from God, completing the story that started in the Garden of Eden.',
      takeaway:
        'God does not abandon His creation—He promises to restore and make all things brand new.',
    },
    tgl: {
      summary:
        'Ang Bagong Jerusalem ay ang banal na lungsod sa bagong langit at bagong lupa ng Diyos, kung saan wala nang luha, sakit, lungkot, o pagkakahiwalay sa Kaniya.',
      origin:
        'Ipinropesiya ni Isaias ang bagong langit at bagong lupa (Isaias 65:17). Sa dulo ng Bibliya (Pahayag 21–22), nakita ni Juan ang lungsod na ito na bumababa mula sa Diyos—tinutupad ang kuwentong nagsimula sa Eden.',
      takeaway:
        'Hindi pinababayaan ng Diyos ang mundo; may pangako Siyang gagawin Niyang bago ang lahat.',
    },
  },
  resurrection: {
    en: {
      summary:
        'Resurrection is God’s victory over death—first proven when Jesus rose physically from the grave, guaranteeing that believers will one day rise to new, immortal life.',
      origin:
        'Job expressed ancient hope in seeing God again after death (Job 19:25–26). That hope became real history on Easter morning when Jesus walked out of the empty tomb, and Paul explained what it means for us in 1 Corinthians 15.',
      takeaway:
        'Because Jesus rose from the dead, death never gets the final word over anyone who belongs to Him.',
    },
    tgl: {
      summary:
        'Ang muling pagkabuhay ay ang tagumpay ng Diyos laban sa kamatayan—unang napatunayan nang bumangon si Jesus mula sa libingan, at garantiya na bubuhayin din Niya ang mga sumasampalataya.',
      origin:
        'Noon pa mang panahon ni Job ay may pag-asa na sa buhay pagkatapos ng kamatayan (Job 19:25–26). Naging totoo ito sa kasaysayan nang bumangon si Jesus mula sa libingan, at ipinaliwanag ni Pablo sa 1 Corinto 15.',
      takeaway:
        'Dahil nabuhay na muli si Jesus, hindi kamatayan ang huling salita para sa mga anak ng Diyos.',
    },
  },
  'millennial-reign': {
    en: {
      summary:
        'This topic explores Jesus’ promised righteous reign over the earth, where justice, peace, and the knowledge of the Lord will fill every nation.',
      origin:
        'It began with God’s covenant promise to King David (2 Samuel 7:12–16) that one of his descendants would rule forever. Prophets like Isaiah envisioned peace on earth, and Revelation 20 describes Christ reigning with His saints.',
      takeaway:
        'True, lasting peace on earth will come when the Prince of Peace rules openly and justly.',
    },
    tgl: {
      summary:
        'Tinutukoy nito ang ipinangakong matuwid na paghahari ni Jesus sa buong lupa, kung saan mapupuno ng katarungan, kapayapaan, at pagkilala sa Panginoon ang lahat ng bansa.',
      origin:
        'Nagsimula ito sa pangako ng Diyos kay Haring David (2 Samuel 7:12–16) na may magmumula sa kaniyang lahi na maghahari magpakailanman. Ipinakita rin ito ni Isaias at muling binanggit sa Pahayag 20.',
      takeaway:
        'Ang tunay at pangmatagalang kapayapaan ay darating kapag si Jesus na ang hayagang naghahari.',
    },
  },
  'final-judgment': {
    en: {
      summary:
        'Final Judgment is the moment when every person will give an account before God, proving that justice is real and every wrong will eventually be answered.',
      origin:
        'As early as Genesis 18:25, Abraham called God “the Judge of all the earth.” Ecclesiastes, Jesus’ parables (Matthew 25), and Revelation 20 consistently teach that God evaluates every life with perfect fairness and mercy.',
      takeaway:
        'For believers in Christ, judgment is not terror—it reminds us to live meaningfully and leave revenge in God’s hands.',
    },
    tgl: {
      summary:
        'Ang Huling Paghuhukom ay ang araw kung kailan haharap ang bawat tao sa Diyos para magbigay-sulit, na nagpapatunay na totoo ang katarungan at walang kasamaang makakalusot.',
      origin:
        'Sa Genesis 18:25 pa lang, tinawag na ni Abraham ang Diyos na “Hukom ng buong lupa.” Itinuro din ito sa Ecclesiastes, sa mga talinghaga ni Jesus (Mateo 25), at sa Pahayag 20.',
      takeaway:
        'Hindi ito dahilan para matakot ang mga kay Cristo, kundi paalala na mamuhay nang tama at ipaubaya sa Diyos ang paghihiganti.',
    },
  },
  peace: {
    en: {
      summary:
        'Biblical peace (shalom) is more than the absence of noise or trouble—it is deep wholeness and calm inside your heart because God is with you.',
      origin:
        'Peace began in Eden where humanity lived in harmony with God. After sin broke that peace, God promised a “Prince of Peace” (Isaiah 9:6). Jesus fulfilled that promise, offering His own steady peace right before going to the cross (John 14:27).',
      takeaway:
        'Real peace does not depend on everything going smoothly; it comes from trusting the Jesus who stays beside you in the storm.',
    },
    tgl: {
      summary:
        'Ang kapayapaan sa Bibliya ay hindi lang kawalan ng gulo o problema—ito ay malalim na kapanatagan sa puso dahil alam mong kasama mo ang Diyos.',
      origin:
        'Nagsimula ito sa Eden kung saan magkasundo ang tao at Diyos. Nang masira ito dahil sa kasalanan, ipinangako ng Diyos ang “Prinsipe ng Kapayapaan” (Isaias 9:6), na tinupad ni Jesus nang ialok Niya ang Kaniyang kapayapaan bago Siya ipako sa krus (Juan 14:27).',
      takeaway:
        'Hindi mo kailangang maging perpekto ang paligid para maging payapa—nanggagaling ito sa pagtitiwala kay Jesus.',
    },
  },
  anxiety: {
    en: {
      summary:
        'Anxiety happens when our minds carry tomorrow’s worries all at once. Scripture invites us to trade anxious control for honest prayer and trust in God’s care.',
      origin:
        'People in the Bible knew worry too—from David crying out in the Psalms to Jesus addressing anxious crowds on a hillside in Matthew 6:25–34, pointing to birds and wildflowers as reminders of the Father’s care.',
      takeaway:
        'Whenever worry starts looping in your head, turn that exact thought into a short, honest prayer to God.',
    },
    tgl: {
      summary:
        'Ang pagkabalisa ay nangyayari kapag sabay-sabay nating binubuhat ang mga alalahanin para sa bukas. Iniimbitahan tayo ng Bibliya na ilipat ito sa panalangin at tiwala sa Diyos.',
      origin:
        'Naramdaman din ito ng mga tao sa Bibliya—mula kay David sa Mga Awit hanggang sa mga taong tinuruan ni Jesus sa Mateo 6:25–34 gamit ang halimbawa ng mga ibon at bulaklak para ipakita ang pag-aalaga ng Ama.',
      takeaway:
        'Tuwing nag-aalala ka, gawin mong maikling panalangin ang mismong bagay na iniisip mo.',
    },
  },
  'holy-spirit': {
    en: {
      summary:
        'The Holy Spirit is God living right inside believers—guiding, comforting, teaching Scripture, and giving strength to live like Jesus.',
      origin:
        'The Spirit was already active at creation (Genesis 1:2) and empowered Old Testament prophets. Before returning to heaven, Jesus promised the Helper (John 14:16), who arrived in power at Pentecost in Acts 2.',
      takeaway:
        'You never have to figure out the Christian life alone—the Spirit walks with you and helps you from the inside out.',
    },
    tgl: {
      summary:
        'Ang Banal na Espiritu ay ang Diyos na mismong nananahan sa mga mananampalataya—gumagabay, nagbibigay ng aliw, nagtuturo ng katotohanan, at nagbibigay ng lakas.',
      origin:
        'Kumikilos na Siya simula pa sa paglikha sa Genesis 1:2. Bago umakyat si Jesus sa langit, ipinangako Niya ang Tagapagtulong (Juan 14:16), na bumaba sa mga mananampalataya noong araw ng Pentecostes sa Mga Gawa 2.',
      takeaway:
        'Hindi mo kailangang buhatin nang mag-isa ang buhay-Kristiyano; tinutulungan ka ng Espiritu araw-araw.',
    },
  },
  faith: {
    en: {
      summary:
        'Faith is trusting God’s character and promises even when you cannot see the full picture yet, and taking the next step based on His word.',
      origin:
        'Faith begins with listening to God—seen clearly when Abraham left home without a map (Genesis 12) and echoed in Hebrews 11, where ordinary people trusted an extraordinary God long before seeing results.',
      takeaway:
        'Faith is not pretending you have zero doubts; it is choosing to trust God anyway and taking the next step forward.',
    },
    tgl: {
      summary:
        'Ang pananampalataya ay ang pagtitiwala sa kabutihan at pangako ng Diyos kahit hindi mo pa nakikita ang buong mangyayari, at ang pagsunod sa susunod na hakbang.',
      origin:
        'Nagsisimula ito sa pakikinig sa Diyos—katulad ni Abraham na umalis sa kaniyang bayan kahit walang mapa (Genesis 12) at ng mga kuwento ng pagtitiwala sa Hebreo 11.',
      takeaway:
        'Hindi ibig sabihin ng pananampalataya na wala kang tanong—ito ay pagpiling magtiwala pa rin sa Diyos.',
    },
  },
  love: {
    en: {
      summary:
        'God’s love (agape) is steady, selfless, and unconditional—it is not a passing feeling, and it does not depend on how well we perform.',
      origin:
        'Love begins with who God is (“God is love,” 1 John 4:8). He showed it most clearly by sending Jesus to rescue us while we were still far from Him (Romans 5:8, John 3:16).',
      takeaway:
        'You are deeply loved first by God; that makes it possible to genuinely love others without burning out.',
    },
    tgl: {
      summary:
        'Ang pag-ibig ng Diyos ay tapat, walang kondisyon, at hindi nakabase sa kung gaano ka kagaling o kaperpekto.',
      origin:
        'Nagsisimula ito sa mismong pagkatao ng Diyos (“Ang Diyos ay pag-ibig,” 1 Juan 4:8). Pinakamalakas Niyang ipinakita ito nang ibigay Niya si Jesus para iligtas tayo kahit makasalanan pa tayo (Roma 5:8, Juan 3:16).',
      takeaway:
        'Unang nagmahal ang Diyos sa iyo; kaya mas madaling magmahal ng iba kapag puno ka ng pag-ibig Niya.',
    },
  },
  wisdom: {
    en: {
      summary:
        'Biblical wisdom is more than being smart—it is seeing life from God’s point of view and making choices that bring lasting peace and good fruit.',
      origin:
        'Wisdom literature began flourishing under King Solomon when he prayed for a discerning heart instead of wealth (1 Kings 3:9), filling Proverbs with practical advice. James 1:5 invites anyone today to simply ask God for wisdom.',
      takeaway:
        'Before making a big decision, pause and ask God for wisdom—He gladly gives it without criticizing you.',
    },
    tgl: {
      summary:
        'Ang karunungan sa Bibliya ay higit pa sa pagiging matalino—ito ay ang paggawa ng tamang desisyon ayon sa pananaw ng Diyos para maging maayos ang bunga ng buhay natin.',
      origin:
        'Naging sentro ito nang humingi si Haring Solomon ng pang-unawa imbes na kayamanan (1 Hari 3:9), na nagbunga ng aklat ng Mga Kawikaan. Sa Santiago 1:5, sinasabing humingi lang tayo sa Diyos at ibibigay Niya ito.',
      takeaway:
        'Bago magdesisyon sa malalaking bagay, huminto muna at humingi ng karunungan sa Diyos.',
    },
  },
  hope: {
    en: {
      summary:
        'Biblical hope is not crossing your fingers and wishing—it is confident expectation anchored in God’s faithfulness and promises.',
      origin:
        'Hope was born right after the fall in Genesis 3:15 with the promise of a Savior. Through exile and sorrow, Israel clung to hope in God’s word, and Christ’s resurrection turned hope into an unshakable anchor (Hebrews 6:19).',
      takeaway:
        'When circumstances feel stuck, anchor your expectations in what God has promised rather than what you see today.',
    },
    tgl: {
      summary:
        'Ang pag-asa sa Bibliya ay hindi “sana lang”—ito ay matibay na pagtitiwala na tutuparin ng Diyos ang Kaniyang mga pangako.',
      origin:
        'Nagsimula ito agad pagkatapos ng pagkahulog ng tao sa Genesis 3:15 nang ipangako ang Tagapagligtas. Lalo itong tumibay nang mabuhay muli si Jesus (Hebreo 6:19).',
      takeaway:
        'Kapag parang walang pagbabago sa sitwasyon mo, kumapit ka sa pangako ng Diyos at hindi lang sa nakikita mo.',
    },
  },
  strength: {
    en: {
      summary:
        'Spiritual strength is God’s power stepping in precisely when your own energy, patience, or courage runs low.',
      origin:
        'When Moses felt inadequate, David faced giants, and Joshua stepped into scary leadership (Joshua 1:9), God repeatedly promised, “I am with you.” Paul later discovered that God’s grace shines brightest inside weakness (2 Corinthians 12:9).',
      takeaway:
        'Feeling weak does not disqualify you—it is the exact moment God’s strength can carry you.',
    },
    tgl: {
      summary:
        'Ang lakas mula sa Diyos ay ang kapangyarihan Niya na pumapalit kapag ubos na ang sarili mong lakas, pasensya, o tapang.',
      origin:
        'Nang manghina sina Moises, David, at Josue (Josue 1:9), paulit-ulit silang pinatatag ng Diyos sa pangakong “Kasama mo Ako.” Naranasan din ni Pablo na lalong lumilitaw ang lakas ng Diyos sa kahinaan natin (2 Corinto 12:9).',
      takeaway:
        'Okay lang umamin na pagod o mahina ka—doon mismo kumikilos ang lakas ng Diyos.',
    },
  },
  forgiveness: {
    en: {
      summary:
        'Forgiveness means choosing to release bitterness and debt—not pretending hurt never happened, but letting God handle justice while freeing your own heart.',
      origin:
        'Forgiveness starts at the cross, where God wiped away our debts through Jesus (Ephesians 4:32). When Peter asked how many times to forgive, Jesus pointed beyond human math to endless mercy (Matthew 18:21–22).',
      takeaway:
        'Forgiving others frees you from carrying yesterday’s pain into tomorrow.',
    },
    tgl: {
      summary:
        'Ang pagpapatawad ay ang pagpapalaya ng sama ng loob—hindi ibig sabihing okay lang ang ginawang mali, kundi ipinapaubaya mo na sa Diyos para gumaan ang puso mo.',
      origin:
        'Nagsimula ito sa ginawa ng Diyos sa krus nang patawarin Niya tayo sa pamamagitan ni Jesus (Efeso 4:32). Nang itanong ni Pedro kung ilang beses dapat magpatawad, itinuro ni Jesus ang walang sawang awa (Mateo 18:21–22).',
      takeaway:
        'Kapag nagpatawad ka, hindi lang ang ibang tao ang pinalalaya mo—kundi pati ang sarili mong puso.',
    },
  },
  prayer: {
    en: {
      summary:
        'Prayer is simply an honest conversation with God—bringing your gratitude, struggles, questions, and requests straight to a Father who listens.',
      origin:
        'It began in the very first chapters of Genesis as people began “calling on the name of the Lord” (Genesis 4:26). Later, the disciples asked Jesus how to pray, and He gave them the simple, heartfelt model of the Lord’s Prayer (Matthew 6).',
      takeaway:
        'God does not need fancy words—just honesty, a willing heart, and a few quiet moments with Him.',
    },
    tgl: {
      summary:
        'Ang panalangin ay simpleng tapat na pakikipag-usap sa Diyos—ibinibigay mo ang iyong pasasalamat, problema, at hiling sa Amang nakikinig.',
      origin:
        'Nagsimula ito sa Genesis nang matutong tumawag ang tao sa pangalan ng Panginoon (Genesis 4:26). Kalaunan, tinuruan ni Jesus ang mga alagad kung paano manalangin gamit ang simpleng pattern ng “Ama Namin” (Mateo 6).',
      takeaway:
        'Hindi mo kailangan ng magagarang salita—tapat na puso lang ang hinihintay ng Diyos.',
    },
  },
  joy: {
    en: {
      summary:
        'Joy is deeper than happiness. Happiness reacts to good circumstances, while joy stays steady because you know God is good and you belong to Him.',
      origin:
        'Old Testament celebrations centered on the Lord’s goodness (“the joy of the LORD is your strength,” Nehemiah 8:10). Paul wrote his most joyful letter—Philippians—while sitting under house arrest, proving joy runs deeper than comfort.',
      takeaway:
        'You can feel sadness over hard things and still hold onto quiet joy knowing God is near.',
    },
    tgl: {
      summary:
        'Mas malalim ang tunay na kagalakan (joy) kaysa sa simpleng saya. Ang saya ay depende sa magandang pangyayari, pero ang joy ay nananatili dahil alam mong mabuti ang Diyos.',
      origin:
        'Nakita ito sa Nehemias 8:10 (“ang kagalakan sa Panginoon ang inyong kalakasan”). Isinulat din ni Pablo ang pinakamasayang sulat niya—ang Filipos—habang nakakulong siya.',
      takeaway:
        'Kahit may pinagdaraanan ka, may kagalakang hindi kayang agawin ng problema kapag kay Jesus ka nakakapit.',
    },
  },
  gratitude: {
    en: {
      summary:
        'Gratitude is noticing God’s everyday kindnesses and thanking Him—shifting our eyes from what is missing to what has already been given.',
      origin:
        'Israel’s Psalms were filled with thank-offerings and songs remembering God’s past rescues. In the New Testament, Paul urged believers to give thanks “in everything” (1 Thessalonians 5:18), not because every moment is easy, but because God is always present.',
      takeaway:
        'Writing down three small things you are thankful for today quickly refreshes a tired heart.',
    },
    tgl: {
      summary:
        'Ang pasasalamat ay ang pagpansin sa maliliit at malalaking kabutihan ng Diyos—para mas makita natin ang biyayang nandiyan na imbes na ang kulang pa.',
      origin:
        'Puno ang aklat ng Mga Awit ng mga awit ng pasasalamat sa tulong ng Diyos. Sa 1 Tesalonica 5:18, ipinaalala ni Pablo na magpasalamat sa lahat ng pagkakataon dahil hindi nawawala ang Diyos.',
      takeaway:
        'Ang pagbibilang ng tatlong simpleng bagay na ipinagpapasalamat mo ngayong araw ay mabilis magpagaan ng isip.',
    },
  },
  healing: {
    en: {
      summary:
        'Healing covers how God gently restores broken hearts, weary minds, and hurting bodies—sometimes immediately, sometimes step by step, and ultimately forever in heaven.',
      origin:
        'In Exodus 15:26, God revealed Himself as the One who heals. During His ministry, Jesus constantly stopped to touch, comfort, and heal the sick and hurting, showing God’s tender compassion for human pain.',
      takeaway:
        'Bring your wounds—emotional or physical—straight to Jesus; He cares deeply about every hurt you carry.',
    },
    tgl: {
      summary:
        'Ang kagalingan at aliw ay tungkol sa malumanay na paghilom ng Diyos sa sugatang puso, pagod na isip, at may sakit na katawan.',
      origin:
        'Sa Exodo 15:26, ipinakilala ng Diyos ang Sarili Niya bilang ang Nagpapagaling. Nang bumaba si Jesus, madalas Siyang huminto para magpagaling at magbigay ng ginhawa sa mga nahihirapan.',
      takeaway:
        'Ilapit kay Jesus ang anumang sakit—sa damdamin man o sa katawan—dahil mahalaga sa Kaniya ang bawat sugat mo.',
    },
  },
  patience: {
    en: {
      summary:
        'Patience is staying calm, kind, and faithful while waiting—whether waiting on God’s timing or bearing gracefully with imperfect people.',
      origin:
        'It reflects God’s own “slow to anger” character revealed to Moses (Exodus 34:6). James later compared spiritual patience to a farmer waiting steadily for rain and harvest (James 5:7–8).',
      takeaway:
        'Waiting seasons are rarely wasted; God often uses them to build stronger roots in your character.',
    },
    tgl: {
      summary:
        'Ang pagtitiyaga at pasensya ay ang pananatiling kalmado, mabait, at tapat habang naghihintay sa tamang oras ng Diyos o nakikitungo sa mga tao.',
      origin:
        'Galing ito sa mismong katangian ng Diyos na “mabagal magalit” (Exodo 34:6). Inihalintulad ito ni Santiago sa isang magsasaka na matiyagang naghihintay ng ulan at ani (Santiago 5:7–8).',
      takeaway:
        'Hindi sayang ang panahon ng paghihintay—madalas doon hinuhubog ng Diyos ang tibay ng loob mo.',
    },
  },
  humility: {
    en: {
      summary:
        'Humility is not thinking poorly of yourself; it is thinking about yourself less—recognizing everything good comes from God and treating others with respect.',
      origin:
        'While the world praised power and status, Jesus showed ultimate humility by leaving heaven and washing His disciples’ feet (John 13, Philippians 2:3–8), turning greatness upside down.',
      takeaway:
        'True greatness looks like serving people quietly without needing applause.',
    },
    tgl: {
      summary:
        'Ang pagpapakumbaba ay hindi pagpapababa sa sarili—ito ay ang pagkilala na ang lahat ng mabuti ay galing sa Diyos at ang paggalang sa kapwa.',
      origin:
        'Ipinakita ito nang malinaw ni Jesus nang bumaba Siya mula sa langit at hugasan ang paa ng mga alagad Niya (Juan 13, Filipos 2:3–8).',
      takeaway:
        'Ang tunay na kadakilaan ay makikita sa pagtulong sa iba kahit walang nakatingin o pumapalakpak.',
    },
  },
  salvation: {
    en: {
      summary:
        'Salvation is God’s rescue plan—saving us from the penalty and power of sin and bringing us back into a forever relationship with Him through Jesus.',
      origin:
        'The need began in Genesis 3 when sin separated humanity from God. God promised a Savior, kept that promise through Jesus’ death and resurrection, and made salvation a free gift received by faith (Ephesians 2:8–9).',
      takeaway:
        'You cannot earn salvation by being “good enough”—it is a free gift you receive by trusting Jesus.',
    },
    tgl: {
      summary:
        'Ang kaligtasan ay ang pagliligtas ng Diyos sa atin mula sa kasalanan at ang pagbabalik natin sa magandang relasyon sa Kaniya sa pamamagitan ni Jesus.',
      origin:
        'Nagsimula ang pangangailangan nito sa Genesis 3 nang pumasok ang kasalanan. Tinupad ng Diyos ang pangako Niyang Tagapagligtas sa krus at muling pagkabuhay ni Jesus, kaya regalo ito na tinatanggap sa pamamagitan ng pananampalataya (Efeso 2:8–9).',
      takeaway:
        'Hindi natin mabibili o mapaghihirapan ang kaligtasan—libreng regalo ito na tinatanggap sa pagtitiwala kay Jesus.',
    },
  },
  temptation: {
    en: {
      summary:
        'Temptation is the pull toward something that looks good in the moment but harms your soul and dishonors God. God always provides a way out.',
      origin:
        'Temptation first appeared in Eden (Genesis 3). Later, even Jesus was tempted in the wilderness (Matthew 4:1–11) and overcame every attack by standing firm on Scripture—showing us how to win too.',
      takeaway:
        'Being tempted is not a sin; giving in is. Look for the exit door God provides and lean on His Word.',
    },
    tgl: {
      summary:
        'Ang tukso ay ang pang-aakit sa bagay na parang masarap o maganda sa sandaling ito pero nakakasama pala sa atin. Palaging may daang palabas na ibinibigay ang Diyos.',
      origin:
        'Unang naganap ito sa Eden (Genesis 3). Kahit si Jesus ay tinukso sa ilang (Mateo 4:1–11) at nagtagumpay Siya gamit ang Salita ng Diyos—isang halimbawa na puwede nating tularan.',
      takeaway:
        'Hindi kasalanan ang matukso; ang mahalaga ay huwag magpadala at hanapin agad ang paraang ibinibigay ng Diyos para makaiwas.',
    },
  },
  praise: {
    en: {
      summary:
        'Praise is openly honoring God for who He is and what He has done—through songs, thankful words, and joyful remembrance.',
      origin:
        'Praise began in creation itself as angels rejoiced (Job 38:7) and blossomed in Israel’s worship songs in the Psalms. Even in a dark prison cell, Paul and Silas sang praise at midnight (Acts 16:25).',
      takeaway:
        'Praise shifts the atmosphere of your heart—reminding your worries how big God really is.',
    },
    tgl: {
      summary:
        'Ang papuri ay ang hayagang pagbibigay-parangal sa Diyos dahil sa kabutihan at ginawa Niya—sa pamamagitan ng kanta, pasasalamat, at pagkilala sa Kaniya.',
      origin:
        'Mula pa sa paglikha ay nagpupuri na ang mga anghel (Job 38:7), at napuno nito ang Mga Awit. Kahit nakakulong sina Pablo at Silas, umawit pa rin sila ng papuri sa hatinggabi (Mga Gawa 16:25).',
      takeaway:
        'Kapag nagpupuri ka, nagbabago ang tingin mo sa problema—mas napapansin mo kung gaano kalaki ang Diyos.',
    },
  },
  grace: {
    en: {
      summary:
        'Grace is God’s undeserved kindness—giving us forgiveness, love, and daily strength not because we earned it, but because He is generous.',
      origin:
        'Though seen throughout the Old Testament when God spared flawed people, grace arrived fully in person through Jesus Christ (John 1:17). Paul made grace the heartbeat of the Gospel.',
      takeaway:
        'Grace removes pressure to be perfect and gives you freedom to grow honestly before God.',
    },
    tgl: {
      summary:
        'Ang biyaya (grace) ay ang kabutihan ng Diyos na hindi natin deserve—pagpapatawad, pagmamahal, at lakas na ibinibigay Niya dahil mapagbigay Siya.',
      origin:
        'Makikita na ito noon pa sa Lumang Tipan, pero lubusang dumating sa pamamagitan ni Jesus (Juan 1:17). Ginawa itong pangunahing mensahe ni Pablo sa Bagong Tipan.',
      takeaway:
        'Tinatanggal ng biyaya ang bigat ng pagiging “dapat laging perpekto” at binibigyan ka ng pagkakataong magsimulang muli.',
    },
  },
  mercy: {
    en: {
      summary:
        'If grace is receiving good we did not earn, mercy is God compassionately holding back the judgment we did deserve and giving us a fresh start.',
      origin:
        'When Moses asked to see God’s glory, God introduced Himself first as “merciful and gracious” (Exodus 34:6). Lamentations 3:22–23 reminds us those mercies refresh every single morning.',
      takeaway:
        'Yesterday’s mistake never closes the door on God’s mercy today.',
    },
    tgl: {
      summary:
        'Ang awa ng Diyos ay ang pagpipigil Niya sa parusang nararapat sana sa atin, at ang pagbibigay Niya ng panibagong simula.',
      origin:
        'Nang hilingin ni Moises na makita ang kaluwalhatian ng Diyos, una Niyang ipinakilala ang Sarili bilang “maawain at mapagbiyaya” (Exodo 34:6). Ayon sa Panaghoy 3:22–23, bago ito tuwing umaga.',
      takeaway:
        'Ang pagkakamali mo kahapon ay hindi nakakapigil sa awa ng Diyos para sa iyo ngayon.',
    },
  },
  repentance: {
    en: {
      summary:
        'Repentance means having a genuine change of heart and mind—turning away from sin and turning back toward God’s better path.',
      origin:
        'Prophets constantly called Israel back to God, and John the Baptist and Jesus both started their public ministries with the message, “Repent, for the kingdom of heaven is near” (Matthew 4:17).',
      takeaway:
        'Repentance is not about shame—it is a refreshing U-turn back into God’s arms.',
    },
    tgl: {
      summary:
        'Ang pagsisisi (repentance) ay ang totoong pagbabago ng isip at direksyon—tatalikod sa mali at babalik sa tamang daan ng Diyos.',
      origin:
        'Paulit-ulit itong ipinaalala ng mga propeta, at dito mismo nagsimula ang pangangaral nina Juan Bautista at Jesus (Mateo 4:17).',
      takeaway:
        'Hindi ito para mapahiya ka—parang U-turn lang ito pabalik sa yakap at plano ng Diyos.',
    },
  },
  obedience: {
    en: {
      summary:
        'Obedience is putting God’s word into action—not out of fear, but because we love and trust that His instructions protect and guide us.',
      origin:
        'God asked Noah to build an ark and Abraham to step out in faith. Jesus simplified obedience to love: “If you love Me, keep My commandments” (John 14:15).',
      takeaway:
        'Even small steps of obedience open doors to greater peace and clarity.',
    },
    tgl: {
      summary:
        'Ang pagsunod ay ang paggawa ng sinasabi ng Diyos—hindi dahil natatakot tayo, kundi dahil mahal natin Siya at alam nating para sa ikabubuti natin ang utos Niya.',
      origin:
        'Mula kay Noe na gumawa ng arka hanggang kay Abraham na sumunod sa tawag ng Diyos, malinaw ito. Sinimplehan ito ni Jesus sa Juan 14:15: “Kung mahal ninyo Ako, susundin ninyo ang mga utos Ko.”',
      takeaway:
        'Kahit maliliit na hakbang ng pagsunod ay nagdadala ng mas malaking kapayapaan sa buhay.',
    },
  },
  'trust-god': {
    en: {
      summary:
        'Trusting God means leaning your full weight on Him—especially when plans unravel or the road ahead makes no sense yet.',
      origin:
        'Solomon wrote the classic invitation in Proverbs 3:5–6 to trust the Lord instead of relying only on human logic. Over and over in Scripture, people learned God is trustworthy when they had no backup plan.',
      takeaway:
        'You do not need to see step ten to trust God enough to take step one.',
    },
    tgl: {
      summary:
        'Ang pagtitiwala sa Diyos ay ang pagkapit sa Kaniya lalo na kapag nagugulo ang plano mo o hindi mo pa maintindihan ang nangyayari.',
      origin:
        'Isinulat ni Solomon ang kilalang paalala sa Kawikaan 3:5–6 na magtiwala sa Panginoon nang buong puso at huwag lang umasa sa sariling pag-intindi.',
      takeaway:
        'Hindi mo kailangang makita ang dulo para magtiwala sa Diyos sa unang hakbang mo.',
    },
  },
  'gods-faithfulness': {
    en: {
      summary:
        'God’s faithfulness means He always keeps His word. Unlike people who change or forget, God stays steady and reliable across generations.',
      origin:
        'Every promise God made to Abraham, Israel, and David stood the test of centuries—culminating in Jesus. That is why Hebrews 13:8 declares Jesus is the same yesterday, today, and forever.',
      takeaway:
        'If God stayed faithful to past generations, you can count on Him to stay faithful to you today.',
    },
    tgl: {
      summary:
        'Ang katapatan ng Diyos ay nangangahulugang laging tutuparin ng Diyos ang sinabi Niya—hindi Siya pabago-bago tulad ng tao.',
      origin:
        'Lahat ng pangako Niya kina Abraham, Israel, at David ay natupad hanggang kay Jesus. Kaya sinabi sa Hebreo 13:8 na si Jesus ay pareho kahapon, ngayon, at magpakailanman.',
      takeaway:
        'Kung naging tapat ang Diyos noon, maaasahan mo Siyang tapat din sa iyo ngayon.',
    },
  },
  'gods-sovereignty': {
    en: {
      summary:
        'God’s sovereignty means He holds ultimate authority over the universe—nothing happens outside His awareness, and He can weave even hard moments into good.',
      origin:
        'It starts in Genesis 1:1 with God creating everything by His word. Joseph testified to it after years of betrayal (Genesis 50:20), and Paul affirmed God works all things for good for those who love Him (Romans 8:28).',
      takeaway:
        'When life feels unpredictable, rest knowing nothing surprises the God who loves you.',
    },
    tgl: {
      summary:
        'Ang kataas-taasang kapangyarihan ng Diyos ay nangangahulugang Siya ang may hawak ng lahat—walang nangyayari nang hindi Niya alam, at kaya Niyang gawing mabuti kahit ang mahihirap na pangyayari.',
      origin:
        'Nagsimula ito sa Genesis 1:1 nang likhain ng Diyos ang lahat. Pinatunayan din ito ni Jose matapos siyang pagtaksilan ng mga kapatid (Genesis 50:20) at sa Roma 8:28.',
      takeaway:
        'Kahit parang magulo ang mundo, panatag ka dahil walang nakakagulat sa Diyos.',
    },
  },
  'gods-holiness': {
    en: {
      summary:
        'God’s holiness means He is completely pure, morally perfect, and set apart from everything flawed or broken—yet still invites us close through Jesus.',
      origin:
        'In Exodus 3, Moses took off his sandals before the burning bush. Later, Isaiah saw angels calling out “Holy, holy, holy” (Isaiah 6:3), deeply humbling yet cleansing Isaiah for service.',
      takeaway:
        'Knowing God is holy fills us with awe and motivates us to live cleanly and honestly.',
    },
    tgl: {
      summary:
        'Ang kabanalan ng Diyos ay nangangahulugang Siya ay ganap na malinis, perpekto, at walang bahid ng kasamaan—pero malapit pa rin Niya tayong tinatanggap dahil kay Jesus.',
      origin:
        'Sa Exodo 3, hinubad ni Moises ang sandalyas niya sa harap ng nagliliyab na halaman. Nakita rin ni Isaias ang mga anghel na sumisigaw ng “Banal, banal, banal” (Isaias 6:3).',
      takeaway:
        'Dahil banal ang Diyos, natututo tayong rumespeto sa Kaniya at mamuhay nang malinis.',
    },
  },
  'gods-presence': {
    en: {
      summary:
        'God’s presence is the reassuring reality that He is actually with you right now—not distant in the sky, but near to guide and comfort you.',
      origin:
        'In the Old Testament, God’s presence dwelled in the tabernacle and temple. Then Jesus arrived as “Emmanuel—God with us” (Matthew 1:23), and now His Spirit lives directly inside believers.',
      takeaway:
        'You are never truly alone—wherever you step today, God is already there with you.',
    },
    tgl: {
      summary:
        'Ang presensya ng Diyos ay ang totoong realidad na kasama mo Siya ngayon—hindi Siya malayo, kundi malapit para gumabay at magbigay ng lakas.',
      origin:
        'Noon, nananahan ang presensya Niya sa tabernakulo at templo. Pagdating ni Jesus, tinawag Siyang “Emmanuel—ang Diyos ay kasama natin” (Mateo 1:23), at ngayon ay nananahan na ang Espiritu Niya sa bawat mananampalataya.',
      takeaway:
        'Hinding-hindi ka tunay na nag-iisa—saan ka man magpunta ngayon, kasama mo ang Diyos.',
    },
  },
  'jesus-cross': {
    en: {
      summary:
        'The Cross is the centerpiece of Christian faith—where Jesus voluntarily took the punishment for human sin so we could be forgiven and brought back to God.',
      origin:
        'Old Testament sacrifices foreshadowed it for centuries (Isaiah 53). It happened on a real Friday outside Jerusalem when Jesus gave His life and declared, “It is finished” (John 19:30)—paid in full.',
      takeaway:
        'Whenever you doubt your worth, look at the cross and remember how much Jesus paid to have you with Him.',
    },
    tgl: {
      summary:
        'Ang krus ang sentro ng pananampalatayang Kristiyano—dito kusang inako ni Jesus ang parusa ng kasalanan natin para mapatawad tayo at makabalik sa Diyos.',
      origin:
        'Ipinahiwatig na ito noon sa mga sakripisyo sa Lumang Tipan (Isaias 53). Natupad ito nang ialay ni Jesus ang buhay Niya sa Jerusalem at sabihing “Natapos na!” (Juan 19:30)—bayad na ang lahat.',
      takeaway:
        'Kapag nagdududa ka sa halaga mo, tingnan mo ang krus at alalahanin kung gaano ka kamahal ni Jesus.',
    },
  },
  'good-shepherd': {
    en: {
      summary:
        'Jesus calls Himself the Good Shepherd because He knows His followers by name, feeds them spiritually, guides them gently, and even risked His life to protect them.',
      origin:
        'David wrote Psalm 23 out of his own experience caring for sheep in Israel’s hills. Centuries later, Jesus stepped up in John 10:11 and said directly, “I am the good shepherd.”',
      takeaway:
        'A sheep does not have to know the whole map—it just needs to stay close to the Shepherd.',
    },
    tgl: {
      summary:
        'Tinawag ni Jesus ang Sarili Niya na Mabuting Pastol dahil kilala Niya tayo sa pangalan, ginagabayan nang maayos, at inialay pa ang buhay Niya para protektahan tayo.',
      origin:
        'Isinulat ni David ang Awit 23 mula sa karanasan niya bilang pastol. Pagkalipas ng maraming taon, sinabi ni Jesus sa Juan 10:11, “Ako ang mabuting pastol.”',
      takeaway:
        'Hindi kailangan ng tupa na kabisaduhin ang buong daan—kailangan lang niyang sumunod malapit sa Pastol.',
    },
  },
  'word-of-god': {
    en: {
      summary:
        'The Bible is God’s inspired, living message to humanity—teaching us who He is, lighting our path, and feeding our souls with truth.',
      origin:
        'Written over roughly 1,500 years by around 40 authors guided by the Holy Spirit (2 Timothy 3:16), Scripture forms one unified story pointing straight to Jesus Christ.',
      takeaway:
        'Reading even a few verses each day slowly reshapes your perspective and gives you steady wisdom.',
    },
    tgl: {
      summary:
        'Ang Bibliya ay ang buhay na mensahe ng Diyos sa atin—nagtuturo kung sino Siya, nagbibigay ng liwanag sa daan, at nagpapalakas ng kaluluwa.',
      origin:
        'Isinulat ito sa loob ng mahigit 1,500 taon ng mga 40 manunulat na ginabayan ng Banal na Espiritu (2 Timoteo 3:16), na bumubuo ng isang magandang kuwento tungkol kay Jesus.',
      takeaway:
        'Kahit ilang talata lang ang basahin mo araw-araw, unti-unti nitong inaayos ang isip at puso mo.',
    },
  },
  truth: {
    en: {
      summary:
        'Biblical truth is not just facts or opinions—it is anchored in God’s unchanging reality and ultimately in Jesus Himself, who frees people from lies.',
      origin:
        'Jesus stood before His followers in John 8:32 and promised the truth sets people free. Later in John 14:6, He said plainly, “I am the way, the truth, and the life.”',
      takeaway:
        'In a noisy world full of confusing opinions, measure everything against God’s steady Word.',
    },
    tgl: {
      summary:
        'Ang katotohanan sa Bibliya ay hindi lang opinyon—nakabase ito sa hindi nagbabagong Salita ng Diyos at kay Jesus Mismo na nagpapalaya sa tao.',
      origin:
        'Sinabi ni Jesus sa Juan 8:32 na ang katotohanan ang magpapalaya sa atin, at sa Juan 14:6 ay sinabi Niyang “Ako ang daan, ang katotohanan, at ang buhay.”',
      takeaway:
        'Sa dami ng opinyon sa paligid ngayon, gawin mong batayan ang malinaw na Salita ng Diyos.',
    },
  },
  righteousness: {
    en: {
      summary:
        'Righteousness means being in right standing with God and living fairly—received first as a gift through Jesus, then lived out honestly every day.',
      origin:
        'Right back in Genesis 15:6, God credited Abraham’s faith as righteousness. The New Testament reveals how God gives Christ’s righteousness to everyone who believes (2 Corinthians 5:21).',
      takeaway:
        'You stand right with God because of what Jesus did, which frees you to do what is right out of gratitude.',
    },
    tgl: {
      summary:
        'Ang katuwiran (righteousness) ay ang pagiging maayos at katanggap-tanggap sa harap ng Diyos—unang tinatanggap bilang regalo kay Jesus, tapos isinasabuhay araw-araw.',
      origin:
        'Sa Genesis 15:6 pa lang, itinuring na ng Diyos na matuwid si Abraham dahil sa pananampalataya niya. Sa Bagong Tipan, ipinakita na ibinibigay ng Diyos ang katuwiran ni Cristo sa mga sumasampalataya (2 Corinto 5:21).',
      takeaway:
        'Katanggap-tanggap ka sa Diyos dahil kay Jesus, kaya mas magaan nang gumawa ng tama bilang pasasalamat.',
    },
  },
};
