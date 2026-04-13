"""Seed data for the UWV Innovatie Hub.

Alle events zijn echt en geverifieerd via WebFetch op 2026-04-08 uit publieke
agenda's: DevOpsDays, KubeCon, Open Source Summit Europe, PostgreSQL Conference
Europe, Pakhuis de Zwijger, Digitale Overheid, ECP, iBestuur, VNG, ICTU, Trimbos,
Movisie, Het Nieuwe Instituut, Emerce, Devoxx, React Summit, Erasmus University.

Geen verzonnen titels, geen verzonnen learnings. Events zijn standaard niet aan
een persoon toegewezen — teamleden koppelen zichzelf via "Bewerken" in de app.

Run:
    python -m app.seed
"""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import SessionLocal, init_db
from app.models import Event, EventStatus, Person, Track
from app.models.initiative import Initiative, InitiativeStatus


# ===== Mensen — UWV Innovatie Hub team =====
PEOPLE = [
    ("Julia Beckmann",      "#6366f1"),
    ("Anninka van Burken",  "#0ea5e9"),
    ("Bart Corsten",        "#14b8a6"),
    ("Liz Derks",           "#22c55e"),
    ("Rick Hagendijk",      "#f97316"),
    ("Yeb Havinga",         "#ec4899"),
    ("Madou Jansen",        "#f43f5e"),
    ("Janita Kers",         "#8b5cf6"),
    ("Nienke Klumper",      "#06b6d4"),
    ("Kai Knauf",           "#84cc16"),
    ("Matea Krvavac",       "#eab308"),
    ("Sander Rijs",         "#f59e0b"),
    ("Thomas Vedder",       "#d946ef"),
    ("Fauve Wevers",        "#10b981"),
    ("Iris Wilbrink",       "#3b82f6"),
]


# ===== Tracks =====
TRACKS = [
    {
        "name": "Versterken van mentale gezondheid",
        "slug": "mentale-gezondheid",
        "color": "#ec4899",
        "sort_order": 0,
        "description": "Hoe we de mentale gezondheid van burgers en collega's versterken.",
        "keywords": [],
    },
    {
        "name": "Op maat gemaakte dienstverlening",
        "slug": "op-maat-dienstverlening",
        "color": "#14b8a6",
        "sort_order": 1,
        "description": "Aanbieden van dienstverlening die past bij de individuele situatie van de burger.",
        "keywords": [],
    },
    {
        "name": "Mensgericht werken door automatisering",
        "slug": "mensgericht-werken",
        "color": "#6366f1",
        "sort_order": 2,
        "description": "Ruimte creëren voor mensgericht werken door automatisering en vereenvoudiging.",
        "keywords": [],
    },
]


