# RideShare · Java 13 · Performanca dhe auditimi mobile

## Pika e nisjes

- Faqja dhe skenari fiktiv: faqja kryesore `/` dhe udhëtimi 2.
- Pajisja ose emulimi, gjerësia, shfletuesi dhe versioni: nuk u përdor pajisje ose emulator gjatë këtij kontrolli; versioni i shfletuesit nuk u mat.
- Mënyra e nisjes, profili i rrjetit dhe gjendja e cache-it: aplikacioni lokal Next.js, rrjet normal; cache-i i browser-it nuk u mat.
- Problemi që pashë dhe çfarë parashikova: butoni i preferuar kishte `text-sm` dhe `py-2`, që sipas klasave CSS japin rreth 36px lartësi. Butonat e vegjël mund të jenë të vështirë për t'u prekur në telefon. Parashikova se lartësia minimale 44px dhe konturi i fokusit do ta bënin përdorimin me prekje e tastierë më të qartë.

## Matjet

 Matja më poshtë është llogaritje e lartësisë së synuar nga CSS-i, jo rezultat Lighthouse apo renderim i matur në pajisje. Para: butoni i preferuar `text-sm` (20px line-height + 16px padding = 36px); butonat e vendtakimit me tekst 16px dhe `py-2` (rreth 18px line-height + 16px padding = 34px). Pas: `min-height: 44px` për butona dhe fusha.

| Versioni | Commit | Metrika / njësia | Matja 1 · preferuari | Matja 2 · vendndodhja | Matja 3 · konfirmimi | Mediana |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Para | gjendja para ndryshimit | Lartësia e synuar nga CSS (px) | 36 | 34 | 34 | 34 |
| Pas | ndryshimet lokale, pa commit | Lartësia minimale nga CSS (px) | 44 | 44 | 44 | 44 |

Këto vlera krahasojnë vetëm madhësinë e synuar të kontrolleve. Ato nuk provojnë rezultat më të mirë Lighthouse ose kohë më të shpejtë ngarkimi.

## Ndryshimi

- Çfarë ndryshova dhe në cilin skedar: shtova `min-height: 44px` për butonat dhe fushat, dhe kontur 3px me hapësirë rreth fokusit të tastierës për lidhjet e kontrollet te `aplikacioni/app/globals.css`. Ndreqa edhe lidhjen “Provo përsëri” të faqes kryesore që të përdorë `Link` të Next.js te `aplikacioni/app/page.tsx`; kjo doli nga kontrolli ESLint.
- Çfarë tregojnë matjet dhe çfarë mund të ketë ndikuar në to: lartësia e llogaritur e kontrolleve u rrit nga mediana 34px në minimum 44px. Kjo vjen nga rregulli CSS; nuk është matje e performancës së rrjetit ose e renderimit.
- Lidhja e provës ose e pamjes pa të dhëna personale: nuk u krijua pamje ose link prove.

## Rasti 1 · Lista mbërrin më shpejt

- Filtri që provova dhe detajet që u hapën: hapa `/` dhe `/udhetimi/2` në serverin lokal. Të dyja kërkesat kthyen HTTP 200, por faqet shfaqën “Nuk u lidhëm me databazën. Provo përsëri.” Neon nuk ishte konfiguruar, kështu që nuk arrita të filtroj listën ose të hap detajet e udhëtimit. Nuk u mat shpejtësia me Lighthouse.

## Rasti 2 · Pamja mbetet e qëndrueshme

- Pamja në telefon dhe çfarë ndodhi me butonin gjatë ngarkimit: nuk e hapa në telefon/emulator. Nga kodi, butonat e veprimit çaktivizohen gjatë dërgimit (`disabled`/`dukeVepruar`); CSS tani u cakton minimum 44px dhe fokus të dukshëm. Qëndrueshmëria vizuale dhe gjendja gjatë ngarkimit nuk u provuan në shfletues.

## Rasti 3 · Optimizimi ruan saktësinë


- Çfarë ndodhi kur riprovova veprimin dhe kur hapa një llogari tjetër: nuk u provua me llogari, sepse nuk pati veprim të suksesshëm për t'u riprovuar.


## Dorëzimi

- Lidhja e Issue-t, pasi ta hapësh: nuk hapa Issue.
- Çfarë korrigjova, nëse kërkoi korrigjim kontrolli: ende nuk mora rezultat të kontrollit automatik për Java 13.
