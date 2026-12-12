# RideShare — Java 11 · Njoftimet dhe angazhimi

## Çfarë shtova ndaj javës 10

Shtova njoftime brenda aplikacionit kur shoferi pranon ose refuzon kërkesën. Përshtata panelin e kërkesave që shoferi të zgjedhë njërën përgjigje. Njoftimi lidhet me kërkesën dhe udhëtimin, ruhet në Neon në të njëjtën përgjigje SQL dhe ka kufizim unik për kërkesë, kështu polling-u nuk krijon njoftime të përsëritura. Lista e njoftimeve tregon palexuar/lexuar dhe numrin e palexuar. Hapja e lidhjes shkon te kërkesa përkatëse dhe shënon njoftimin si të lexuar në server.

Java 10 vazhdon të furnizojë gjendjen e kërkesës dhe vendeve me polling. Këtë javë shtova shtresën e njoftimit dhe historinë e saj. Nuk implementova Web Push, i cili është zgjerim opsional.

## Përgatitja

Nuk i konfigurova ende të dhënat reale të provës. Para provave duhet ekzekutuar `my-app/schema-java11.sql` pas `schema-java10.sql`, pastaj përdoren një kërkesë dhe dy llogari testimi në sesione të ndara. ID-ja e udhëtimit dhe ID-ja e kërkesës nuk dihen ende, sepse nuk krijova rreshta testimi në Neon.

## Provat

 Pritshmëritë më poshtë bazohen në kodin e shtuar; rezultatet reale mbeten për t'u shënuar pas provës.

### Prova 1: Përgjigjja bëhet njoftim

- Hapat e planifikuar: krijo kërkesë me llogarinë udhëtare; si shofer pronar pranoje ose refuzoje.
- Pritshmëria: udhëtari sheh njoftimin e saktë me përgjigjen dhe lidhjen te udhëtimi/kërkesa. Pranimi gjithashtu ul vendet vetëm një herë.
- ID-ja e njoftimit, numri i palexuar dhe çfarë pashë: nuk u provuan, sepse nuk u krijuan të dhëna në Neon.
- Kërkesa e hapur dhe sjellja pas Refresh: nuk u provuan; njoftimi dhe përgjigjja janë të ruajtura në databazë sipas implementimit, por duhen verifikuar pas migrimit.

### Prova 2: Hapja dhe shënimi si i lexuar

- ID-ja e njoftimit dhe kërkesa e hapur: nuk u provuan.
- Numri i palexuar para/pas konfirmimit nga serveri: nuk u provua.
- Historia pas kthimit te lista dhe Refresh: nuk u provua; historia lexohet nga tabela `njoftimet`.
- Dështimi i shënimit si i lexuar: nuk e provova këtë skenar shtesë. Nëse PATCH dështon, ekrani raporton se njoftimi mbetet i palexuar; mund të hapet sërish nga lista për riprovim.

### Prova 3: Rilidhja pa njoftime të dyfishta

- ID-ja e kërkesës tjetër, dritarja offline dhe hapat: nuk u caktuan; duhet provuar me një kërkesë të re dhe Network → Offline vetëm në dritaren e udhëtarit.
- Pritshmëria pas rilidhjes dhe dy leximeve: njoftimi i ruajtur shfaqet, lidhja hap kërkesën përkatëse, dhe leximi i përsëritur nuk shton njoftim të dytë.
- Numri i rekordeve, ID-ja dhe alarmet reale: nuk u vëzhguan. Tabela ka `UNIQUE (kerkesa_id)` dhe funksioni ruan njoftimin vetëm gjatë kalimit nga `ne_pritje` në përgjigje.

## Prova me një hyrje tjetër

Nuk u bë provë me koleg. Parashikimi: udhëtari sheh vetëm njoftimet e llogarisë së vet; API-ja filtron sipas `pranues_id` nga sesioni. Skedarët përkatës janë `app/api/njoftimet/route.ts` dhe `components/Njoftimet.tsx`.

## Ku gjendet kodi dhe çfarë mbetet

- `my-app/components/Njoftimet.tsx` — lista e historisë dhe numri i palexuar.
- `my-app/components/GjendjaUdhetimit.tsx` — përgjigjja e shoferit dhe shënimi i njoftimit si i lexuar kur hapet kërkesa.
- `my-app/app/api/kerkesat/[id]/pergjigju/route.ts` — kontrolli i rolit/pronësisë dhe përgjigjja.
- `my-app/app/api/njoftimet/route.ts` — lexim sipas përdoruesit dhe PATCH për shënim si i lexuar.
- `my-app/app/udhetimi/[id]/page.tsx` — navigimi nga njoftimi te udhëtimi/kërkesa e saktë.
- `my-app/schema-java11.sql` — statusi `refuzuar`, tabela e njoftimeve dhe funksioni i përgjigjes.



## Zgjerime opsionale


## Ndihma nga AI (Artificial Intelligence — inteligjencë artificiale)

Përdora AI për të analizuar kërkesën dhe për të shtuar skemën, API-n, listën e njoftimeve dhe lidhjen te kërkesa. Kontrollova rrjedhën ekzistuese të sesionit, rolit dhe pronësisë në kod.

## Pas dorëzimit të parë — përditëso më vonë

Nuk është krijuar Issue për dorëzim; prandaj nuk ka link ose rezultat të kontrollit automatik. Shto komentin real dhe korrigjimet pasi të dorëzohet puna.
