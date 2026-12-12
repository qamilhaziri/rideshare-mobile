# RideShare — Java 12 · Validimi dhe siguria mobile

## Çfarë ndërtova

Forcova rrugën ekzistuese të përgjigjes së shoferit. API-ja kontrollon formatin dhe kufirin e ID-së para cast-it në `BIGINT`, merr përdoruesin nga sesioni dhe nuk pranon rol, pronar ose numër vendesh nga klienti. Funksioni në PostgreSQL kontrollon rolin shofer, pronësinë e udhëtimit dhe statusin e kërkesës; pastaj kyç kërkesën dhe udhëtimin, ul vendin vetëm kur është më i madh se zero dhe ndryshon statusin në të njëjtin funksion SQL. Përsëritja e së njëjtës kërkesë nuk ul vend tjetër. Dy kërkesa për një vend të fundit presin kyçjen e rreshtit të udhëtimit dhe vetëm e para mund ta ulë numrin. Kufizimi në databazë pengon edhe vlerat negative.

Fshehja ose çaktivizimi i butonit nuk mjafton: klienti mund ta anashkalojë UI-në dhe t'i dërgojë kërkesë drejtpërdrejt API-së. Kontrollet që japin leje dhe mbrojnë vendet janë në server dhe databazë.

## Përgatitja

Për provën reale duhet ekzekutuar `aplikacioni/schema-java12.sql` pas migrimeve të Javëve 10 dhe 11. Pastaj duhen udhëtim fiktiv me 2 vende dhe një kërkesë për rastin 1; për rastin 3, udhëtim tjetër me 1 vend e dy kërkesa në pritje nga udhëtarë të ndryshëm. Shoferi pronar dhe udhëtarët duhet të jenë në sesione të ndara.

## Provat që bëra
. Më poshtë janë skenarët dhe rezultatet që kodi synon; duhen plotësuar me vëzhgimet reale pas migrimit.

### Rasti 1 · Pranimi i vlefshëm

- ID-ja e udhëtimit/kërkesës dhe vendet para/pas: nuk u krijuan ose u matën në databazë.
- Veprimi dhe përgjigjja e pritshme: shoferi pronar pranon ID-në e kërkesës në pritje; API-ja kthen sukses, statusi bëhet `pranuar` dhe vendet kalojnë nga 2 në 1.
- Çfarë pa udhëtari pas rileximit: nuk u provua në browser.
- Përsëritja me të njëjtën ID: funksioni kthen `ishte_pranuar` dhe nuk duhet të ndryshojë më numrin; nuk u provua realisht.

### Rasti 2 · Serveri refuzon veprimin e palejuar

- Sesioni i udhëtarit: nuk e provova thirrjen e API-së me sesion udhëtari.
- Rezultati i pritur: API-ja kthen 403, pa ndryshim të statusit ose vendeve, sepse roli nuk është `shofer`. Shoferi tjetër gjithashtu refuzohet nga kontrolli i pronarit brenda funksionit SQL.
- Pa sesion: pritet 401 nga `profiliIm()`; ID e pavlefshme ose jashtë kufirit `BIGINT` refuzohet me 400 para SQL-së. Këto përgjigje nuk u provuan me kërkesa reale.

### Rasti 3 · Vendi i fundit, vetëm një fitues

- Udhëtimi me 1 vend dhe dy ID-të e kërkesave: nuk u krijuan në Neon.
- Dy thirrje pranimi njëkohësisht: nuk i nisa, ndaj nuk kam provë të mbivendosjes nga Network ose test.
- Rezultati i synuar nga databaza: një kërkesë `pranuar`, tjetra mbetet `ne_pritje`, dhe vendet bëhen 0. Rendi i kundërt mund të zgjedhë fitues tjetër, por nuk duhet të ndryshojë numrin total të pranimeve.
- Gjendja pas rileximit për dy udhëtarët: nuk u provua.

## Ku gjendet puna

- `aplikacioni/app/api/kerkesat/[id]/prano/route.ts` — validimi bazë i ID-së, sesioni dhe roli për rrugën ekzistuese të pranimit.
- `aplikacioni/app/api/kerkesat/[id]/pergjigju/route.ts` — e njëjta validim për rrugën e përgjigjes së Javës 11.
- `aplikacioni/lib/lejet.ts` — leximi i identitetit dhe rolit nga sesioni/databaza.
- `aplikacioni/schema-java12.sql` — kufizimi për vende jo negative dhe funksioni atomik që kontrollon rolin, pronarin, statusin dhe vendet.
- `aplikacioni/schema-java11.sql` — skema e kërkesave/njoftimeve që Java 12 e ruan.

Funksioni kyç SQL është `pergjigju_udhetim_kerkese`. Përgjigjja e shoferit, zbritja e vendit dhe njoftimi ekzistues ruhen në të njëjtin transaksion të PostgreSQL. Demo nuk është publikuar.

## Prova me kolegun

Nuk u bë provë me koleg. Për provën e planifikuar, kolegu do të zgjedhë një ID tjetër dhe një rend tjetër të kërkesave; parashikimi është që vetëm njëra nga dy kërkesat për vendin e fundit të pranohet. Funksioni që e mbron është `pergjigju_udhetim_kerkese` në `schema-java12.sql`.

## Kufizimi dhe përmirësimi

 Hapi i ardhshëm është të ekzekutoj migrimin, të krijoj vetëm të dhëna fiktive për tre rastet dhe të shënoj përgjigjet e serverit bashkë me gjendjen e Neon-it.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora AI për të analizuar rreziqet e validimit dhe të garës mes dy pranimeve, si dhe për të zbatuar migrimin dhe validimin e ID-së. Kontrollova kodin e Route Handler-ëve dhe të funksionit SQL; 

## Pas dorëzimit të parë

Nuk është krijuar Issue për dorëzim, prandaj nuk ka koment kontrolli ose korrigjime nga GitHub Actions. Pas dorëzimit, shto linkun e Issue-t dhe çfarë kaloi realisht.
