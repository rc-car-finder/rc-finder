'use strict';
/* id = wird live durchsucht; km = Luftlinie ab Hannover-Mitte (nur Laeden bis 100 km); call = Status nicht bestaetigt; Stand 30.12.2026 */
const LADEN = [
  { n: 'Georg Brüdern', area: 'flug', km: 7, ort: 'Hannover', adr: 'Thea-Bähnisch-Weg 8, 30657 Hannover', online: 1, web: 'https://www.georgbruedern.de/', info: 'Heute vor allem Hydraulik für Bagger-Modelle. Laden laut Firmenauskunft seit 2017 zu, nur noch Versand. Der Shop möchte nicht automatisch durchsucht werden, bitte direkt auf der Website schauen.' },
  { n: 'RC-Speedparts Modellbau Hannover', km: 6, adr: 'Am Mittelfelde 10, 30519 Hannover', tel: '0511 2607270', web: 'https://www.rc-speedparts.de/', call: 1, info: 'RC-Cars und Teile. Ein Verzeichnis nennt auch Salzburger Str. 19a. Die Website war zuletzt nicht erreichbar.' },
  { id: 'metz', n: 'Modellbau Metz', km: 28, ort: 'Bad Münder', adr: 'Gewerbepark Rahlmühle 13, 31848 Bad Münder', web: 'https://www.modellbau-metz.com/', info: 'Großes Sortiment: RC-Cars, Flugmodelle, Ersatzteile, Elektronik.' },
  { n: 'Modell-Center Hildesheim', km: 28, adr: 'Bahnhofsallee 25, 31134 Hildesheim', tel: '05121 7035858', call: 1, info: 'RC-Modelle, vor allem Flug.' },
  { n: 'Modellbau Urban', km: 35, adr: 'Bahnhofstraße 21, 29221 Celle', tel: '05141 26754', call: 1, info: 'Modellbau. Ein Verzeichnis nennt auch Schuhstr. 13.' },
  { n: 'RC Fundgrube Peine', km: 37, adr: 'Kleiststraße 7, 31224 Peine', tel: '0173 1551975', web: 'https://www.rc-fundgrube-peine.de/', info: 'Neu- und Gebrauchtware: RC-Autos, Flugzeuge, Helis, Schiffe. Fr 14:30–18:30, Sa 10–14 Uhr, sonst nach Absprache.' },
  { n: 'Hempel Modellflugwelt', km: 55, adr: 'Bankplatz 2, 38100 Braunschweig', tel: '0531 2424555', web: 'https://modellflugwelt.de/', call: 1, info: 'Flugmodelle, Drohnen, auch Traxxas. Mo–Fr 10–13 und 14–18, Sa 10–16 Uhr laut Verzeichnis.' },
  { id: 'f3x', n: 'Artur’s Modellbau-Shop', area: 'flug', km: 56, ort: 'Braunschweig', adr: 'Alte Salzdahlumer Straße, 38124 Braunschweig', web: 'https://www.f3x.de/', info: 'Segelflug und Elektroflug: Servos, Motoren, Regler, Akkus, Propeller.' },
  { n: 'Martin König Modellbau', km: 58, adr: 'Holtershausen 7, 37574 Einbeck', tel: '05561 5491', call: 1, info: 'Modellbau-Fachgeschäft.' },
  { n: 'Mini Grand Prix Modellbau', km: 67, adr: 'Alte Heerstraße 20, 38644 Goslar', web: 'https://www.minigrandprix.de/', call: 1, info: 'Vor allem Automodelle, RC unklar.' },
  { n: 'CMC Christians Modellsport Center', km: 71, adr: 'Siegfried-Ehlers-Str. 7, 38440 Wolfsburg', tel: '05361 26700', call: 1, info: 'RC-Modellsport. Die frühere Shop-Adresse führt inzwischen auf eine fremde Seite, vermutlich geschlossen.' },
  { n: 'Lürig Hobby und Modellbau', km: 76, adr: 'Neustadt 10, 37154 Northeim', tel: '05551 61966', call: 1, info: 'Basteln und Modellbau.' },
  { n: 'Ambos Modellbau', km: 80, adr: 'Stembergstraße 4, 32760 Detmold', call: 1, info: 'Modellbau, RC unklar.' },
  { n: 'RC-Netshop', km: 81, adr: 'Ulmenweg 8, 29525 Uelzen', tel: '0581 2084557', call: 1, info: 'RC-Modellbau. Website nicht mehr erreichbar.' },
  { n: 'Toschi’s Modellbau-Shop', km: 81, adr: 'Neuenhäuser Straße 2a, 38458 Velpke', call: 1, info: 'Modellbau, RC unklar.' },
  { n: 'Axel’s Modellbau Shop', km: 83, adr: 'Bleekstraße 19, 37194 Bodenfelde', call: 1, info: 'Modellbau, RC unklar.' },
  { n: 'Modellbau Paradies', km: 83, adr: 'Haselhorst 42, 29413 Diesdorf', call: 1, info: 'Modellbau, RC unklar.' },
  { n: 'RC Repair', km: 88, adr: 'Ziegelstraße 68a, 33609 Bielefeld', web: 'https://rcrepair.de/', info: 'Reparatur und Service für RC-Modelle.' },
  { id: 'rbc', n: 'Renn Buggy Center', km: 90, ort: 'Bielefeld', adr: 'Heeper Str. 76, 33607 Bielefeld', web: 'https://renn-buggy-center-shop.de/', info: 'RC-Car-Fachgeschäft mit Werkstatt. Mo–Fr 14:30–18:30, Sa 10–16 Uhr.' },
  { n: 'Speed Control Parts', km: 93, adr: 'Dunlopstraße 47, 33689 Bielefeld', web: 'https://www.speedcontrolparts.de/', call: 1, info: 'Traxxas- und Arrma-Teile, Online-Shop. Ob Abholung geht, bitte fragen.' },
  { n: 'Hobby Center', km: 93, adr: 'Maschmühlenweg 40, 37081 Göttingen', tel: '0551 48284', call: 1, info: 'Modellbau und Spielwaren.' },
  { n: 'Modellbau Heers', km: 99, adr: 'Georg-Wulf-Straße 13, 28199 Bremen', tel: '0421 54988486', call: 1, info: 'Mo, Di, Do, Fr 10–13 und 15–18, Sa 10–13 Uhr laut Verzeichnis.' },
  { id: 'livehobby', n: 'Live-Hobby', area: 'flug' }, { id: 'woh', n: 'World of Heli', area: 'flug' }, { id: 'rctech', n: 'RCTech', area: 'auto' }, { id: 'kleinkram', n: 'RC-Kleinkram', area: 'auto' }, { id: 'tonisport', n: 'Tonisport', area: 'auto' }, { id: 'berlinski', n: 'Berlinski' }, { id: 'dedition', n: 'D-Edition' }, { id: 'vicasso', n: 'vicasso24', area: 'auto' },
  { id: 'lindinger', n: 'Lindinger (AT)' }, { id: 'voltmaster', n: 'Voltmaster' }, { id: 'hoellein', n: 'Höllein', area: 'flug' }
];
