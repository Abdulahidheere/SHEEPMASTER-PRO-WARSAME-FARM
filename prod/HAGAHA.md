# SheepMaster Pro: Hagaha rakibidda

## 1. Backend (Supabase)
1. Account ka samee supabase.com, kadib **New project**.
2. **SQL Editor** > ku dheji dhammaan `supabase/schema.sql` > **Run** (hal mar oo keliya).
3. **Authentication** > settings-ka sign-up > **dami "Allow new users to sign up"**.
4. **Authentication > Users > Add user**: samee email iyo password qof kasta (calaamadee "Auto confirm").
5. **SQL Editor**: fur `supabase/add_user.sql`, beddel email, magac iyo door, kadib Run. Adigu noqo `admin`.

## 2. Ku xir appka
Fur `web/config.js`, geli **Project URL** iyo **anon / publishable key** (Project Settings > API).
**Weligaa ha gelin `service_role` ama secret key.**

## 3. Internetka geli
Folder-ka `web` oo keliya geli adeeg HTTPS leh, tusaale Netlify (app.netlify.com/drop, jiid folder-ka) ama Cloudflare Pages.

## 4. Ku rakib qalabka
- **Android:** Chrome ku fur link-ga > menu > **Install app** / **Add to Home screen**.
- **Windows:** Edge ama Chrome > calaamadda **Install** ee ciwaanka dhinaciisa.
- Marka ugu horreysa internet ayaa loo baahan yahay si aad u gasho. Kadib offline ayuu shaqeynayaa.
- **APK ama Windows package:** ku geli link-ga pwabuilder.com. (Weli lama tijaabin.)

## Doorarka
| Door | Wuxuu beddeli karaa | Wuxuu arki karaa oo keliya |
|---|---|---|
| admin (Maamule) | wax walba, oo ay ku jiraan shaqaalaha | |
| worker (Shaqaale) | xoolaha, dhalmada, caafimaadka, quudinta, kaydka | |
| vet (Dhakhtar) | xoolaha, dhalmada, caafimaadka | |
| finance (Xisaabiye) | maaliyadda, quudinta, kaydka | xoolaha |

## Offline iyo sync
- Wax kasta qalabka ayaa marka hore lagu keydiyaa, kadibna waa la diraa marka internet yimaado (appka oo furan).
- Haddii laba qof isku diiwaan beddelaan, **kan ugu dambeeya ee la diro ayaa guuleysta**.
- Laba qof oo offline ah waxay isku Tag siin karaan laba neef. Hubiya.
- Ha ka bixin (Sign out) adigoo leh xog "sugaya".
- Kaydka qalabku waa xaddidan yahay (qiyaastii 5MB). Ku filan beer yar ama dhexdhexaad ah.

## Xogtii hore
Appkii hore: Dejinta > La deg kaydka. Appka cusub: admin ahaan gal > Dejinta > Soo celi.

## Marka aad faylasha beddesho
`web/sw.js` ku beddel `sheepmaster-v1` una beddel `v2`, `v3`... si qalabku u qaataan nuqulka cusub.

## Ogow
Qorshaha bilaashka ah ee Supabase wuu hakin karaa mashruuc aan muddo la isticmaalin. Hubi shuruudaha hadda, oo mar mar la deg backup.

## Astaamaha cusub (v2)
- **Database:** isticmaal `supabase/setup_all.sql` (faylkii hore ee schema.sql oo aad orodsiisay ha ahaadee, waa lagu cusboonaysiiyaa). Marka hore beddel email-lada hoose.
- **Miisaanka / bogga neefka:** Xoolaha > riix lambarka (tag).
- **Dhalmo:** geli "Nayl lab ah" iyo "Nayl dhaddig ah"; naylaha waa la abuurayaa.
- **Iib:** bogga neefka > Iibi neefkan (maamulaha oo keliya).
- **Shilin:** Dejinta > Lacagta Shilin > geli sarrifka.
- **QR:** Xoolaha > Sawir QR-ka.
- **Sawir:** qiyaastii 150–300 sawir ayaa qalabka ku filan; ka badan waxay buuxin karaan kaydka.
- **WhatsApp / SMS:** Digniinaha > badhanka. Adiga ayaa dirtay; si toos ah uma baxaan.
- **Kaydka Drive:** haddii aad hore u dhigtay script-ka, ku beddel `backup-drive.gs` cusub.