# ===== Events =====
# Velden: title, track, date, location, url, description (kort: type + waarom)
EVENTS: list[dict] = [
    # ============================================================
    # MENSGERICHT WERKEN — engineering / cloud / data / AI / dev
    # ============================================================
    {
        "title": "Conversion 2026",
        "topics": ["conversie", "experimentatie", "A/B testing", "data-driven"],
        "track": "mensgericht-werken",
        "date": "2026-04-09",
        "location": "Pakhuis de Zwijger, Amsterdam",
        "url": "https://www.conversion.emerce.nl/",
        "description": "1-daags congres over conversie-optimalisatie en experimentatiecultuur — data-gedreven verbeteren van digitale producten.",
    },
    {
        "title": "B2B Digital",
        "topics": ["B2B", "e-commerce", "digitale strategie"],
        "track": "mensgericht-werken",
        "date": "2026-05-07",
        "location": "LantarenVenster, Rotterdam",
        "url": "https://www.b2bdigital.emerce.nl/",
        "description": "1-daags congres over digitale strategie en e-commerce voor B2B-organisaties.",
    },
    {
        "title": "E-commerce Live!",
        "topics": ["e-commerce", "retail", "marketing"],
        "track": "mensgericht-werken",
        "date": "2026-05-28",
        "location": "Beurs van Berlage, Amsterdam",
        "url": "https://www.ecommercelive.nl/",
        "description": "Meerdaags e-commerce congres met 2000+ professionals en 100+ sprekers over commerce-trends.",
    },
    {
        "title": "Digital Marketing Live!",
        "topics": ["marketing tech", "customer acquisition", "advertising"],
        "track": "mensgericht-werken",
        "date": "2026-05-29",
        "location": "Beurs van Berlage, Amsterdam",
        "url": "https://www.digitalmarketinglive.nl/",
        "description": "1-daags congres over customer acquisition en de razendsnelle evolutie van marketing-tech.",
    },
    {
        "title": "React Summit 2026",
        "topics": ["React", "frontend", "server components", "web performance"],
        "track": "mensgericht-werken",
        "date": "2026-06-12",
        "location": "Amsterdam",
        "url": "https://reactsummit.com/",
        "description": "Internationale React-conferentie — front-end engineering, server components en moderne web.",
    },
    {
        "title": "Google Analytics workshop",
        "topics": ["analytics", "tracking", "first-party data", "privacy"],
        "track": "mensgericht-werken",
        "date": "2026-06-18",
        "location": "B.Amsterdam, Amsterdam",
        "url": "https://www.googleanalytics.emerce.nl/",
        "description": "Workshop over server-side tracking en first-party data — meten zonder cookies van derden.",
    },
    {
        "title": "Immersive Tech Week 2026",
        "topics": ["VR", "AR", "XR", "AI", "spatial UX", "immersive storytelling"],
        "track": "mensgericht-werken",
        "date": "2026-06-23",
        "location": "Katoenhuis, Rotterdam",
        "url": "https://www.immersivetechweek.co/",
        "description": "3-daags festival (23-25 juni) — Europa's leidende immersive innovation event met 2500+ professionals over VR, AR, XR en AI.",
    },
    {
        "title": "CIIIC 2026",
        "topics": ["immersive", "IX", "creativity", "artistic development", "inclusivity"],
        "track": "mensgericht-werken",
        "date": "2026-04-16",
        "location": "Werkspoorkathedraal, Utrecht",
        "url": "https://www.ciiic.nl/events/ciiic-2026",
        "description": "1-daags event voor het immersive experience-veld — makers, onderzoekers en beleidsmakers ontmoeten elkaar in vijf thematische tracks.",
    },
    {
        "title": "Devoxx Belgium 2026",
        "topics": ["Java", "AI agents", "generatieve AI", "cloud-native", "developers"],
        "track": "mensgericht-werken",
        "date": "2026-10-05",
        "location": "Kinepolis, Antwerpen",
        "url": "https://devoxx.be/",
        "description": "5-daagse internationale developer-conferentie — AI agents, Java, cloud, generatieve AI.",
    },
    {
        "title": "Open Source Summit Europe 2026",
        "topics": ["open source", "Linux", "community", "governance"],
        "track": "mensgericht-werken",
        "date": "2026-10-07",
        "location": "Praag, Tsjechië",
        "url": "https://events.linuxfoundation.org/open-source-summit-europe/",
        "description": "Linux Foundation's grootste open-source conferentie van Europa (7-9 oktober).",
    },
    {
        "title": "PostgreSQL Conference Europe 2026",
        "topics": ["PostgreSQL", "databases", "vector search", "performance"],
        "track": "mensgericht-werken",
        "date": "2026-10-20",
        "location": "Valencia, Spanje",
        "url": "https://2026.pgconf.eu/",
        "description": "Het grootste Europese Postgres-event van het jaar (20-23 oktober) — vector search, performance, governance.",
    },
    {
        "title": "EDAY 2026",
        "topics": ["digitale strategie", "tech-trends", "media", "leiderschap"],
        "track": "mensgericht-werken",
        "date": "2026-11-05",
        "location": "Kromhouthal, Amsterdam",
        "url": "https://emerceeday.nl/",
        "description": "1-daags congres met 2000+ professionals over digitale strategie, tech-trends en media.",
    },
    {
        "title": "Website van het Jaar 2026",
        "topics": ["webdesign", "UX", "prijsuitreiking", "innovatie"],
        "track": "mensgericht-werken",
        "date": "2026-11-05",
        "location": "Kromhouthal, Amsterdam",
        "url": "https://websitevhjaar.nl/",
        "description": "Prijsuitreiking voor exceptioneel digitaal design en app-innovatie.",
    },
    {
        "title": "AI Live 2026",
        "topics": ["AI in productie", "generatieve AI", "use cases", "automatisering"],
        "track": "mensgericht-werken",
        "date": "2026-11-17",
        "location": "WTC Rotterdam",
        "url": "https://www.ai-live-event.nl/",
        "description": "1-daags congres over praktische AI-toepassingen, opkomende technologie en wat werkt in productie.",
    },

    # ============================================================
    # OP MAAT GEMAAKTE DIENSTVERLENING — govtech / Rules as Code
    # ============================================================
    {
        "title": "Voorbereidend stelseloverleg Stelsel Toegang",
        "topics": ["identity", "authenticatie", "machtiging", "BZK"],
        "track": "op-maat-dienstverlening",
        "date": "2026-04-08",
        "location": "Den Haag",
        "url": "https://www.digitaleoverheid.nl/evenementen/voorbereidend-stelseloverleg-stelsel-toegang/",
        "description": "Stelseloverleg over toegang tot publieke dienstverlening.",
    },
    {
        "title": "Week van Grip op Informatie",
        "topics": ["informatiehuishouding", "archivering", "gemeenten"],
        "track": "op-maat-dienstverlening",
        "date": "2026-04-09",
        "location": "Online & Den Haag",
        "url": "https://www.digitaleoverheid.nl/evenementen/week-van-grip-op-informatie/",
        "description": "Themaweek over informatiehuishouding in de overheid.",
    },
    {
        "title": "Nicpet netwerkbijeenkomst",
        "topics": ["privacy", "PETs", "samenwerking", "data"],
        "track": "op-maat-dienstverlening",
        "date": "2026-04-13",
        "location": "HSD Campus, Den Haag",
        "url": "https://www.digitaleoverheid.nl/evenementen/nicpet-netwerkbijeenkomst/",
        "description": "Nationaal Innovatiecentrum Privacy-Enhancing Technologies — netwerkbijeenkomst.",
    },
    {
        "title": "Testlab on Tour: de test voorbereiden",
        "topics": ["testen", "kwaliteit", "ICTU"],
        "track": "op-maat-dienstverlening",
        "date": "2026-04-16",
        "location": "Online (ICTU)",
        "url": "https://www.ictu.nl/agenda/testlab-on-tour-sessie-1-de-test-voorbereiden/",
        "description": "Online ICTU-werksessie over testen van overheidsdiensten.",
    },
    {
        "title": "Aanpak Levensgebeurtenissen — eerste rondetafelsessie",
        "topics": ["klantreis", "levensgebeurtenissen", "burgerdienstverlening"],
        "track": "op-maat-dienstverlening",
        "date": "2026-04-17",
        "location": "Belastingdienst De Knoop, Utrecht",
        "url": "https://www.ictu.nl/agenda/aanpak-levensgebeurtenissen-eerste-rondetafelsessie/",
        "description": "Rondetafel over hoe burgers ondersteund worden bij belangrijke levensgebeurtenissen.",
    },
    {
        "title": "SLM Connects: STACKIT",
        "topics": ["cloud", "soevereiniteit", "leveranciers"],
        "track": "op-maat-dienstverlening",
        "date": "2026-04-21",
        "location": "Den Haag",
        "url": "https://www.digitaleoverheid.nl/evenementen/slm-connects-stackit/",
        "description": "Praktische toepassingen van Europese cloudprovider STACKIT voor rijksorganisaties.",
    },
    {
        "title": "RADIO Wandeling: Van pennenlikkers tot notatikkers",
        "topics": ["historie", "ambtenarij", "Den Haag"],
        "track": "op-maat-dienstverlening",
        "date": "2026-04-23",
        "location": "Den Haag",
        "url": "https://www.digitaleoverheid.nl/evenementen/radio-wandeling-van-pennenlikkers-tot-notatikkers-2/",
        "description": "Historische wandeling door Den Haag met verhalen over hoe overheidswerk door de eeuwen heen veranderde.",
    },
    {
        "title": "Cursus Strategisch Management Beleidsverandering voor I-professional",
        "topics": ["cursus", "beleid", "IT-leiderschap"],
        "track": "op-maat-dienstverlening",
        "date": "2026-05-12",
        "location": "Online",
        "url": "https://www.digitaleoverheid.nl/evenementen/strategisch-management-in-beleidsverandering-voor-i-professional/",
        "description": "Cursus voor IT-professionals over hoe beleidsmakers werken — sterker positioneren in beleidstrajecten.",
    },
    {
        "title": "Open Geodag 2026",
        "topics": ["geo-data", "digital twins", "dataspaces", "standaarden"],
        "track": "op-maat-dienstverlening",
        "date": "2026-05-12",
        "location": "Prodentfabriek, Amersfoort",
        "url": "https://www.digitaleoverheid.nl/evenementen/open-geodag-2026/",
        "description": "Geonovum-event over digital twins, dataspaces en geo-standaarden.",
    },
    {
        "title": "ECP Deelnemersspecial: Investeren in digitale infrastructuur",
        "topics": ["infrastructuur", "AI compute", "investeringen"],
        "track": "op-maat-dienstverlening",
        "date": "2026-05-18",
        "location": "Den Haag",
        "url": "https://ecp.nl/agenda/ecp-deelnemersspecial-investeren-in-digitale-infrastructuur/",
        "description": "Strategisch debat over publieke digitale infrastructuur.",
    },
    {
        "title": "MijnServices Festival — Samen bouwen aan 1 overheidservaring",
        "topics": ["MijnZaken", "OBIS", "gedeelde diensten"],
        "track": "op-maat-dienstverlening",
        "date": "2026-05-28",
        "location": "De Woonindustrie, Nieuwegein",
        "url": "https://www.digitaleoverheid.nl/evenementen/mijnservices-festival/",
        "description": "VNG/BZK-festival rond een eenduidige overheidservaring voor burgers.",
    },
    {
        "title": "Symposium: De European Business Wallet",
        "topics": ["digitale identity", "EU", "wallet", "B2B"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-02",
        "location": "ECP, Utrecht",
        "url": "https://ecp.nl/agenda/symposium-de-european-business-wallet-het-fundament-voor-een-concurrerend-digitaal-bedrijfsleven/",
        "description": "EU-brede digitale identity/wallet-infrastructuur — voordelen, toepassingen en uitdagingen voor het bedrijfsleven.",
    },
    {
        "title": "RADIO Techpeditie naar Netcompany",
        "topics": ["digital wallet", "prototype", "Netcompany"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-04",
        "location": "Den Haag",
        "url": "https://www.digitaleoverheid.nl/evenementen/radio-techpeditie-naar-netcompany-den-haag/",
        "description": "Bezoek aan Netcompany, medebouwer van de Nederlandse Digitale Wallet prototype.",
    },
    {
        "title": "GovTech Day 2026 — De kracht van ecosystemen",
        "topics": ["govtech", "ecosystemen", "samenwerking"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-11",
        "location": "Provinciehuis Zuid-Holland, Den Haag",
        "url": "https://ibestuur.nl/events/govtechday-2026-de-kracht-van-ecosystemen",
        "description": "Dé Nederlandse GovTech-dag — overheid, markt, wetenschap en burgers.",
    },
    {
        "title": "Law, AI and Regulation (LAIR) Conference 2026",
        "topics": ["recht", "AI", "regulering", "Rules as Code"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-11",
        "location": "Erasmus University, Rotterdam",
        "url": "https://www.eur.nl/en/events/law-ai-and-regulation-lair-conference-2026-2026-06-11",
        "description": "2-daags academisch congres op het snijvlak van recht, AI en regulering — direct relevant voor Rules as Code.",
    },
    {
        "title": "Symposium: De menselijke wetgever",
        "topics": ["Rules as Code", "wetgeving", "digitale rechtsstaat", "Arre Zuurmond"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-12",
        "location": "Open Universiteit, Heerlen",
        "url": "https://www.digitaleoverheid.nl/evenementen/symposium-de-menselijke-wetgever/",
        "description": "Symposium met Arre Zuurmond over wetten die werken in de digitale rechtsstaat — kern Rules as Code.",
    },
    {
        "title": "DigiToegankelijk Roadshow Schiedam",
        "topics": ["WCAG", "toegankelijkheid", "training"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-12",
        "location": "Schiedam",
        "url": "https://www.digitaleoverheid.nl/evenementen/digitoegankelijk-roadshow-schiedam/",
        "description": "Praktische workshop over digitale toegankelijkheid voor overheidsproducten — handvatten en hands-on oefenen.",
    },
    {
        "title": "Overheid360° 2026",
        "topics": ["digitalisering", "informatiemanagement", "rijk"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-17",
        "location": "Jaarbeurs, Utrecht",
        "url": "https://www.digitaleoverheid.nl/evenementen/overheid360/",
        "description": "Nationaal congres over informatiemanagement en digitalisering voor ambtenaren.",
    },
    {
        "title": "CIO-dag 2026",
        "topics": ["I-leiderschap", "rijk", "strategie"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-24",
        "location": "Amare, Den Haag",
        "url": "https://www.digitaleoverheid.nl/evenementen/cio-dag-2026/",
        "description": "5e editie interbestuurlijke CIO/CDO-dag rond gedeelde digitale vraagstukken.",
    },
    {
        "title": "Congres: Samen versnellen met AI",
        "topics": ["AI in overheid", "implementatie", "beleid"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-25",
        "location": "Gooiland Events, Hilversum",
        "url": "https://www.digitaleoverheid.nl/evenementen/congres-samen-versnellen-met-ai/",
        "description": "Platform AI en Overheid + BZK — implementatie van AI in de Nederlandse publieke sector.",
    },
    {
        "title": "Dag van de Digitale Toegankelijkheid 2026",
        "topics": ["WCAG", "toegankelijkheid", "praktijk"],
        "track": "op-maat-dienstverlening",
        "date": "2026-06-25",
        "location": "Blue Billywig, Hilversum",
        "url": "https://www.digitaleoverheid.nl/evenementen/dag-van-de-digitale-toegankelijkheid/",
        "description": "Praktische implementatie van digitale toegankelijkheid in publieke dienstverlening.",
    },
    {
        "title": "Gedurfd Opdrachtgeverschap",
        "topics": ["leiderschap", "publiek opdrachtgeverschap", "durf"],
        "track": "op-maat-dienstverlening",
        "date": "2026-04-16",
        "location": "Pakhuis de Zwijger, Amsterdam",
        "url": "https://dezwijger.nl/programma/gedurfd-opdrachtgeverschap",
        "description": "Avondprogramma over moedig opdrachtgeverschap in de publieke sector.",
    },
    {
        "title": "VNG Jaarcongres 2026",
        "topics": ["gemeenten", "bestuur", "samenwerking"],
        "track": "op-maat-dienstverlening",
        "date": "2026-09-29",
        "location": "Achterhoek (Oost Gelre / Winterswijk)",
        "url": "https://vng.nl/nieuws/vng-jaarcongres-komt-in-2026-naar-de-achterhoek",
        "description": "2-daags gemeentelijk bestuurscongres met 2000+ deelnemers.",
    },
    {
        "title": "Nederland Digitaal Festival 2026",
        "topics": ["digitalisering", "beleid", "ecosysteem"],
        "track": "op-maat-dienstverlening",
        "date": "2026-11-18",
        "location": "Den Haag (ECP/SIDN)",
        "url": "https://ecp.nl/agenda/nederland-digitaal-festival-2026/",
        "description": "Eerste editie nationale top over digitalisering — brug tussen beleid en praktijk.",
    },
    {
        "title": "VNG Uitvoeringscongres 2026",
        "topics": ["gemeenten", "uitvoering", "dienstverlening"],
        "track": "op-maat-dienstverlening",
        "date": "2026-11-26",
        "location": "NBC Congrescentrum, Nieuwegein",
        "url": "https://www.vnguitvoeringscongres.nl/",
        "description": "Kerncongres rond gemeentelijke uitvoering en dienstverlening.",
    },

    # ============================================================
    # MENTALE GEZONDHEID — wellbeing / inclusie / samenleving
    # ============================================================
    {
        "title": "Doen wat nodig is",
        "topics": ["publieke verantwoordelijkheid", "debat", "samenleving"],
        "track": "mentale-gezondheid",
        "date": "2026-04-13",
        "location": "Pakhuis de Zwijger, Amsterdam",
        "url": "https://dezwijger.nl/programma/doen-wat-nodig-is",
        "description": "Avondprogramma over publieke verantwoordelijkheid en handelen.",
    },
    {
        "title": "Evan Osnos: Shadows of the American Dream",
        "topics": ["VS", "maatschappij", "lezing"],
        "track": "mentale-gezondheid",
        "date": "2026-04-13",
        "location": "Pakhuis de Zwijger, Amsterdam",
        "url": "https://dezwijger.nl/programma/evan-osnos-shadows-of-the-american-dream",
        "description": "Lezing van The New Yorker-journalist Evan Osnos over Amerikaanse maatschappij en welzijn.",
    },
    {
        "title": "Inspiratiebijeenkomst: Inclusief werkgeverschap",
        "topics": ["inclusie", "werk", "diversiteit"],
        "track": "mentale-gezondheid",
        "date": "2026-04-15",
        "location": "Zuidoost-Brabant",
        "url": "https://www.movisie.nl/agenda/inspiratiebijeenkomst-inclusief-werkgeverschap-0",
        "description": "Movisie-werksessie over inclusieve arbeidsmarktpraktijken.",
    },
    {
        "title": "Webinar: Leidraad Drugsvrije Sportverenigingen",
        "topics": ["verslavingspreventie", "sport", "Trimbos"],
        "track": "mentale-gezondheid",
        "date": "2026-04-15",
        "location": "Online (Trimbos-instituut)",
        "url": "https://www.trimbos.nl/actueel/agenda/webinar-leidraad-drugsvrije-sportverenigingen/",
        "description": "Trimbos-webinar over verslavingspreventie in sport-gemeenschappen.",
    },
    {
        "title": "Online kennisatelier: Veiligheid van vrouwen en lhbtiqa+",
        "topics": ["veiligheid", "vrouwen", "LHBTIQA+"],
        "track": "mentale-gezondheid",
        "date": "2026-04-20",
        "location": "Online (Movisie)",
        "url": "https://www.movisie.nl/agenda/online-kennisatelier-veiligheid-vrouwen-lhbtiqa-personen-openbare-ruimte",
        "description": "Online sessie over veiligheid van kwetsbare groepen in de openbare ruimte.",
    },
    {
        "title": "Hoe bouw je een vrijplaats?",
        "topics": ["cultuur", "community", "experiment"],
        "track": "mentale-gezondheid",
        "date": "2026-04-20",
        "location": "Pakhuis de Zwijger, Amsterdam",
        "url": "https://dezwijger.nl/programma/hoe-bouw-je-een-vrijplaats",
        "description": "Programma over het creëren van vrijplaatsen voor experiment en cultuur.",
    },
    {
        "title": "Het (niet) vervolgen van huiselijk geweld",
        "topics": ["justitie", "huiselijk geweld", "debat"],
        "track": "mentale-gezondheid",
        "date": "2026-04-20",
        "location": "Pakhuis de Zwijger, Amsterdam",
        "url": "https://dezwijger.nl/programma/het-niet-vervolgen-van-huiselijk-geweld",
        "description": "Debat over hoe huiselijk geweld door justitie wordt aangepakt.",
    },
    {
        "title": "Webinar: ggz-mantelzorgers ondersteunen als gemeente",
        "topics": ["ggz", "mantelzorg", "gemeenten"],
        "track": "mentale-gezondheid",
        "date": "2026-04-21",
        "location": "Online (Movisie)",
        "url": "https://www.movisie.nl/agenda/webinar-ggz-mantelzorgers-ondersteunen-gemeente",
        "description": "Movisie-webinar over gemeentelijke ondersteuning van ggz-mantelzorgers.",
    },
    {
        "title": "Webinar: SMR-medicatie",
        "topics": ["stoppen met roken", "medicatie", "preventie"],
        "track": "mentale-gezondheid",
        "date": "2026-04-23",
        "location": "Online (Trimbos-instituut)",
        "url": "https://www.trimbos.nl/actueel/agenda/webinar-smr-medicatie/",
        "description": "Trimbos-webinar over medicatie in stoppen-met-roken trajecten.",
    },
    {
        "title": "Participatielezing: De manosphere",
        "topics": ["gender", "sociologie", "lezing"],
        "track": "mentale-gezondheid",
        "date": "2026-04-23",
        "location": "Utrecht (Movisie)",
        "url": "https://www.movisie.nl/participatielezing-2026-djoeke-ardon-manosphere",
        "description": "Lezing door Djoeke Ardon over manosphere en hedendaagse genderdynamiek.",
    },
    {
        "title": "Landelijke conferentie: Een nieuwe generatie ouderen langer thuis",
        "topics": ["ouderen", "wonen", "vergrijzing"],
        "track": "mentale-gezondheid",
        "date": "2026-06-10",
        "location": "Movisie",
        "url": "https://www.movisie.nl/agenda/landelijke-conferentie-nieuwe-generatie-ouderen-langer-thuis-2",
        "description": "Conferentie over wonen en welzijn van ouderen — vergrijzende samenleving.",
    },
    {
        "title": "Focusweek Armoede 2026",
        "topics": ["armoede", "sociale zekerheid", "bestaanszekerheid"],
        "track": "mentale-gezondheid",
        "date": "2026-10-12",
        "location": "Online / Hybride",
        "url": "https://www.movisie.nl/agenda/focusweek-armoede-2026",
        "description": "Week-programma rond armoedevraagstukken — relevant voor UWV's klantpopulatie.",
    },
    {
        "title": "Masterclass jongerenparticipatie onderzoek",
        "topics": ["jongeren", "participatie", "onderzoek"],
        "track": "mentale-gezondheid",
        "date": "2026-11-06",
        "location": "Utrecht (ZonMw)",
        "url": "https://www.zonmw.nl/nl/agenda/masterclass-jongerenparticipatie-onderzoek",
        "description": "ZonMw-masterclass over hoe jongeren te betrekken in onderzoek.",
    },

    # ============================================================
    # Aanvullend — design / data infra (ook mensgericht-werken)
    # ============================================================
    {
        "title": "Ontwerpen van autovrije buurten",
        "topics": ["stedelijk ontwerp", "mobiliteit", "transitie"],
        "track": "mensgericht-werken",
        "date": "2026-04-13",
        "location": "Pakhuis de Zwijger, Amsterdam",
        "url": "https://dezwijger.nl/programma/ontwerpen-van-autovrije-buurten",
        "description": "Avondprogramma over stedelijk ontwerp en mobiliteitstransitie.",
    },
    {
        "title": "The first fossil fuel phase out conference",
        "topics": ["klimaat", "fossiele brandstoffen", "transitie"],
        "track": "mensgericht-werken",
        "date": "2026-04-13",
        "location": "Pakhuis de Zwijger, Amsterdam",
        "url": "https://dezwijger.nl/programma/the-first-fossil-fuel-phase-out-conference",
        "description": "Internationale conferentie over de uitfasering van fossiele brandstoffen.",
    },
]


# ===== Initiatieven =====
INITIATIVES: list[dict] = [
    {
        "title": "Chatbot-prototype burgerportaal",
        "description": "Experimenten met een AI-chatbot die burgers helpt bij het navigeren van UWV-diensten. We testen of een LLM (Claude) betrouwbaar genoeg is voor juridisch gevoelige informatie over uitkeringen.",
        "track": "mensgericht-werken",
        "status": "active",
    },
    {
        "title": "Rules as Code proof-of-concept",
        "description": "Vertalen van wetgeving (WIA-beoordeling) naar uitvoerbare regels in code. Samenwerking met ICTU en Wetsanalyse om te kijken of we regelgeving machine-interpreteerbaar kunnen maken.",
        "track": "op-maat-dienstverlening",
        "status": "active",
    },
    {
        "title": "Proactieve dienstverlening dashboard",
        "description": "Dashboard dat signaleert welke burgers recht hebben op aanvullende regelingen maar die nog niet aanvragen. Gebaseerd op anonieme CBS/UWV-data, geen persoonsgegevens.",
        "track": "op-maat-dienstverlening",
        "status": "paused",
    },
    {
        "title": "Welzijnscheck-in tool",
        "description": "Intern prototype voor een korte digitale welzijnscheck-in die teamleden wekelijks invullen. Anonieme trends worden gedeeld om werkdruk en sfeer bespreekbaar te maken.",
        "track": "mentale-gezondheid",
        "status": "completed",
    },
    {
        "title": "CI/CD pipeline modernisering",
        "description": "Migratie van Jenkins naar GitHub Actions + Azure Container Apps. Doel: deployments van 45 min naar 5 min, plus automated testing in elke PR.",
        "track": "mensgericht-werken",
        "status": "active",
    },
]


# ===== Idempotent helpers =====


def _get_or_create_person(db: Session, name: str, color: str) -> Person:
    existing = db.scalar(select(Person).where(Person.name == name))
    if existing:
        return existing
    p = Person(name=name, avatar_color=color, is_active=True)
    db.add(p)
    db.flush()
    return p


def _get_or_create_track(db: Session, data: dict) -> Track:
    existing = db.scalar(select(Track).where(Track.slug == data["slug"]))
    if existing:
        return existing
    t = Track(**data)
    db.add(t)
    db.flush()
    return t


def _get_or_create_event(db: Session, spec: dict, tracks: dict[str, Track]) -> Event:
    track = tracks[spec["track"]]
    existing = db.scalar(select(Event).where(Event.title == spec["title"]))
    if existing:
        return existing

    starts_at = datetime.fromisoformat(spec["date"] + "T09:00:00")
    ends_at = datetime.fromisoformat(spec["date"] + "T17:00:00")
    is_past = starts_at < datetime.utcnow()
    status = EventStatus.ATTENDED if is_past else EventStatus.PLANNED

    event = Event(
        person_id=None,
        track_id=track.id,
        title=spec["title"],
        description=spec.get("description"),
        topics=spec.get("topics", []),
        starts_at=starts_at,
        ends_at=ends_at,
        location=spec.get("location"),
        url=spec.get("url"),
        status=status,
    )
    db.add(event)
    db.flush()
    return event


def _get_or_create_initiative(db: Session, spec: dict, tracks: dict[str, Track]) -> Initiative:
    existing = db.scalar(select(Initiative).where(Initiative.title == spec["title"]))
    if existing:
        return existing
    track = tracks[spec["track"]]
    i = Initiative(
        title=spec["title"],
        description=spec.get("description"),
        track_id=track.id,
        status=InitiativeStatus(spec.get("status", "active")),
    )
    db.add(i)
    db.flush()
    return i


def seed() -> None:
    init_db()
    with SessionLocal() as db:
        for name, color in PEOPLE:
            _get_or_create_person(db, name, color)
        tracks = {t["slug"]: _get_or_create_track(db, t) for t in TRACKS}
        db.commit()

        for spec in EVENTS:
            _get_or_create_event(db, spec, tracks)
        for spec in INITIATIVES:
            _get_or_create_initiative(db, spec, tracks)
        db.commit()

    print("[seed] klaar — alleen geverifieerde echte events + initiatieven")
    print(f"  personen:     {len(PEOPLE)}")
    print(f"  tracks:       {len(TRACKS)}")
    print(f"  events:       {len(EVENTS)}")
    print(f"  initiatieven: {len(INITIATIVES)}")


if __name__ == "__main__":
    seed()
