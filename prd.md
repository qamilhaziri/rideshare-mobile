# PRD · RideShare AAB · Java 2

**Kursi:** Programimi për Pajisje Mobile · Kolegji AAB  
**Pronari i projektit:** Qamil Haziri  
**Versioni:** 1.0 · MVP për ushtrime

## 1. Përdoruesi dhe problemi

Studentët që udhëtojnë drejt kampusit në Prishtinë duhet të gjejnë udhëtim në orar dhe të dinë paraprakisht nëse ka vende të lira. Studentët shoferë duan t'i paraqesin nisjen dhe vendet e tyre. Përpara zgjidhjes, përdoruesit mund të kërkojnë ndihmë në grupe mesazhesh, të përdorin transport publik ose taksi. Ky përshkrim është hipoteza fillestare e projektit; nuk paraqitet si rezultat i intervistave të dokumentuara.

## 2. Hipoteza e vlerës

Nëse RideShare u jep studentëve listë mobile të udhëtimeve, detaje të qarta dhe kërkesë për vend me përgjigje nga shoferi, atëherë ata mund ta koordinojnë udhëtimin më lehtë. Përfitimi do të vlerësohet duke provuar rrjedhën me studentë; kursimi i kohës ose i parave nuk është matur ende.

## 3. Rrjedha kryesore

1. Përdoruesi hap listën publike të udhëtimeve.
2. Hap një udhëtim dhe sheh nisjen, destinacionin, orën, vendtakimin dhe vendet e lira.
3. Udhëtari hyn me GitHub dhe dërgon kërkesë për vend.
4. Shoferi hyn dhe pranon ose refuzon kërkesën.
5. Udhëtari sheh përgjigjen dhe njoftimin; pranimi ul numrin e vendeve të lira.

## 4. Kufijtë e MVP-së

**Brenda:** listë dhe detaje udhëtimesh; hyrje me GitHub dhe role shofer/udhëtar; kërkesë për vend dhe përgjigje e shoferit; përditësim i gjendjes dhe njoftim; ruajtje e listës publike për lexim offline.

**Jashtë:** pagesa me kartelë, hartë/navigim GPS, chat brenda aplikacionit dhe vlerësime pas udhëtimit. Vendtakimi mund të shkruhet manualisht; vendndodhja lexohet vetëm pas lejes së përdoruesit dhe ky demonstrim nuk dërgon koordinata shoferit.

## 5. Kriteret e pranimit

- Vizitori mund të shohë listën publike dhe detajet kur databaza është e arritshme.
- Një udhëtar i kyçur mund të krijojë maksimumi një kërkesë për udhëtim.
- Vetëm shoferi pronar mund t'i përgjigjet kërkesës së atij udhëtimi.
- Pranimi ul vendet vetëm një herë dhe nuk lejon numër negativ; dërgimi i përsëritur nuk krijon rezervim të dytë.
- Udhëtari mund ta shohë përgjigjen pranuar/refuzuar dhe njoftimin përkatës.
- Offline shfaqet kopja e fundit publike kur ekziston; veprimet që ndryshojnë të dhënat kërkojnë rrjet dhe nuk paraqiten si të kryera offline.

## 6. Të dhënat kryesore

`udhetimet(id, nisja, destinacioni, ora, vendtakimi, vende, shofer_id)`; `profilet(github_id, emri, roli)`; `udhetim_kerkesat(id, udhetim_id, udhetar_id, status)`; `njoftimet(id, pranues_id, kerkesa_id, pergjigje, krijuar_me, lexuar_me)`. Databaza e projektit është PostgreSQL në Neon. Shembujt e seed-it janë të dhëna fiktive për laborator.

## 7. Supozimet dhe rreziqet për t'u verifikuar

- Supozim: udhëtarët dhe shoferët do të përdorin listën e përbashkët në vend të kërkimit vetëm në mesazhe.
- Rrezik: përdoruesit mund të mos kenë besim te njerëz që nuk i njohin personalisht. Duhet provuar rrjedha me përdorues dhe të mblidhet feedback; nuk kemi intervista të dokumentuara në këtë PRD.
- Kufizim teknik: përgjigjet përditësohen me lexime periodike nga serveri, jo me push-notification garantuar në çast.
