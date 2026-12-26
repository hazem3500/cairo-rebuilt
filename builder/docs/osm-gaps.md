# What OpenStreetMap is missing here

Written by `npm run build` from OpenStreetMap as of 2026-12-01. Fixing these in OSM itself (with
your own knowledge or a survey, never copied from Google or other maps) improves every map built on OSM; this
one picks it up on its next rebuild. Start at https://www.openstreetmap.org and press Edit.

## Building heights by district

Add `building:levels` (floors above ground) or `height` (metres) to buildings you know.

| District | Mapped buildings | With a height or floor count |
| --- | ---: | ---: |
| Gezira | 173 | 8 (5%) |
| Zamalek | 602 | 54 (9%) |
| Manial and Roda Island | 469 | 29 (6%) |
| Downtown (Khedival Cairo) | 571 | 63 (11%) |
| Garden City | 425 | 19 (4%) |
| Abdeen | 93 | 0 (0%) |
| Bulaq | 1959 | 17 (1%) |
| Islamic Cairo | 4112 | 6 (0%) |
| Sayyida Zeinab | 2602 | 20 (1%) |
| Dokki and Agouza | 5850 | 108 (2%) |
| Ramses and Azbakeya | 964 | 41 (4%) |
| Nazlet El-Semman | 509 | 36 (7%) |
| Haram and Faisal | 71 | 1 (1%) |
| Giza Plateau | 98 | 0 (0%) |
| Rest of the map | 168 | 46 (27%) |
| Old Cairo, Fustat and Roda's south | 2943 | 330 (11%) |
| Muqattam | 300 | 0 (0%) |
| Manshiyat Nasir and the quarries | 134 | 0 (0%) |
| Northern Cemetery (City of the Dead) | 2841 | 1 (0%) |
| Mohandessin | 2414 | 119 (5%) |
| Giza, Imbaba and Omraneya | 4133 | 5 (0%) |

## Streets with the most frontage and no building outlines

Here the map invents plain blocks. Drawing the real buildings along these streets in OSM replaces them.

