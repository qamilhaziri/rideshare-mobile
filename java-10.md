# RideShare — Java 10 · Sinkronizimi në kohë reale

## Çfarë ndërtova

Shtova rrjedhën e ruajtur të kërkesave për udhëtim. Udhëtari krijon një kërkesë me llogarinë e vet GitHub; shoferi pronar e sheh dhe mund ta pranojë. Pranimi ndryshon statusin dhe ul vendet në një funksion PostgreSQL që bllokon rreshtat përkatës, prandaj i njëjti pranim nuk duhet t'i ulë vendet dy herë. Ekrani lexon gjendjen nga serveri çdo 5 sekonda, pa Refresh manual. Gjatë ndërprerjes mban vlerat e fundit dhe tregon “Po rilidhemi”; pas rikthimit të rrjetit lexon menjëherë përsëri.

Ndryshe nga Java 9, ku ndryshimi optimist ruante preferencën e vetë përdoruesit, këtu dy sesione lexojnë të njëjtën gjendje të përbashkët nga Neon dhe pranimi kontrollohet në server.

## Përgatitja e provës
 Para provës duhet ekzekutuar `my-app/schema-java10.sql` pasi të jenë krijuar `profilet` dhe `udhetimet`. Pastaj duhet caktuar një udhëtim fiktiv me 2 vende dhe `shofer_id` të llogarisë testuese të shoferit. Përdoren dy llogari GitHub testimi, secila në sesion të ndarë (p.sh. dritare normale dhe private); nuk duhen ndarë fjalëkalimet.

## Provat që bëra

 Prandaj më poshtë shënoj pritshmëritë nga implementimi dhe çfarë duhet verifikuar realisht.

### Prova 1: Kërkesa mbërrin te shoferi

- Hapat për provë: me udhëtarin dërgo kërkesë te udhëtimi me 2 vende; lëre ekranin e shoferit hapur të paktën 5 sekonda.
- Çfarë prisja: kërkesa ruhet në `udhetim_kerkesat`; shoferi e sheh “Në pritje” pas rileximit automatik; vendet mbesin 2.
- Çfarë pa realisht shoferi dhe udhëtari: nuk u provua në dy ekrane.
- Ku e verifikova ruajtjen: ende nuk e verifikova në Neon. Tabela e re ruan kërkesat, por prova reale kërkon ekzekutimin e migrimit.

### Prova 2: Pranimi përditëson të dy ekranet

- Hapat për provë: shoferi pranon kërkesën; të dy ekranet presin rileximin. Pastaj provo sërish të njëjtin pranim dhe provo një kërkesë tjetër kur vendet janë 0.
- Rezultati i pritur: statusi bëhet `pranuar`, vendet kalojnë nga 2 në 1, dhe të dy përdoruesit shohin të njëjtën gjendje pa rifreskim manual. Pranimi i përsëritur kthen “ishte_pranuar” pa ndryshuar vendet; kërkesa e re me 0 vende refuzohet.
- Çfarë pashë realisht te të dy përdoruesit: nuk u provua në browser.
- Kodi përkatës: `prano_udhetim_kerkese` në `my-app/schema-java10.sql` dhe `app/api/kerkesat/[id]/prano/route.ts`.

### Prova 3: Ndërprerja dhe rilidhja

- ID-ja e udhëtimit të dytë, dritarja offline dhe mënyra e provës: nuk u caktuan ende; provohet me një udhëtim tjetër me 2 vende dhe DevTools → Network → Offline vetëm në sesionin e udhëtarit.
- Pamja e fundit gjatë ndërprerjes: nuk u vëzhgua realisht; komponenti ruan gjendjen e fundit dhe shfaq paralajmërimin “Po rilidhemi”.
- Pas rilidhjes: nuk u vëzhgua realisht; leximi i radhës kërkohet menjëherë kur browser-i sinjalizon rrjetin online.

## Ku gjendet puna

- `my-app/components/GjendjaUdhetimit.tsx` — UI, kërkesa/pranimi, polling 5 sekonda dhe gjendja offline.
- `my-app/app/udhetimi/[id]/page.tsx` — vendos komponentin në faqen e udhëtimit.
- `my-app/app/api/udhetimet/[id]/gjendja/route.ts` — lexim i gjendjes sipas rolit/pronësisë.
- `my-app/app/api/udhetimet/[id]/kerkesa/route.ts` — ruajtje e kërkesës së udhëtarit.
- `my-app/app/api/kerkesat/[id]/prano/route.ts` — pranim vetëm nga shoferi.
- `my-app/schema-java10.sql` — tabela e kërkesave dhe pranimi atomik.

Demo nuk është publikuar. Linku i demonstrimit nuk është i disponueshëm.

## Prova me kolegun

Nuk u bë provë me koleg. Parashikimi për provën është që një sesion tjetër shoferi, që nuk zotëron udhëtimin, të mos mund ta pranojë kërkesën; API-ja merr identitetin nga sesioni dhe funksioni SQL krahason `shofer_id` me shoferin e kyçur.

## Çfarë mbetet për përmirësim

Migrimi duhet ekzekutuar dhe duhet konfiguruar një udhëtim prove me pronarin e duhur para se rrjedha të përdoret. Mbeten për t'u bërë tri provat me dy llogari, duke regjistruar ID-të fiktive dhe vëzhgimet reale. Polling-u çdo 5 sekonda është i thjeshtë, por nuk është transmetim push si SSE/WebSocket.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora AI për të shqyrtuar kërkesat dhe për të ndërtuar API-n, migrimin SQL dhe komponentin me polling. Kontrollova rrugët e autentikimit/pronësisë në kod;

## Pas dorëzimit të parë — përditëso më vonë

Ende nuk është krijuar Issue për dorëzim, prandaj nuk ka link, commit të kontrolluar nga bot-i apo rezultat kontrolli. Pas dorëzimit, shto këtu komentin real dhe korrigjimet e kërkuara.
