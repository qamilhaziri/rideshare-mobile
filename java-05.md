# RideShare — Java 5 · Hyrja dhe lejet

## Çfarë ndërtova

Identiteti tregon kush është përdoruesi dhe në aplikacion merret nga sesioni i verifikuar i GitHub (`session.user.id`). Roli përcakton çfarë veprimesh mund të kryejë: projekti përdor `shofer` dhe `udhetar`. Pronësia përcakton cilat të dhëna i takojnë atij përdoruesi; për ndryshimin e orës, serveri krahason ID-në e shoferit në sesion me `shofer_id` të udhëtimit.

## Provat që bëra

### Prova 1: Hyrja pa sesion dhe route-i i autentikimit

**Hapat:** Nisa aplikacionin lokalisht, hapa `/panel` pa hyrë dhe kërkova `/api/auth/providers`.

**Pritshmëria:** Paneli të tregojë se kërkohet hyrja; endpoint-i i autentikimit të jetë i arritshëm dhe të listojë GitHub si provider.

**Vëzhgimi:** Të dyja kërkesat kthyen HTTP 200. Paneli shfaqi “Lista është publike. Për panelin hyr me llogarinë tënde GitHub.” Endpoint-i i provider-ave përmbante `github`. Nuk provova hyrjen interaktive, rifreskimin e sesionit apo daljen me kredenciale reale.

### Prova 2: Shoferi ndryshon vetëm udhëtimin e vet

**Hapat:** Kontrollova `aplikacioni/lib/lejet.ts` dhe `aplikacioni/app/panel/actions.ts` për verifikimin e rolit dhe pronësisë para ndryshimit të orës.

**Pritshmëria:** Vetëm profili me rolin `shofer` të mund të ndryshojë udhëtim ku `shofer_id` përputhet me ID-në e sesionit.

**Vëzhgimi:** Kodi kthen `ndaluar` nëse profili nuk është shofer dhe SQL `UPDATE` kufizohet nga `id`, `shofer_id` i profilit dhe roli `shofer`. Nuk e dërgova formularin me një llogari shoferi, prandaj ndryshimi real në databazë nuk është provuar.

### Prova 3: Ndryshimi i udhëtimit të dikujt tjetër refuzohet

**Hapat:** Shqyrtova kushtet në `ndryshoOren()` për të parë nëse një ID tjetër e udhëtimit mund të ndryshohet nga formulari.

**Pritshmëria:** Serveri të refuzojë ID-në që nuk i përket shoferit të sesionit dhe të mos përditësojë rreshtin.

**Vëzhgimi:** Kontrolli i pronësisë në SQL kërkon `shofer_id = ${p.id}` dhe rol `shofer`; funksioni raporton `ndaluar` kur nuk përditësohet asnjë rresht. Nuk e provova me sesion aktiv dhe nuk kontrollova të dhënat në Neon, ndaj nuk po pretendoj se një rresht konkret u ruajt i pandryshuar.

## Ku gjendet puna

Kodi është në `aplikacioni/`: `app/api/auth/[...nextauth]/route.ts`, `lib/auth.ts`, `lib/lejet.ts`, `app/panel/page.tsx` dhe `app/panel/actions.ts`. Demo publike në Vercel nuk kam publikuar.

## Çfarë mbetet për përmirësim

Kërkesa për vend është ende simulim; nuk krijon rezervim apo ulje reale të vendeve. Hapi vijues do të ishte ruajtja e rezervimeve me kontroll transaksional të vendeve dhe autorizim server-side.

## Ndihma nga AI

Përdora AI për të rregulluar strukturën e raportit dhe kontrollova vetë endpoint-et lokale pa sesion. Nuk përdora kredenciale reale GitHub ose Neon për provat e ndryshimit të udhëtimit.