## Astaamaha v3
- **Mar kale orodsii `supabase/setup_all.sql`** (beddel email-lada hoose), kadib geli faylasha `web` ee cusub.
- **Isku-dhal:** digniintu waxay ku shaqeysaa oo keliya haddii hooyada iyo aabaha la qoray.
- **Muddada daawada:** maalmaha ka qaado dhakhtar xoolaad ama qoraalka daawada. Appku ma qiyaaso.
- **Deymaha:** bogga Deymaha > **+ Bixin** si aad u qorto qayb. Marka haraagu eber noqdo deyntu way xirmaysaa.
- **Faa'iidada neefka:** cuntada iyo mushaharka waa qiyaas (hoos eeg). Kharashka daawada si toos ah uguma darmo Maaliyadda.
- **Taariikhda isbeddelka:** nuqulka Supabase oo keliya; maamulaha ayaa arka. Isbeddelka offline wuxuu qoraa waqtiga la diray.
- **Excel:** keydi "CSV UTF-8" (faylka .xlsx toos looma akhriyo).

## Cuntada iyo mushaharka neefka (v4)
- Cunto: qiimaha ku qoran **Quudinta**. Mushahar: Maaliyadda > Kharash > **Mushahar**.
- Kharash kasta si siman ayaa loogu qaybiyaa neefafka joogay maalintaas.
- Kooxda quudinta haddaad ku qorto Wan, Lax ama Nayl, kooxdaas oo keliya ayaa loo qaybiyaa; wax kale = dhammaan.
- Neef aan lahayn taariikh dhalasho ama soo iibsi waxaa loo tiriyaa inuu mar walba joogay.
- Database-ka wax cusub looma baahna haddii aad v3 SQL-ka orodsiisay.

## Password (v5)
- **Beddel:** Dejinta > Beddel furaha sirta (internet ayaa loo baahan yahay).
- **Illaaway:** bogga gelitaanka, qor email-ka, riix **Ma illowday furaha?**
- **Si uu link-gu u shaqeeyo:** Supabase > Authentication > URL Configuration, ku qor ciwaanka appkaaga **Site URL** iyo **Redirect URLs**.
- Email-ka Supabase ee bilaashka ah wuu xaddidan yahay. Haddii uusan imaan, maamuluhu ha ka caawiyo Supabase dashboard.

## Android, iPhone iyo kombiyuutar (v6)
- Android: Chrome > ⋮ > Install app.
- iPhone: **Safari** > Share > Add to Home Screen. Ka dib mar walba ka fur icon-ka, halkaasna ka gal (login).
- Dhammaan: xogta offline waxay baxdaa marka appku furan yahay oo internet jiro, ama marka xigta ee la furo.
- Ha tirtirin appka ama xogta browser-ka inta wax "sugaya" yihiin.

## Qof aan email lahayn (v7)
1. Authentication > Users > Add user. Email ahaan geli lambarka oo leh koodhka dalka + `@phone.example.com`,
   tusaale `252612345678@phone.example.com` (ha qorin `+` ama eber hore). Calaamadee Auto confirm.
2. Door sii (`add_user.sql` ama `setup_all.sql`) adigoo isticmaalaya isla qoraalkaas.
3. Qofku appka wuxuu ku qorayaa `252612345678` iyo password.
Password illaaway (maamulaha, SQL Editor):
    update auth.users set encrypted_password = extensions.crypt('FURAHA-CUSUB', extensions.gen_salt('bf'))
    where email = '252612345678@phone.example.com';

## Password dib u dejin SMS (v8)
Waxay u baahan tahay adeeg SMS oo lacag leh (tusaale Twilio). Weli laguma tijaabin Supabase dhab ah.
1. Supabase > Authentication > Providers > **Phone**: daar oo geli adeegga SMS-ka.
2. Qofka lambarka ku gala, ku dar lambarkiisa (SQL Editor, hubi lambarka si taxaddar leh):
       update auth.users set phone = '252612345678', phone_confirmed_at = now()
       where email = '252612345678@phone.example.com';
3. `web/config.js`: `sms: true`, kadib mar kale geli website-ka.
Haddii lambar khaldan la geliyo, qofka lambarkaas leh ayaa furi kara akoonka.
