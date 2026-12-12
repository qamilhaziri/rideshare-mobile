# Java 3: Kartat dhe faqet

## Prova 1: Lista në telefon

**Hapat:** Nisa aplikacionin lokalisht dhe hapa faqen kryesore `/` në shfletues.

**Rezultati real:** Faqja ktheu HTTP 200, por shfaqi “Nuk u lidhëm me databazën. Provo përsëri.” Nuk pashë kartat e udhëtimeve, sepse Neon nuk është konfiguruar në këtë mjedis; prandaj nuk e verifikova paraqitjen në telefon.

## Prova 2: Detajet e kartës 2, zero vende dhe ID 99

**Hapat:** Hapa `/udhetimi/2`, `/udhetimi/3` dhe `/udhetimi/99` lokalisht.

**Rezultati real:** Të tria rrugët kthyen HTTP 200 me mesazhin se nuk u lidhën me databazën. Pa të dhënat e Neon-it nuk munda të verifikoj detajet, udhëtimin me zero vende ose përgjigjen Not Found për ID 99.

## Prova 3: Kërkesa dhe kthimi te lista

**Hapat:** Kontrollova nga kodi faqen e kërkesës dhe provova të hapja detajet e udhëtimit 2 lokalisht.

**Rezultati real:** Detajet shfaqën gabimin e lidhjes me databazën, kështu që kontrolli live i gjendjes nuk u ngarkua dhe nuk munda të dërgoja kërkesë. Kodi aktual përdor API për kërkesat dhe gjendjen, ndaj nuk po e quaj këtë simulim të provuar; as kthimi pas një kërkese nuk u testua.

## Përfundimi

Kontrollova që aplikacioni përgjigjet lokalisht, Rezultatet më sipër përshkruajnë atë që u shfaq realisht gjatë këtij kontrolli.
