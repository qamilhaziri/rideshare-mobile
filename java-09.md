# RideShare — Java 9 · Të preferuarat dhe gjendja optimiste

## Çfarë ndërtova
Shtova butonin “Ruaj te të preferuarat” në secilën kartë udhëtimi. Kur klikohet, pamja ndryshon menjëherë në “Duke ruajtur…” dhe pastaj në gjendjen e re. Serveri e ruan preferencën sipas ID-së së llogarisë GitHub; lista e preferuarave ngarkohet sërish nga Neon, prandaj duhet të mbetet edhe pas rifreskimit. Nëse serveri kthen gabim, butoni kthehet në gjendjen e mëparshme dhe shfaq mesazh me mundësi për ta provuar përsëri. Butoni çaktivizohet gjatë kërkesës, ndërsa çelësi unik në databazë dhe shkrimi idempotent parandalojnë rreshta të dyfishtë.

## Provat që bëra
### Prova 1: Ruajtja e suksesshme mbetet pas rifreskimit.
Hapat: hyj me GitHub, ruaj udhëtimin 1 te të preferuarat dhe rifreskoj listën. E pritur: zemra mbetet aktive sepse preferenca lexohet nga Neon. Aktualisht nuk e ekzekutova këtë provë me sesion GitHub dhe databazën Neon të konfiguruara; kodi dhe skema për këtë rrjedhë janë shtuar, por rezultati në mjedis të drejtpërdrejtë mbetet për t'u verifikuar.

### Prova 2: Gabimi i serverit nuk lë një sukses të rremë në ekran.
Hapat: provo ruajtjen kur API/databaza nuk është e disponueshme. E pritur: butoni kthehet në gjendjen para klikimit dhe shfaq “Ruajtja dështoi… provo përsëri”. Nuk e simulova dështimin real të serverit, ndaj kjo sjellje mbetet e paverifikuar në browser.

### Prova 3: Klikimet e përsëritura nuk krijojnë kopje.
Hapat: klikoj disa herë shpejt mbi butonin e të njëjtit udhëtim. E pritur: gjatë kërkesës butoni është i çaktivizuar, kështu nuk dërgohen kërkesa të tjera; edhe nëse kërkesa përsëritet, `PRIMARY KEY (github_id, udhetim_id)` dhe `ON CONFLICT DO NOTHING` nuk lejojnë kopje. Nuk e provova në browser; sjellja është e zbatuar në UI dhe në databazë, por kërkon verifikim manual.

## Ku gjendet puna
Skedarët kryesorë: `my-app/components/ButoniFavorit.tsx` (përditësimi optimist dhe rikthimi pas gabimit), `my-app/components/KartaUdhetimi.tsx`, `my-app/app/api/favoritet/route.ts` (API me autentikim), `my-app/app/page.tsx` (leximi i preferencave) dhe `my-app/schema-java09.sql` (tabela Neon). Demo nuk është publikuar.

## Çfarë mbetet për përmirësim
Kufizim: tabela e re duhet krijuar në Neon para përdorimit të funksionit. Hapi i ardhshëm është të ekzekutoj migrimin `schema-java09.sql` dhe të provoj tri rastet në browser me llogari testimi dhe databazën e lidhur.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)
Përdora AI për të shqyrtuar strukturën e projektit dhe për të implementuar UI optimiste, API-n dhe SQL. 