| Street | Invented blocks | An OSM way of it |
| --- | ---: | --- |
| Teraa Al Maryotia Street | 407 | [w174482632](https://www.openstreetmap.org/way/174482632) |
| Nahya Street | 299 | [w30082312](https://www.openstreetmap.org/way/30082312) |
| Talal Mohamed Saad Allah Street | 246 | [w29219947](https://www.openstreetmap.org/way/29219947) |
| Al Bahr Al Aazam Street | 225 | [w30071168](https://www.openstreetmap.org/way/30071168) |
| Tersa Street | 168 | [w361896231](https://www.openstreetmap.org/way/361896231) |
| Yaser Rezq Axis | 152 | [w174698876](https://www.openstreetmap.org/way/174698876) |
| Al Adawy Selim Street | 141 | [w30080745](https://www.openstreetmap.org/way/30080745) |
| Al Ahram Street | 127 | [w24893834](https://www.openstreetmap.org/way/24893834) |
| Teraa Al Mansoureya Street | 118 | [w930597936](https://www.openstreetmap.org/way/930597936) |
| Al Kordy Street | 117 | [w688603711](https://www.openstreetmap.org/way/688603711) |
| Al Mansoureya Road | 109 | [w680506126](https://www.openstreetmap.org/way/680506126) |
| Gamal Al Din Al Bana Street | 107 | [w51996684](https://www.openstreetmap.org/way/51996684) |
| Teraa Tersa Street | 101 | [w680119441](https://www.openstreetmap.org/way/680119441) |
| Ali Ibn Abi Taleb Street | 100 | [w687326825](https://www.openstreetmap.org/way/687326825) |
| Teraa Al Zomor Street | 97 | [w38284622](https://www.openstreetmap.org/way/38284622) |
| 26th July Street | 96 | [w174550363](https://www.openstreetmap.org/way/174550363) |
| Doctor Mohamed Fouad Saeid Street | 89 | [w30081020](https://www.openstreetmap.org/way/30081020) |
| Gamal Abd Al Naser Axis | 88 | [w690729675](https://www.openstreetmap.org/way/690729675) |
| Ramsis Street | 85 | [w28848135](https://www.openstreetmap.org/way/28848135) |
| w689991897 | 83 | [w689991897](https://www.openstreetmap.org/way/689991897) |
| Teraa Nasar Street | 79 | [w681044466](https://www.openstreetmap.org/way/681044466) |
| Al Nasr Road | 75 | [w55356698](https://www.openstreetmap.org/way/55356698) |
| w753826594 | 74 | [w753826594](https://www.openstreetmap.org/way/753826594) |
| Magra Al Eyoun Street | 72 | [w55356198](https://www.openstreetmap.org/way/55356198) |
| Salah Salem Street | 69 | [w28864715](https://www.openstreetmap.org/way/28864715) |

## Street names

18741 named street pieces: 47 have no Arabic name (`name` or `name:ar`), 24 have no English one (`name:en`).

A few without English names:

- سلم الشرابية [w28831144](https://www.openstreetmap.org/way/28831144)
- متجه الي شارع فيصل [w53621537](https://www.openstreetmap.org/way/53621537)
- حارة علي الجارم [w701260737](https://www.openstreetmap.org/way/701260737)
- كوبري مشاه ارض اللواء [w849454058](https://www.openstreetmap.org/way/849454058)
- سلم غمره [w894992098](https://www.openstreetmap.org/way/894992098)
- بداية محور عمرو بن عاص -طريق الدائري- [w1253280852](https://www.openstreetmap.org/way/1253280852)
- الطريق الصحراوي [w1353651179](https://www.openstreetmap.org/way/1353651179)
- الطريق الثاني [w1354368127](https://www.openstreetmap.org/way/1354368127)
- طريق جانبي مخصص لموقف بولاق الدكرور [w1385735655](https://www.openstreetmap.org/way/1385735655)
- دوران الي شارع خالد امين [w1455111832](https://www.openstreetmap.org/way/1455111832)
- شارع القادريه [w1456962750](https://www.openstreetmap.org/way/1456962750)
- شارع مصطفى المصري [w1457135720](https://www.openstreetmap.org/way/1457135720)
- نازلة مسجد الشافعي [w1496938746](https://www.openstreetmap.org/way/1496938746)
- طريق موقف بولاق الدكرور [w1497889315](https://www.openstreetmap.org/way/1497889315)
- سلم البالون [w1532459071](https://www.openstreetmap.org/way/1532459071)

## Mosques with no minaret mapped

126 mosques have no minaret in OSM, so the map guesses one at a corner. Map it as a node or a
small way with `man_made=tower` + `tower:type=minaret` (and a `height` if you know it).

- Mosque of Ahmed Ibn Tulun [r74081](https://www.openstreetmap.org/relation/74081)
- Mosque Al HakIm Bi Amr Allah [r445498](https://www.openstreetmap.org/relation/445498)
- Mosque Of Al Nasser Mohammad Ibn Qalaun [r446129](https://www.openstreetmap.org/relation/446129)
- Amr Ibn Al-As [r1399806](https://www.openstreetmap.org/relation/1399806)
- Abu Al-Dahab Mosque [r15921523](https://www.openstreetmap.org/relation/15921523)
- Madrasa and Khanqa of Sultan Barquq [r16821945](https://www.openstreetmap.org/relation/16821945)
- Sulayman Pasha Mosque [r16841663](https://www.openstreetmap.org/relation/16841663)
- Ahmad Katkhuda mosque [r16919817](https://www.openstreetmap.org/relation/16919817)
- Al-Tala'ee Mosque [r17770431](https://www.openstreetmap.org/relation/17770431)
- Hussein Mosque [w24748791](https://www.openstreetmap.org/way/24748791)
- Chaar Hachamaim Synagogue [w28828010](https://www.openstreetmap.org/way/28828010)
- Sultan Alzahir Bebars Mosque [w28848324](https://www.openstreetmap.org/way/28848324)
- Al-Sultan Farg Bin Barquq Mosque [w29418247](https://www.openstreetmap.org/way/29418247)
- Sayyeda Nefissah Mosque [w29418456](https://www.openstreetmap.org/way/29418456)
- Mosque of Sultan al-Muayyad [w29973662](https://www.openstreetmap.org/way/29973662)
- Mosque of Amir Al-Tunbugha Al-Mardidini [w29973697](https://www.openstreetmap.org/way/29973697)
- Blue Mosque [w29973707](https://www.openstreetmap.org/way/29973707)
- El-Sayeda Zeinab Mosque [w29974177](https://www.openstreetmap.org/way/29974177)
- Al-Aqmar Mosque [w34204833](https://www.openstreetmap.org/way/34204833)
- Al-Fakahani Mosque [w34205430](https://www.openstreetmap.org/way/34205430)

## Street level

A street-level view reads what each street, tree, lamp and shop is from OSM tags. Where they are missing the map draws the
class default (a width by street class, no sidewalks, no trees, no lamps). Adding them from a survey or your own knowledge
(never from Google or other maps) is what makes a street look like itself.

### Streets: width, lanes and sidewalks

Of 1031 named primary, secondary and tertiary street pieces (528 km), 941 (460 km) have neither `width` nor `lanes`, and 949 (471 km) have no `sidewalk` tag (`both`, `left`, `right`, `no` or `separate`; a mapped `highway=footway` + `footway=sidewalk` also works). Longest without width or lanes:

| Street | Km | An OSM way of it |
| --- | ---: | --- |
| Teraa Al Maryotia Street (شارع ترعه المريوطية) | 16.3 | [w174482632](https://www.openstreetmap.org/way/174482632) |
| Gamal Al Din Al Bana Street (شارع جمال الدين البنا) | 10.8 | [w51996684](https://www.openstreetmap.org/way/51996684) |
| Port Said Street (شارع بورسعيد) | 10.5 | [w24943211](https://www.openstreetmap.org/way/24943211) |
| Ramsis Street (شارع رمسيس) | 9.9 | [w11138522](https://www.openstreetmap.org/way/11138522) |
| Al Ahram Street (شارع الاهرام) | 9.8 | [w24893834](https://www.openstreetmap.org/way/24893834) |
| 26th July Street (شارع 26 يوليو) | 9.2 | [w11138519](https://www.openstreetmap.org/way/11138519) |
| Al Sudan Street (شارع السودان) | 8.8 | [w25007400](https://www.openstreetmap.org/way/25007400) |
| Kornish Al Nil Street (شارع كورنيش النيل) | 8.7 | [w24869131](https://www.openstreetmap.org/way/24869131) |
| Tersa Street (شارع ترسا) | 6.8 | [w361896231](https://www.openstreetmap.org/way/361896231) |
| Talal Mohamed Saad Allah Street (شارع طلال محمد سعد الله) | 6.8 | [w29219947](https://www.openstreetmap.org/way/29219947) |
| Gamal Abd Al Naser Axis (محور جمال عبد الناصر) | 6.6 | [w690729675](https://www.openstreetmap.org/way/690729675) |
| Al Mansoureya Road (طريق المنصورية) | 5.7 | [w680506126](https://www.openstreetmap.org/way/680506126) |
| Nahya Street (شارع ناهيا) | 5.5 | [w30082312](https://www.openstreetmap.org/way/30082312) |
| Kafr Taharmas Road (طريق كفر طهرمس) | 5.5 | [w192490609](https://www.openstreetmap.org/way/192490609) |
| Kaabesh Road (طريق كعبيش) | 5.3 | [w46899031](https://www.openstreetmap.org/way/46899031) |

Across all 26812 street pieces: 671 have a `surface`, 1122 a `lit=yes`, 3414 are one way. Cobbled and paved lanes in the old city have almost no `surface` tag.

### Trees, lamps, places and doors by district

Mapped nodes only (`natural=tree`, `highway=street_lamp`, shops and amenities, `entrance=*`). A real street has far more.

| District | Buildings | Trees | Street lamps | Places | Entrances |
| --- | ---: | ---: | ---: | ---: | ---: |
| Gezira | 171 | 0 | 118 | 35 | 1 |
| Zamalek | 604 | 0 | 124 | 247 | 3 |
| Manial and Roda Island | 469 | 0 | 0 | 138 | 8 |
| Downtown (Khedival Cairo) | 1272 | 26 | 0 | 260 | 2 |
| Garden City | 667 | 15 | 0 | 78 | 0 |
| Abdeen | 2327 | 56 | 0 | 42 | 10 |
| Bulaq | 8255 | 55 | 81 | 38 | 5 |
| Islamic Cairo | 20514 | 678 | 0 | 178 | 138 |
| Sayyida Zeinab | 8681 | 20 | 0 | 94 | 20 |
| Dokki and Agouza | 10770 | 344 | 0 | 409 | 36 |
| Ramses and Azbakeya | 16961 | 132 | 37 | 186 | 14 |
| Nazlet El-Semman | 18156 | 357 | 0 | 449 | 28 |
| Haram and Faisal | 39638 | 0 | 33 | 349 | 0 |
| Giza Plateau | 571 | 0 | 0 | 15 | 5 |
| Rest of the map | 8092 | 36 | 0 | 37 | 21 |
| Old Cairo, Fustat and Roda's south | 9127 | 1265 | 51 | 78 | 247 |
| Muqattam | 4072 | 0 | 0 | 13 | 0 |
| Manshiyat Nasir and the quarries | 2572 | 13 | 0 | 2 | 0 |
| Northern Cemetery (City of the Dead) | 5196 | 119 | 0 | 17 | 0 |
| Mohandessin | 4312 | 46 | 10 | 81 | 0 |
| Giza, Imbaba and Omraneya | 25995 | 81 | 0 | 190 | 22 |

### Places without names

699 of 2936 mapped places (bank, fuel, shop, cafe, mosque, health, ...) have no name, and 733 more have no Arabic name (`name:ar`). A few metro stations without an English name: [n13481565297](https://www.openstreetmap.org/node/13481565297), [n13481579124](https://www.openstreetmap.org/node/13481579124), [n13484506020](https://www.openstreetmap.org/node/13484506020), [n13484506021](https://www.openstreetmap.org/node/13484506021), [n13484506022](https://www.openstreetmap.org/node/13484506022), [n13484506023](https://www.openstreetmap.org/node/13484506023), [n13484506024](https://www.openstreetmap.org/node/13484506024), [n13484506025](https://www.openstreetmap.org/node/13484506025), [n13484506026](https://www.openstreetmap.org/node/13484506026), [n13484506027](https://www.openstreetmap.org/node/13484506027), [n13484506028](https://www.openstreetmap.org/node/13484506028).

## Buildings on open forecourts

These centres sat on open ground or a landmark apron we keep clear (`corrections/forecourts.json`). The build drops them; fixing the outline or `building` tag in OSM when the place is built is better.

| OSM | Forecourt |
| --- | --- |
| [r10671997](https://www.openstreetmap.org/relation/10671997) | mogamma-forecourt |
| [r10671998](https://www.openstreetmap.org/relation/10671998) | arab-league-forecourt |
| [w28845672](https://www.openstreetmap.org/way/28845672) | arab-league-forecourt |
| [w686194642](https://www.openstreetmap.org/way/686194642) | mogamma-forecourt |
| [w768018731](https://www.openstreetmap.org/way/768018731) | nile-ritz-forecourt |
| [w768018733](https://www.openstreetmap.org/way/768018733) | nile-ritz-forecourt |
| [w768018735](https://www.openstreetmap.org/way/768018735) | nile-ritz-forecourt |
| [w769798822](https://www.openstreetmap.org/way/769798822) | mogamma-forecourt |
| [w769798828](https://www.openstreetmap.org/way/769798828) | mogamma-forecourt |
| [w769798829](https://www.openstreetmap.org/way/769798829) | mogamma-forecourt |
| [w769798831](https://www.openstreetmap.org/way/769798831) | mogamma-forecourt |
| [w769798835](https://www.openstreetmap.org/way/769798835) | mogamma-forecourt |
| [w769798836](https://www.openstreetmap.org/way/769798836) | mogamma-forecourt |
| [w1232691603](https://www.openstreetmap.org/way/1232691603) | museum-corniche-open |
| [w1232691604](https://www.openstreetmap.org/way/1232691604) | museum-corniche-open |
| [w1233811516](https://www.openstreetmap.org/way/1233811516) | museum-corniche-open |
| [w1233811518](https://www.openstreetmap.org/way/1233811518) | museum-corniche-open |
| [w1233811536](https://www.openstreetmap.org/way/1233811536) | museum-corniche-open |
| [w1233811537](https://www.openstreetmap.org/way/1233811537) | museum-corniche-open |
| [w1233811538](https://www.openstreetmap.org/way/1233811538) | museum-corniche-open |
| [w1233811539](https://www.openstreetmap.org/way/1233811539) | museum-corniche-open |
| [w1233811540](https://www.openstreetmap.org/way/1233811540) | museum-corniche-open |

## Tagging slips

`min_height` at or above `height` (the map reads the height as the part's own):

- [w1426176186](https://www.openstreetmap.org/way/1426176186)
- [w1426176187](https://www.openstreetmap.org/way/1426176187)
- [w1426176241](https://www.openstreetmap.org/way/1426176241)
- [w1426176242](https://www.openstreetmap.org/way/1426176242)
- [w1426176243](https://www.openstreetmap.org/way/1426176243)
- [w1426176244](https://www.openstreetmap.org/way/1426176244)
- [w1426176245](https://www.openstreetmap.org/way/1426176245)
- [w1426176246](https://www.openstreetmap.org/way/1426176246)
- [w1426176247](https://www.openstreetmap.org/way/1426176247)
- [w1426176248](https://www.openstreetmap.org/way/1426176248)
- [w1426176249](https://www.openstreetmap.org/way/1426176249)
- [w1426176250](https://www.openstreetmap.org/way/1426176250)
- [w1426176251](https://www.openstreetmap.org/way/1426176251)
- [w1426176252](https://www.openstreetmap.org/way/1426176252)
- [w1426176253](https://www.openstreetmap.org/way/1426176253)
- [w1426176254](https://www.openstreetmap.org/way/1426176254)
- [w1426176255](https://www.openstreetmap.org/way/1426176255)
- [w1426176256](https://www.openstreetmap.org/way/1426176256)
- [w1426176257](https://www.openstreetmap.org/way/1426176257)
- [w1426176258](https://www.openstreetmap.org/way/1426176258)
- [w1426176259](https://www.openstreetmap.org/way/1426176259)
- [w1426176260](https://www.openstreetmap.org/way/1426176260)
- [w1426176261](https://www.openstreetmap.org/way/1426176261)
- [w1426176262](https://www.openstreetmap.org/way/1426176262)
- [w1426176263](https://www.openstreetmap.org/way/1426176263)
- [w1426176264](https://www.openstreetmap.org/way/1426176264)
- [w1426176265](https://www.openstreetmap.org/way/1426176265)
- [w1426176266](https://www.openstreetmap.org/way/1426176266)
- [w1426176267](https://www.openstreetmap.org/way/1426176267)
- [w1426176268](https://www.openstreetmap.org/way/1426176268)
- [w1426176269](https://www.openstreetmap.org/way/1426176269)
- [w1426176270](https://www.openstreetmap.org/way/1426176270)

## The old city: Al-Azhar, Al-Muizz and Bab Zuweila

- **Al Azhr Street and Gawhar Al Qa'ed Street are the same road mapped twice at the Al-Muizz crossing.** From the Al-Azhar bridge ramp to the crossing with Al-Muizz Street (120 m), the eastbound carriageway is mapped as two overlapping ways: `w897964300` (Al Azhr Street) and the first segment of `w24748900` (Gawhar Al Qa'ed Street). East of the crossing both carriageways (`w24748900`, `w705125322`) are Gawhar Al Qa'ed, so the game names the crossing Gawhar Al Qa'ed too. If the road is Al-Azhar Street there on the ground, rename or merge the ways in OSM; this map follows OSM. ([w897964300](https://www.openstreetmap.org/way/897964300), [w24748900](https://www.openstreetmap.org/way/24748900))
- **An Al-Muizz name on a lane that is not Al-Muizz Street.** Tagged `name=شارع المعز لدين الله`, but it is a short lane 200 m west of the street (see corrections/old-city.json). Give it its own name or remove the tag. ([w706331861](https://www.openstreetmap.org/way/706331861))
- **Al-Muizz Street south of Al-Azhar has no width, surface or lit tags.** Three pedestrian ways with no `width`, `surface` or `lit`. The game draws it 6 m wide on setts; a surveyed `width` and `surface=paving_stones` or `sett` would replace the guess. ([w1296528790](https://www.openstreetmap.org/way/1296528790), [w1296528789](https://www.openstreetmap.org/way/1296528789), [w28831600](https://www.openstreetmap.org/way/28831600))
- **Bakeries near Bab Zuweila are unnamed.** OSM has two bakeries near Bab Zuweila and Al-Azhar (`n4483440400`, 260 m from the gate; `n4483440399`, 300 m) and both have no name. Add `name` and `name:ar` from a visit. ([n4483440400](https://www.openstreetmap.org/node/4483440400), [n4483440399](https://www.openstreetmap.org/node/4483440399))
- **No koshary shop is mapped within 1 km of Bab Zuweila or Al-Azhar.** The nearest ones in OSM are `w98244300` (Reda Macaroni, 2 km west, `cuisine=koshary`), `n6554665286` (Koshary Goha) and `n7245672388` (Koshary El Moemen) near Ataba, 2 km north-west. Shops in the old city that sell koshary are not tagged `cuisine=koshary`; add the tag where you know one.
